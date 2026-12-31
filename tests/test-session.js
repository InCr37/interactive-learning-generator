const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs/promises');
const { execFileSync } = require('node:child_process');
const { tmpdir } = require('node:os');
const Driver = require('../src/ai_adapter/ConversationDriver');
const Platform = require('../src/ai_adapter/PlatformAdapter');
const { normalizeScript } = require('../src/ai_adapter/SessionScript');
const Exporter = require('../src/outputs/JsonExporter');
const Extractor = require('../src/analyzers/ConceptExtractor');
const script = require('../examples/sample_output.json');
const question = script.content.modules[1];
const response = answer => ({ type: 'quiz_response', answer });
const legacy = {
  title: 'Arithmetic', language: 'en',
  interactiveModules: [{ id: 'one', type: 'quiz', quiz: {
    questionStem: 'What is two plus two?', questionType: 'single_choice',
    options: ['3', '4', '5', '6'].map((text, i) => ({ id: 'opt_' + i, text, isCorrect: i === 1 })),
    correctAnswers: ['opt_1'], feedback: { correct: 'Two pairs make four.', incorrect: 'Count two pairs.' },
    progressiveHints: [{ text: 'Pair the objects.' }, { content: 'Try one pair first.' }]
  } }]
};

test('legacy four-choice quiz stays in teaching and advances hints without a score', () => {
  const state = {};
  const m = legacy.interactiveModules[0];
  assert.equal(normalizeScript(legacy).content.modules[0].type, 'checkpoint');
  const first = Driver.processUserResponse(response('A'), m, legacy, state);
  const second = Driver.processUserResponse(response('A'), m, legacy, state);
  assert.equal(first.hint, 'Pair the objects.');
  assert.equal(second.hint, 'Try one pair first.');
  assert.equal(state.score, undefined);
  const last = Driver.processUserResponse(response('C'), m, legacy, state);
  assert.match(last.content, /B\. 4.*Count two pairs/);
  assert.doesNotMatch(last.content, /object Object/);
});

test('only the active turn and public options reach each adapter', async () => {
  const state = {};
  const opening = await Driver.convertToConversation(script, { state });
  assert.doesNotMatch(JSON.stringify(opening), /expired|pump/);
  const prompts = await Driver.convertToConversation(script, { state, moduleId: question.id });
  assert.equal(prompts.length, 1);
  assert.equal(prompts[0].type, 'checkpoint');
  for (const platform of ['generic', 'openai', 'claude', 'workbuddy']) {
    const output = JSON.stringify(await Platform.adapt(prompts, { platform }));
    assert.match(output, /PIN works/);
    assert.match(output, /badge fails/);
    assert.doesNotMatch(output, /correctAnswers|isCorrect|progressiveHints|✓|physical locks|pump/);
  }
  const help = Driver.processUserResponse({ type: 'hint_request' }, question, script, state);
  assert.equal(help.attempts, 0);
  assert.equal(Driver.processUserResponse(response('B'), question, script, state).nextStep, 'rule');
});

test('assessment rejects hints and invalid answers, keeps key fixed and scores once', async () => {
  const quiz = { ...legacy, sessionMode: 'quiz' };
  const state = {};
  const [prompt] = await Driver.convertToConversation(quiz, { state });
  assert.equal(prompt.type, 'quiz_question');
  const submit = r => Driver.processUserResponse(r, quiz.interactiveModules[0], quiz, state);
  assert.equal(submit({ type: 'hint_request' }).hint, undefined);
  assert.equal(submit(response('Z')).pending, true);
  assert.equal(state.answered, undefined);
  const result = submit(response('A'));
  assert.match(result.content, /B\. 4.*0\/1/);
  assert.deepEqual(submit(response('B')), result);
  assert.equal(state.answered, 1);
  assert.equal(state.score, 0);
  assert.equal(submit(response('A')).hint, undefined);
});

test('reject invalid keys, dangling references, cyclic progression and duplicate IDs', () => {
  for (const change of [s => s.content.modules[1].checkpoint.correctAnswers = ['X'],
    s => s.content.modules[1].next = 'missing', s => s.content.modules[1].next = 'door',
    s => s.content.modules[1].id = 'door']) {
    const copy = structuredClone(script);
    change(copy);
    assert.throws(() => normalizeScript(copy));
  }
});

test('JSON reimport preserves teaching branches, keys and free response rubrics', () => {
  const restored = normalizeScript(JSON.parse(JSON.stringify(Exporter.createJsonStructure(script))));
  assert.deepEqual(restored.content.modules, normalizeScript(script).content.modules);
  assert.equal(restored.sessionMode, 'teaching');
  const transfer = restored.content.modules.at(-1);
  const answer = Driver.processUserResponse({ ...response('It is full so no pumping.'), isCorrect: true },
    transfer, restored, {});
  assert.equal(answer.isCorrect, true);
});

test('definitions retain articles, ordinary conjunctions never turn into Boolean terms', () => {
  const extract = text => Extractor.simpleExtractConcepts(text);
  assert.equal(extract('A conductor is a material that allows current to flow.')[0].term, 'conductor');
  assert.equal(extract('Plants need water and light.')[0].type, 'excerpt');
  assert.equal(extract('水是液体。')[0].term, '水');
});

for (const type of ['Pdf', 'Docx', 'Pptx', 'Image']) {
  test(type + ' requires real reader content', async () => {
    const reader = require('../src/processors/' + type + 'Processor');
    await assert.rejects(reader.process({}, 'missing'), /reader/);
    await assert.rejects(reader.process({ useSkill: async () => ({ text: ' ' }) }, 'empty'), /Empty/);
    await assert.rejects(reader.process({ useSkill: async () => { throw Error('offline'); } }, 'error'), /offline/);
    const result = await reader.process({ useSkill: async () => ({ text: 'Material' }) }, 'source');
    assert.equal(result.extractedText, 'Material');
  });
}

test('CLI honors language override, requested file and directory', async t => {
  const dir = await fs.mkdtemp(path.join(tmpdir(), 'ilg-cli-'));
  t.after(() => fs.rm(dir, { recursive: true, force: true }));
  const file = path.join(dir, 'lesson.json');
  const run = (lang, target) => execFileSync(process.execPath, [path.resolve(__dirname, '../src/cli.js'),
    '-t', 'A conductor is a material that allows current to flow.', '-l', lang, '-o', target,
    '-f', 'json', '--no-preview', '--no-visuals'], { stdio: ['ignore', 'ignore', 'inherit'], env: { ...process.env, TMPDIR: dir } });
  run('zh', file);
  const zh = JSON.parse(await fs.readFile(file));
  assert.equal(zh.language, 'zh-CN');
  assert.match(zh.content.modules[0].title, /[\p{Script=Han}]/u);
  run('en', dir);
  const generated = (await fs.readdir(dir)).find(name => name.startsWith('interactive-') && name.endsWith('.json'));
  const en = JSON.parse(await fs.readFile(path.join(dir, generated)));
  assert.equal(en.language, 'en-US');
  assert.doesNotMatch(JSON.stringify(en.content.modules), /[\p{Script=Han}]/u);
});

test('pause, score a separate quiz, then recover the pending teaching attempt', async () => {
  const lesson = {};
  await Driver.convertToConversation(legacy, { state: lesson });
  const m = legacy.interactiveModules[0];
  Driver.processUserResponse(response('A'), m, legacy, lesson);
  for (let i = 0; i < 20; i++) {
    const reply = Driver.processUserResponse({ type: 'clarification' }, m, legacy, lesson);
    assert.equal(reply.pending, true);
  }
  const exam = {};
  await Driver.convertToConversation(legacy, { state: exam, sessionMode: 'quiz' });
  assert.match(Driver.processUserResponse(response('B'), m, legacy, exam).content, /1\/1/);
  const restored = JSON.parse(JSON.stringify(lesson));
  const [prompt] = await Driver.convertToConversation(legacy, { state: restored });
  assert.equal(prompt.type, 'checkpoint');
  const retry = Driver.processUserResponse(response('A'), m, legacy, restored);
  assert.equal(retry.attempts, 2);
  assert.equal(retry.hint, 'Try one pair first.');
  assert.equal(restored.score, undefined);
});

test('pending checkpoint blocks skipping and an ungraded paraphrase consumes no attempt', async () => {
  const state = {};
  await Driver.convertToConversation(script, { state, moduleId: 'predict' });
  await assert.rejects(Driver.convertToConversation(script, { state, moduleId: 'rule' }), /pending/);
  const transfer = script.content.modules.at(-1);
  const ungraded = Driver.processUserResponse(response('No, because the tank is full.'), transfer, script, {});
  assert.equal(ungraded.requiresEvaluation, true);
  assert.equal(ungraded.isCorrect, undefined);
});

test('skill guides keep scoring and hint policies separate and all links resolve', async () => {
  const root = path.resolve(__dirname, '..');
  for (const file of ['SKILL.md', 'README.md', ...['references', 'examples'].flatMap(dir =>
    require('node:fs').readdirSync(path.join(root, dir)).filter(f => f.endsWith('.md')).map(f => dir + '/' + f))]) {
    const content = await fs.readFile(path.join(root, file), 'utf8');
    for (const [, link] of content.matchAll(/\]\(([^)]+)\)/g)) {
      if (!link.includes('://')) await fs.access(path.resolve(root, path.dirname(file), link));
    }
    if (file === 'references/teaching-mode.md') assert.doesNotMatch(content, /quiz-mode\.md|easy or hard/i);
    if (file === 'references/quiz-mode.md') assert.doesNotMatch(content, /adaptive-teaching\.md|teaching-mode\.md/);
  }
});

test('core retains essential playback rules even without reference files', async () => {
  const core = await fs.readFile(path.join(__dirname, '../SKILL.md'), 'utf8');
  const standalone = core.replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');
  for (const rule of [/teaching is the default/i, /unscored checkpoints/i, /quiz requires an explicit/i,
    /never switch modes/i, /private JSON script/i, /wait for the learner/i, /never simulate answers/i,
    /automatically give a resume/i, /restore it on return/i]) {
    assert.match(standalone, rule);
  }
});

test('all guides declare their scope and are reachable directly from the core', async () => {
  const root = path.resolve(__dirname, '..');
  const core = await fs.readFile(path.join(root, 'SKILL.md'), 'utf8');
  const scopes = {
    'teaching-mode': /only when `sessionMode` is `teaching`/,
    'quiz-mode': /only when `sessionMode` is `quiz`/,
    'adaptive-teaching': /only to `teaching` checkpoints/,
    'script-generation': /only when generating, revising or importing/,
    'session-resume': /only at completion, stop or restoration/
  };
  assert.match(core, /Ignore inactive rules/);
  for (const [name, scope] of Object.entries(scopes)) {
    const file = 'references/' + name + '.md';
    assert.ok(core.includes('(' + file + ')'));
    const guide = await fs.readFile(path.join(root, file), 'utf8');
    assert.match(guide.split('\n')[2], scope);
    assert.doesNotMatch(guide, /\]\([^)]*\.md\)/);
  }
});
