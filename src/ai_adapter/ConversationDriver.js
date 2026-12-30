const { normalizeScript, normalizeModule } = require('./SessionScript');

const choices = options => (options || []).map(({ id, text }) => ({ id, text }));
const message = (type, content, fields) => ({ role: 'assistant', type, content, ...fields });
const textOf = value => typeof value === 'string' ? value : value?.text || value?.content;

// One state object per script for callers of the original three-argument API.
// Hosts sharing a script across learners should pass a separate state per learner.
const sessions = new WeakMap();
function stateFor(script) {
  if (!sessions.has(script)) sessions.set(script, {});
  return sessions.get(script);
}

class ConversationDriver {
  // Return only the current turn. A host explicitly advances after evaluating a reply.
  static async convertToConversation(input, options = {}) {
    const state = options.state || stateFor(input);
    const script = normalizeScript(input, options.sessionMode ?? state.sessionMode);
    if (state.sessionMode && state.sessionMode !== script.sessionMode) {
      throw new Error('Use separate state for a different session mode');
    }
    state.sessionMode = script.sessionMode;
    const id = options.moduleId ?? state.currentId ?? script.content.modules[0].id;
    const module = script.content.modules.find(m => m.id === id);
    if (!module) throw new Error('Unknown module: ' + id);
    const messages = [];
    if (!state.currentId && script.sessionMode === 'teaching' && options.includeWelcome !== false) {
      const title = script.title || script.metadata?.title;
      if (title) messages.push(message('welcome', title));
    }
    if (state.currentId && state.currentId !== id) {
      const current = script.content.modules.find(m => m.id === state.currentId);
      if ((current?.quiz || current?.checkpoint) && !state.items?.[state.currentId]?.done) {
        throw new Error('Cannot advance past a pending question');
      }
    }
    state.currentId = id;
    messages.push(...this.convertModuleToMessages(module, script, options));
    return messages;
  }

  static convertModuleToMessages(module, script, options = {}) {
    const m = normalizeModule(module, script.sessionMode);
    const fields = { moduleId: m.id };
    if (m.quiz || m.checkpoint) return this.convertQuizModule(m, { sessionMode: script.sessionMode });
    if (m.dialogue) {
      const d = m.dialogue;
      const branch = options.branchId ? d.branches?.find(b => b.id === options.branchId) : d.branches?.[0];
      if (options.branchId && !branch) throw new Error('Unknown dialogue branch');
      const intro = d.introduction;
      if (intro?.prompt && !options.branchId) {
        return [message('dialogue_intro', [intro.guide, intro.prompt].filter(Boolean).join('\n'), fields)];
      }
      const lines = options.branchId ? [] : [intro?.guide || textOf(intro), textOf(d.exploration)];
      if (branch) return [message('branch_point', [...lines, branch.prompt].filter(Boolean).join('\n'),
        { ...fields, branchId: branch.id, options: choices(branch.options) })];
      return [message('content', lines.filter(Boolean).join('\n') || m.content, fields)];
    }
    if (m.exercise) {
      return [message('exercise_scenario', [m.exercise.scenario, m.exercise.task].filter(Boolean).join('\n'), fields)];
    }
    if (m.type === 'practice' && m.exercises?.length) {
      const exercise = m.exercises[options.exerciseIndex ?? 0];
      const content = [exercise.instruction, exercise.codeSnippet, exercise.question].filter(Boolean).join('\n');
      return [message('exercise_scenario', content, {
        ...fields, options: exercise.options?.map((text, i) => ({ id: String.fromCharCode(65 + i), text }))
      })];
    }
    if (m.subtype === 'progressive-code' && m.steps?.length) {
      const step = m.steps[options.stepIndex ?? 0];
      return [message('content', [step.codeFragment, step.explanation].join('\n'), fields)];
    }
    const content = textOf(m.content) || m.content?.explanation || m.demonstration || m.title;
    return [message('content', [content, m.confirmationPrompt].filter(Boolean).join('\n'), fields)];
  }

  static convertQuizModule(module, options = {}) {
    const m = normalizeModule(module, options.sessionMode);
    const item = m.quiz || m.checkpoint;
    return [message(m.quiz ? 'quiz_question' : 'checkpoint', item.questionStem, {
      moduleId: m.id, questionType: item.questionType, options: choices(item.options)
    })];
  }

  static processUserResponse(reply, currentModule, script, state = stateFor(script)) {
    const mode = state.sessionMode ?? script.sessionMode ?? 'teaching';
    state.sessionMode = mode;
    const m = normalizeModule(currentModule, mode);
    const zh = script.language?.startsWith('zh');
    const pending = () => message('feedback', zh ? '请回答当前问题。' : 'Please answer the current question.', { pending: true });
    if (state.currentId && state.currentId !== m.id) return pending();
    if (reply.type === 'branch_choice') {
      const branch = m.dialogue?.branches?.find(b => b.id === reply.branchId);
      const option = branch?.options.find(o => o.id === reply.optionId);
      return option ? message('feedback', option.feedback, { nextStep: option.nextStep }) : pending();
    }
    const item = m.quiz || m.checkpoint;
    if (!item) return pending();
    state.items ??= Object.create(null);
    if (!Object.hasOwn(state.items, m.id)) {
      Object.defineProperty(state.items, m.id, { value: { attempts: 0, hints: 0 }, enumerable: true });
    }
    const progress = state.items[m.id];
    if (progress.done) return progress.result;
    const hint = () => {
      const fallback = progress.hints === 0
        ? (zh ? '哪个条件还未满足？' : 'Which condition still needs to be met?')
        : (zh ? '先试一个更简单的例子。' : 'Try the same rule with a smaller example.');
      const hints = (item.progressiveHints || []).slice(0, item.maxAttempts - 1);
      const content = textOf(hints[progress.hints++]) || fallback;
      return message('feedback', content, { pending: true, hint: content, attempts: progress.attempts });
    };
    if (reply.type === 'hint_request') return m.quiz ? pending() : hint();
    if (!['quiz_response', 'checkpoint_response'].includes(reply.type)) return pending();
    const answers = [reply.answer].flat().map(a => String(a ?? '').trim());
    if (!answers.length || answers.some(a => !a)) return pending();
    let correct;
    if (item.options.length) {
      const ids = answers.map(a => {
        const option = item.options.find(o => o.id === a)
          || (/^[a-z]$/i.test(a) && item.options[a.toUpperCase().charCodeAt(0) - 65])
          || item.options.find(o => o.text === a);
        return option?.id;
      });
      if (ids.includes(undefined) || new Set(ids).size !== ids.length ||
          (item.correctAnswers.length === 1 && ids.length !== 1)) return pending();
      correct = this.checkQuizAnswer(ids, item);
    } else {
      // A host agent can evaluate equivalent wording against the private rubric.
      const exact = answers[0].toLowerCase() === item.expectedAnswer.toLowerCase();
      if (!exact && typeof reply.isCorrect !== 'boolean') {
        return message('feedback', zh ? '请核对回答的含义。' : 'Check the reasoning against the rubric.',
          { pending: true, requiresEvaluation: true });
      }
      correct = reply.isCorrect ?? exact;
    }
    progress.attempts++;
    if (!correct && progress.attempts < item.maxAttempts) {
      return { ...hint(), isCorrect: false };
    }
    const explanation = textOf(item.feedback?.[correct ? 'correct' : 'incorrect']) || textOf(item.feedback);
    const key = item.options.filter(o => item.correctAnswers.includes(o.id))
      .map(o => String.fromCharCode(65 + item.options.indexOf(o)) + '. ' + o.text).join(', ') || item.expectedAnswer;
    const verdict = correct ? (zh ? '正确。' : 'Correct.') : (zh ? '不正确。' : 'Incorrect.');
    const content = [verdict, (m.quiz || !correct) && key, explanation].filter(Boolean).join(' ');
    const result = message('feedback', content, { isCorrect: correct, attempts: progress.attempts, pending: false });
    if (m.quiz) {
      state.answered = (state.answered || 0) + 1;
      state.score = (state.score || 0) + Number(correct);
      result.content += ' ' + state.score + '/' + state.answered;
    }
    const modules = script.content?.modules || script.interactiveModules || [];
    const index = modules.findIndex(entry => entry.id === m.id);
    result.nextStep = (correct && m.onCorrect) || m.next || (index >= 0 && modules[index + 1]?.id) || null;
    progress.done = true;
    progress.result = result;
    return result;
  }

  static checkQuizAnswer(answer, item) {
    const ids = [...new Set([answer].flat())];
    const key = [item.correctAnswers].flat();
    return ids.length === key.length && ids.every(id => key.includes(id));
  }
}

module.exports = ConversationDriver;
