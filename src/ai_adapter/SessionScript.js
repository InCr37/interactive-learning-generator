// Session intent comes from the caller or script header, never an individual item.
function normalizeModule(module, mode = 'teaching') {
  if (module.type === 'understanding-check' && mode === 'teaching') {
    const questionStem = module.questions?.[0]?.question;
    return normalizeModule({
      ...module, type: 'checkpoint', checkpoint: {
        questionStem, questionType: 'short_answer', expectedAnswer: module.concept,
        progressiveHints: module.questions.map(q => q.prompt).filter(Boolean)
      }
    }, mode);
  }
  if (!['quiz', 'checkpoint', 'multiple_choice'].includes(module.type)) {
    if (mode === 'quiz') throw new Error('Assessment scripts require quiz items');
    if (['dialogue', 'exercise'].includes(module.type) && !module[module.type]) {
      return { ...module, [module.type]: { ...module } };
    }
    if (module.type === 'teaching' && !module.content && !module.demonstration && !module.steps?.length) {
      throw new Error('Empty teaching module: ' + module.id);
    }
    return module;
  }
  const { quiz, checkpoint, ...base } = module;
  const item = quiz || checkpoint || base;
  const type = mode === 'quiz' ? 'quiz' : 'checkpoint';
  const options = (item.options || []).map((option, index) => ({
    ...option, id: option.id ?? String.fromCharCode(65 + index)
  }));
  const flagged = options.filter(o => o.isCorrect || o.correct).map(o => o.id);
  const correctAnswers = [item.correctAnswers ?? flagged].flat();
  const questionStem = item.questionStem || item.question;
  const ids = new Set(options.map(o => o.id));
  if (!questionStem?.trim() || ids.size !== options.length ||
      options.some(o => !o.text?.trim()) || new Set(correctAnswers).size !== correctAnswers.length ||
      correctAnswers.some(id => !ids.has(id)) ||
      options.some(o => (o.isCorrect ?? o.correct) != null &&
        (o.isCorrect ?? o.correct) !== correctAnswers.includes(o.id)) ||
      (options.length ? !correctAnswers.length : !item.expectedAnswer) ||
      (mode === 'quiz' && (options.length !== 4 || correctAnswers.length !== 1))) {
    throw new Error('Invalid prompt, choices or answer key: ' + module.id);
  }
  const maxAttempts = type === 'quiz' ? 1 : item.maxAttempts ?? 3;
  if (!Number.isInteger(maxAttempts) || maxAttempts < 1) throw new Error('Invalid attempt limit');
  const metadata = quiz || checkpoint ? base : {
    id: base.id, title: base.title, objective: base.objective, order: base.order,
    difficulty: base.difficulty, estimatedTime: base.estimatedTime,
    designPrinciples: base.designPrinciples, next: base.next,
    onCorrect: base.onCorrect, onIncorrect: base.onIncorrect
  };
  return { ...metadata, type, [type]: { ...item, questionStem, options, correctAnswers, maxAttempts } };
}

function normalizeScript(script, sessionMode = script.sessionMode ?? 'teaching') {
  if (!['teaching', 'quiz'].includes(sessionMode)) throw new Error('Invalid session mode');
  const { interactiveModules, ...rest } = script;
  const source = script.content?.modules ?? interactiveModules;
  if (!Array.isArray(source) || !source.length) throw new Error('Missing session modules');
  const modules = source.map(m => normalizeModule(m, sessionMode));
  const ids = new Set(modules.map(m => m.id));
  if (ids.size !== modules.length || modules.some(m => typeof m.id !== 'string' || !m.id.trim() || !m.type)) {
    throw new Error('Missing or duplicate module ID or type');
  }
  for (const m of modules) {
    for (const target of [m.next, m.onCorrect]) {
      if (target != null && !ids.has(target)) throw new Error('Unknown successor: ' + target);
    }
  }
  const byId = new Map(modules.map((m, i) => [m.id, [m.next ?? modules[i + 1]?.id, m.onCorrect]]));
  const visited = new Set();
  const active = new Set();
  function visit(id) {
    if (id == null || visited.has(id)) return;
    if (active.has(id)) throw new Error('Cyclic progression');
    active.add(id);
    byId.get(id).forEach(visit);
    active.delete(id);
    visited.add(id);
  }
  visit(modules[0].id);
  if (visited.size !== modules.length) throw new Error('Unreachable module');
  return { ...rest, sessionMode, content: { ...script.content, modules } };
}

module.exports = { normalizeScript, normalizeModule };
