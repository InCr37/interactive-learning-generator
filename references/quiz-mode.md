# Quiz Mode

Use only for an explicit assessment. Keep the question set and difficulty fixed. A hint request or ambiguous answer leaves the item pending without scoring. Clarify the wording without revealing a solution. Accept an unambiguous option text or letter once. Discuss completed items without advancing or rescoring. Only report elapsed time with a reliable clock.

**Difficulty mode — ask before building.** Unless the learner has already specified difficulty, before writing any questions, ask the user to choose **easy** or **hard**. Do not infer the mode from the subject matter or the user's tone.

- **Easy mode** — the correct option names the concept and its defining feature directly; distractors reflect easily distinguished misconceptions. Suits a first pass through new material.
- **Hard mode** — the correct answer is less obvious. It may require combining two ideas, may be worded less directly than a distractor, and may be the *shorter* option. Distractors are built from real misconceptions and each sounds individually defensible. In hard mode, in some questions the longest option is deliberately a distractor, not the key.

If the user explicitly delegates the choice, default to easy mode for a first quiz and state the default in one line.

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
