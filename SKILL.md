---
name: interactive-learning-generator
description: "Transform traditional learning materials (PDF/DOCX/PPTX/text/images) into interactive learning experiences using progressive disclosure, contextual narrative, and constructive failure feedback. Generates branching dialogues, multiple-choice questions, and interactive exercises with language-adaptive output (English/Chinese). Outputs structured JSON data for direct use in AI conversations, enabling lightweight deployment across different AI agent platforms. Sessions default to example-first sequencing: a worked demonstration precedes every definition."
description_zh: "将传统学习材料（PDF/DOCX/PPTX/文本/图片）转化为高度互动的学习体验，应用渐进式揭露、情境化叙事、建设性失败反馈等教学设计原则，生成分支对话、选择题和互动练习。支持语言自适应（中英文），自动检测输入语言并生成匹配语言的互动内容。输出结构化JSON数据，可直接在AI对话中使用，轻量化适配不同AI agent平台。"
version: "1.4.0"
homepage: ""
allowed-tools: Read,Write,Bash,Edit,Execute
triggers:
  - interactive learning
  - learning material transformation
  - branching dialogue
  - progressive learning
  - multiple choice generation
  - interactive exercises
  - instructional design
  - educational technology
  - learning experience design
  - contextual learning
  - failure as learning
  - progressive disclosure
  - proactive teaching
  - teach before quiz
  - example first
  - demonstration before definition
  - example before definition
  - progressive code building
  - understanding confirmation
  - chunked delivery
  - beginner-friendly
examples:
  - "Transform this calculus handout into an interactive learning experience"
  - "Create branching dialogue exercises for this circuit theory chapter"
  - "Generate progressive multiple-choice questions about cell division"
  - "Turn this historical document into a contextual learning module"
  - "Design a learning path for programming concepts using progressive disclosure"
uses_skills:
  - pdf
  - docx
  - pptx
uses_subagents:
  - code-explorer
---

# Progressive Interactive Learning Generator

## Overview

This skill transforms traditional learning materials (PDF, DOCX, PPTX, TXT, MD, images) into highly interactive learning experiences based on modern instructional design principles. Through applying **progressive disclosure**, **contextual narrative**, **constructive failure feedback**, and **seamless teaching flow**, it generates multi-format outputs including branching dialogues, multiple-choice questions, and interactive exercises. The **language adaptive** feature automatically detects the primary language of input materials (English or Chinese) and generates interactive content in the matching language throughout, ensuring linguistic consistency in the learning experience. By default every session opens with a concrete example and a live demonstration; terms and formal statements are named only after the learner has seen the idea behave (see [Default Session Opening](#default-session-opening-example-before-definition)).

**Core Design Philosophy**: Surface gamification elements should be hidden, focusing on the core of instructional design to prevent learner "break of immersion." All interactive design serves conceptual understanding, not game entertainment.

## Default Session Opening: Example Before Definition

Every session, and every topic inside a session, opens with a concrete worked example and a live demonstration of the phenomenon. The term and the formal statement come only after the learner has seen the idea behave. This is the default for all modes; only an explicit user request ("start with the definition") overrides it.

**Fixed order for each learning unit:**

1. **Show a concrete instance.** Real numbers, a matrix, a circuit, a snippet — something the learner can inspect.
2. **Make it do something.** Perform the computation or the demonstration step by step, saying what each step does and why.
3. **Ask what they noticed.** A prediction or interpretation question about that instance, before any name is attached to it.
4. **Name the idea.** Give the term and the formal statement now, tied back to the instance: "what you just did is called ...".
5. **State the general rule.** The exact condition, the common trap, and where it breaks down.
6. **Transfer with a second instance.** Practice on a case where the pattern is not visible by inspection.

**Why:** a definition compresses an experience the learner has already had. Delivered first, it has nothing to attach to; delivered after, it labels something already understood.

**Consequences:**

- Never open a session, topic, or section with "Definition ...". A quoted definition follows its example, not the reverse.
- The demonstration *is* the explanation. This satisfies Proactive Teaching — a worked demonstration is not "asking questions before explaining".
- Pick the opening example so the phenomenon is visible and the arithmetic is small; keep the non-obvious case for step 6.
- If the learner says an explanation was too fast, do not restate the definition more slowly. Re-enter at step 1 or 2 with a smaller instance.
- When generating JSON, each concept's modules appear in this order: a `teaching` or `example` module that demonstrates first, then the check and practice modules. A definition-only module never opens a concept's sequence.

## Input and Output

### Supported Input Formats
- **Documents**: PDF, DOCX, PPTX, TXT, MD
- **Images**: JPG, PNG, GIF (via multimodal content extraction)
- **Direct Text**: Pasted or typed learning materials

### Output Format
1. **JSON Structured Data**: Structured JSON containing complete learning paths, dialogue trees, questions, and feedback data. Can directly drive interactive learning experiences in AI conversations.

## Core Features

### 1. Intelligent Content Analysis
- Automatically identifies key concepts, entities, and relationships in learning materials
- Detects learning objectives and expected mastery levels
- Evaluates conceptual complexity and learning difficulties
- Builds learning path and dependency graphs

### 2. Instructional Design Principles Application
- **Example Before Definition (default)**: Every session, topic, and section opens with a concrete example and a demonstration; the definition is named only afterwards. The order is show → demonstrate → ask → name → generalise → transfer.
- **Progressive Disclosure**: Decomposes complex concepts into progressive learning units
- **Contextual Narrative**: Embeds learning points into real-world scenarios
- **Constructive Failure Feedback**: Wrong choices trigger detailed cognitive reconstruction, not simple punishment
- **Seamless Teaching Flow**: All theoretical points integrated into problem-solving processes without popup interruptions
- **High-Frequency Questioning**: Each key concept has at least one corresponding question, with diverse question types (choice/short answer/contextual), and questioning timing distributed throughout the learning process
- **Problem-Solving Opportunities**: Allows multiple attempts (default 3), providing progressive hints (concept hint → step guidance → complete solution), with errors triggering constructive feedback
- **Difficulty Scaffolding**: Three-level difficulty system (basic/applied/comprehensive), corresponding to different cognitive levels and success thresholds (70%/50%/30% correct rate targets), ensuring questions are in the Zone of Proximal Development
- **Intelligent Adjustment**: Dynamically adjusts question difficulty, quantity, and feedback based on real-time performance (correct rate, attempts, answer time, error patterns), achieving personalized learning paths
- **Proactive Teaching**: Each concept must be demonstrated before it is tested. The opening demonstration counts as the explanation; a prediction question about an instance the learner has just seen is part of that explanation, not a test. Asking about an idea that has never been demonstrated is prohibited.
- **Progressive Code Building**: Code examples must be displayed step-by-step, introducing only one new element at a time. First show structure and skeleton, then gradually fill in details. Uses "first build framework, then progressively fill" presentation method.
- **Understanding Confirmation**: Before moving to the next topic, must confirm the learner truly understands the current content. Uses proactive output-type checks like "Can you explain in your own words?" rather than simple yes/no questions.
- **Chunked Delivery**: Teach only one core concept at a time, providing sufficient time for digestion. Avoids information overload (cognitive load theory). Single teaching unit controlled within 3-5 minutes.
- **Visual Code Highlighting**: Code examples must be accompanied by syntax highlighting and line-by-line explanation. Distinguishes keywords, variables, operators, and other different elements. Uses colors/markers to make code structure clear at a glance.
- **Real-time Struggle Detection**: Automatically identifies learner confusion signals (wrong answers, help requests, long pauses). When difficulty is detected, automatically provides additional explanation or reduces difficulty.
- **Adaptive Language**: Automatically adjusts language complexity based on user preferences and content difficulty. Automatically provides plain explanations or bilingual comparisons when technical terms are detected.

### 3. Interactive Content Generation
- **Branching Dialogue Trees**: Guided Q&A dialogues simulating learning assistant guidance
- **Multiple Choice Questions & Checkpoints**: Contextualized knowledge application with instant feedback
- **Interactive Exercises**: Practical operation scenarios applying learned knowledge to solve problems
- **Visualization Enhancement**: Automatically generates concept diagrams, flowcharts, and other teaching illustrations

### 4. Neutral Interface Design
- No game-specific characters, scenes, or terminology
- Professional educational visual style: clear typography, educational blue/green tones
- Neutral guidance roles: "Learning Assistant", "Knowledge Mentor", "System Guide"
- Focus on learning content, avoiding cognitive distraction

### 5. Language Adaptation
- **Automatic Language Detection**: Analyzes the primary language of input materials (English, Chinese, etc.)
- **Full-Process Language Matching**: If learning materials are primarily in English, the entire interactive learning process (narration, dialogue, feedback, interface) uses English
- **Bilingual Support**: Can handle mixed Chinese-English materials, automatically adjusting output language based on content ratio
- **Terminology Consistency**: Maintains accurate translation and contextual consistency of professional terminology
- **Cultural Adaptability**: Adjusts examples, scenarios, and cultural backgrounds based on target language

## Use Cases

### Educators
- Transform traditional handouts into interactive learning modules
- Create personalized learning paths for students
- Generate formative assessments and exercises

### Self-Learners
- Transform learning notes into interactive review materials
- Create self-tests and knowledge checkpoints
- Understand complex concepts through exploratory learning

### Training Developers
- Transform training materials into immersive learning experiences
- Design contextual case studies and decision exercises
- Create branching training simulations

## Workflow

1. **Input Processing**: Calls corresponding skill to extract structured text based on file type
2. **Concept Analysis**: Identifies key concepts, learning objectives, difficulties, and dependencies
3. **Interactive Design**: Applies instructional design principles to generate branching narratives, multiple-choice questions, and exercises, sequencing each unit as example → demonstration → question → name → general rule → transfer
4. **Content Generation**: (Optional) Calls image generation skill to create teaching illustrations
5. **JSON Output**: Converts interactive content into structured JSON data for direct use in AI conversations

## Quiz / Exam Mode

When the user asks to "design a quiz / mock exam / practice test" (or similar wording), run the session in this mode rather than dumping the whole paper at once.

**Difficulty mode — ask before building.** Before writing any questions, ask the user to choose **easy** or **hard**. Do not infer the mode from the subject matter or the user's tone.

- **Easy mode** — the correct option names the concept and its defining feature directly; distractors are clearly wrong on their face. Suits a first pass through new material.
- **Hard mode** — the correct answer is less obvious. It may require combining two ideas, may be worded less directly than a distractor, and may be the *shorter* option. Distractors are built from real misconceptions and each sounds individually defensible. In hard mode, in some questions the longest option is deliberately a distractor, not the key.

If the user does not choose, default to easy mode for a first quiz and state the default in one line.

**Delivery loop — strictly one question per turn:**

1. Show exactly one question with its A–D options. Nothing else — no answer, no hint, no explanation of the topic.
2. Stop and wait for the user's letter.
3. On reply: state correct/incorrect, give the correct letter, then explain fully — why the correct answer follows from the material, and why the chosen distractor is wrong. Write each explanation so that reading it alone is a complete revision of the concept.
4. Show the running score, then immediately present the next question.
5. Repeat until the last question, then give the final score plus a per-topic breakdown and a list of missed items.

**Explanation standard — the explanation is the lesson, not a verdict line.** Every answer must leave the user able to reconstruct the reasoning without returning to the slides:

- Open with a concrete instance: run a small example or counterexample before naming the rule, so the explanation starts where the session does.
- State the underlying principle or mechanism, not just which option is right.
- Say why each attractive distractor fails, by naming the specific misconception it encodes.
- Restore the surrounding context that makes the point stick — the defining conditions, the typical example, the reason it matters, and the common point of confusion with a neighbouring concept.
- Where the item was missed, add the correction explicitly rather than only confirming the right letter.
- Length is not capped: two or three sentences is fine for a simple definition, a fuller paragraph for a mechanism, a distinction or a chain of causation. Never truncate to a one-line "Correct — A" when the concept has more to it.

**Question construction:**

- Cover the material evenly; allocate items across chapters/sections rather than clustering.
- Test concept understanding — mechanisms, definitions, distinctions, cause–effect. Avoid items whose discriminator is a memorised number, date or list; put such values in the options as given data instead of asking for recall.
- Randomise which letter is correct. Shuffle option order per question, keep the key balanced across A/B/C/D (roughly even, no long runs of the same letter), and never let a pattern be predictable.
- Every distractor must be plausible and drawn from a real misconception in the material, so a wrong answer is diagnostic.
- **Decouple option length from correctness.** The key must not be identifiable by being the longest, most detailed or most hedged option. Spread correct answers across the whole length distribution: some shortest, some mid, some longest. Let distractors carry extra clauses, examples or qualifiers; strip unnecessary qualification from the key. Hedge words ("in most cases", "provided that", "subject to", "because") are a classic tell — use them in distractors too.
- **Run a length audit before question 1.** Compare the key's length to the other three options in every item. If the key is the longest option in more than about one third of items, or if its mean length exceeds the distractors' by more than roughly 20%, rewrite the options and re-audit. A quiz whose answer is always the long paragraph trains test-taking, not the subject.
- **Vary structural position, not only letter.** Avoid a fixed slot for the reasoning-style option (for example, always making the "both need a multi-indicator comparison" style answer the qualifier). If the key is the only option containing a mechanism *and* a caveat, the caveat is the tell.

**Answer key:** build and store the full key before question 1 (question, options, correct letter, explanation), so answers stay consistent across the whole session. Keep score state persistent where possible.

**Do not** reveal a question in advance, explain a topic before the user has answered, or let the user's answer change the key.

**Time limit:** if the user sets one, record the start time and mention remaining time only briefly; do not interrupt the loop with timer chatter.

## Technical Implementation

- **Runtime Environment**: Node.js 18+ (compatible with WorkBuddy skill framework)
- **Core Framework**: WorkBuddy Skill API
- **Text Processing**: natural (NLP library), franc (language detection library)
- **JSON Output**: Native JavaScript object serialization, no template dependencies
- **Modular Architecture**: Processor → Analyzer → Generator → JSON serialization pipeline
- **Lightweight Design**: No HTML/Twine template dependencies, minimal external skill dependencies, focused on AI conversation interaction

## Examples

### Input Example (Calculus Concept)
```
## Basic Concepts of Definite Integrals
A definite integral represents the cumulative area under a function over an interval. Mathematical expression: ∫[a,b] f(x)dx.

Key Ideas:
1. Partition: Divide interval [a,b] into n subintervals
2. Approximate: Use rectangular area to approximate the area under the curve in each subinterval
3. Sum: Add up all rectangular areas
4. Take Limit: Let subinterval width approach 0 to get exact area
```

### Output Example (JSON Structured Data)

```json
{
  "version": "1.2.0",
  "language": "en-US",
  "title": "Definite Integral Concepts: Land Surveyor Scenario",
  "description": "Progressive learning of definite integral concepts through land surveyor role-play",
  "scenario": "You are a land surveyor who needs to measure the area of an irregularly shaped piece of land",
  "learningObjectives": [
    "Understand the geometric meaning of definite integral as area accumulation",
    "Master the basic steps of rectangular approximation method",
    "Recognize the effect of increasing partition number on approximation accuracy"
  ],
  "interactiveModules": [
    {
      "id": "dialogue_1",
      "type": "branching_dialogue",
      "role": "learning_assistant",
      "content": "You are analyzing an irregularly shaped piece of land with boundary described by function y = x². As a survey engineer, you need to calculate the area between x=0 and x=2.",
      "choices": [
        {
          "id": "choice_a",
          "text": "Try using the rectangle formula directly",
          "feedback": "The rectangle formula applies to regular rectangular areas, but here the boundary is a curve, requiring a more refined method.",
          "next": "dialogue_2_a"
        },
        {
          "id": "choice_b",
          "text": "Divide the area into multiple small rectangles for estimation",
          "feedback": "Correct! This is a commonly used approximation method in engineering, estimating irregular areas through division and summation.",
          "next": "dialogue_2_b"
        },
        {
          "id": "choice_c",
          "text": "Request to see the function graph and measurement tools",
          "feedback": "Here is the graph of function y=x² and the measurement tools panel.",
          "next": "dialogue_2_c"
        }
      ]
    },
    {
      "id": "quiz_1",
      "type": "multiple_choice",
      "question": "The current approximation (left endpoint method) is 1.75. If the number of partitions increases to 8, the approximation will:",
      "options": [
        { "id": "opt1", "text": "Be closer to the actual area", "correct": true },
        { "id": "opt2", "text": "Be farther from the actual area", "correct": false },
        { "id": "opt3", "text": "Stay the same", "correct": false },
        { "id": "opt4", "text": "Cannot be determined", "correct": false }
      ],
      "feedback": {
        "correct": "Correct! Increasing the number of partitions means smaller rectangle width, and the approximation will be closer to the actual area under the curve.",
        "incorrect": "Increasing the number of partitions improves approximation accuracy because each rectangle fits the curve better."
      }
    }
  ],
  "progressiveDisclosure": {
    "unlockSequence": ["dialogue_1", "quiz_1"],
    "prerequisites": {},
    "estimatedTime": 15
  },
  "metadata": {
    "sourceMaterial": "Calculus handout",
    "generatedAt": "2026-04-18T13:36:00Z",
    "aiConversationReady": true
  }
}
```

## Notes

- **Content Accuracy**: Generated content is based on input materials; human review of key concepts is recommended
- **Technical Dependencies**: Requires installation of corresponding skills (pdf, docx, pptx, etc.) to handle different formats
- **Performance Considerations**: Large documents or complex concepts may require longer processing time
- **Privacy Protection**: All processing is done locally; no data is sent to external servers (unless using image generation)

## AI Conversation Integration

### Design Principles for AI Platforms

Generated JSON modules are designed for AI conversation use. Key principles:

1. **No CLI-style prompts**: Content should NOT contain phrases like "Press Enter to continue" or "Press any key to proceed". These are awkward in conversational AI interfaces.

2. **Natural transitions**: Use the `transitionHint` field (when present) to guide the AI on how to prompt the user, but prefer natural conversational prompts like "Ready to continue?" or "Would you like to practice what you learned?"

3. **Content purity**: The `content` field of modules contains only educational content. Transition guidance belongs in `transitionHint`, not embedded in content.

4. **Flag: `noCliPrompts`**: When `true`, indicates the module was designed without CLI-style prompts and is ready for conversational AI use.

### Module Structure for AI Use

Each module may include these AI-friendly fields:

```json
{
  "id": "teaching_1",
  "type": "teaching",
  "content": "Educational content only - no CLI prompts",
  "transitionHint": "Ready for a practice problem?",
  "noCliPrompts": true
}
```

### Recommended AI Conversation Flow

1. **Present content** naturally as part of the conversation
2. **Reference `transitionHint`** if present, in a conversational way
3. **Wait for user input** - user can respond, ask questions, or say "continue"
4. **Present choices** with IDs that user can type naturally
5. **Process response** and show feedback
6. **Repeat** until module complete

## Changelog

- **v1.0**: Initial version with basic document processing and interactive content generation
- **v1.1**: Added language adaptation (automatic input language detection, full English interaction for English materials) and English trigger words
- **v1.2**: Lightweight refactoring, focused on AI conversation interaction, removed HTML/Twine output, retained JSON structured data, simplified dependencies; **Added four instructional design principles**: high-frequency questioning, problem-solving opportunities, difficulty scaffolding, intelligent adjustment, achieving more personalized and interactive learning experience
- **v1.3**: Added `noCliPrompts` flag and `transitionHint` field, removed CLI-style prompts, supported AI conversation integration
- **v1.4**: **Default sequencing changed to example first.** Every session, topic, and section opens with a worked example and a live demonstration; the definition is named only afterwards. Added the fixed six-step unit order (show → demonstrate → ask → name → generalise → transfer), reconciled Proactive Teaching with example-first delivery, and made quiz explanations example-led.
- **v1.5**: **Quiz difficulty modes added.** Quiz mode now asks easy or hard before building; in hard mode the key is less obvious and in some items the longest option is a distractor. Added the option-length audit (correct answers must be spread across the length distribution, key longest in no more than about one third of items) and a structural-position check, because a key that is always the longest, most hedged option teaches test-taking rather than the subject.

---

*This skill follows WorkBuddy Skill Development Specification and is open source under MIT license.*