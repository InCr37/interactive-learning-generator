# Interactive Learning Generator

A portable AI agent skill that transforms traditional learning materials (PDF, DOCX, PPTX, TXT, MD, images) into highly interactive learning experiences through progressive disclosure, contextual narratives, and constructive failure feedback.

## Features

- **Smart Content Analysis**: Automatically identifies key concepts, learning objectives, and difficulties
- **Pedagogical Design**: Applies 12 teaching principles including progressive disclosure, contextual narrative, and adaptive difficulty
- **Branching Dialogues**: Simulated learning assistant guidance through decision trees
- **Multiple Choice Questions**: Contextualized knowledge application with instant feedback
- **Language Adaptive**: Auto-detects English/Chinese and generates content in the matching language throughout
- **AI Conversation Ready**: Outputs structured JSON for direct use in AI conversations

## Installation

Clone the repository into your agent’s skills directory. For agents that discover project skills under `.agents/skills`, run this from the project root.

```bash
git clone https://github.com/InCr37/interactive-learning-generator.git .agents/skills/interactive-learning-generator
```

If your agent uses another directory, keep the folder name `interactive-learning-generator`. If it lacks skill discovery, provide [SKILL.md](SKILL.md) and the references directory alongside your material.

## Usage

Try “Turn these notes into an interactive lesson. Start with a worked example and ask one question at a time.” For reusable content, ask for a JSON export. Paste the text if your agent cannot read the attachment.

### Optional JavaScript tools

Conversational use needs no local runtime. To use the bundled tools, run `npm ci` in the cloned directory with Node.js 18+ and npm. Run `node src/cli.js --help` for options.

The message adapter defaults to generic messages. You can select a platform explicitly. Learner profiles default to `$XDG_DATA_HOME/interactive-learning-generator/profiles` or `~/.local/share/interactive-learning-generator/profiles`. Existing installations keep their previous profile directory if the new directory is absent. Set `ILG_PROFILE_DIR` to choose a directory explicitly.

### Input Formats

- **Documents**: PDF, DOCX, PPTX, TXT, MD
- **Images**: JPG, PNG, GIF (via multimodal extraction)
- **Direct Text**: Paste or type learning materials directly

## How a session runs

The agent prepares a private JSON script, then runs it in chat one turn at a time. An ordinary lesson starts with an example. “Quiz me on that” during a lesson produces an unscored checkpoint. “Start a scored quiz” selects assessment rules. “Continue teaching” restores the paused lesson. Ending a lesson produces a portable resume.

See the [teaching session](examples/teaching-session.md), [retry example](examples/adaptive-session.md), [scored quiz](examples/quiz-session.md) and [JSON script](examples/sample_output.json). Exported scripts can contain answer keys. Share only the current prompt with a learner.

## JavaScript integration

The [script guide](references/script-generation.md) describes `sessionMode` and `content.modules`. Legacy `interactiveModules` are accepted. A legacy quiz inside teaching becomes a checkpoint. The optional driver renders one turn at a time. Pass a separate state object per learner and script. Use the same state for rendering and evaluating responses. Advance explicitly with `moduleId` after feedback. A host agent judges open-ended reasoning and passes its own boolean `isCorrect` for short answers. Handle `requiresEvaluation` internally before presenting feedback.

The standalone CLI uses templates. It cannot replace an agent's semantic judgment. Text and Markdown work locally. Other attachments require a host reader via `context.useSkill` or prior conversion to text. The output option accepts a new file or a directory. Existing files are protected.

Run `npm test` after installation. For model behavior, follow the [cross-agent evaluation](evals/consistency-tests.md).
