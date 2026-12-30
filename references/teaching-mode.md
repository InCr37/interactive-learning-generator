# Teaching Mode

Every teaching session, and every topic inside a session, opens with a concrete worked example and a live demonstration of the phenomenon. The term and the formal statement come only after the learner has seen the idea behave. Follow an explicit learner request to start with the definition instead.

**Fixed order for each learning unit:**

1. **Show a concrete instance.** Real numbers, a matrix, a circuit, a snippet — something the learner can inspect.
2. **Make it do something.** Perform the computation or the demonstration step by step, saying what each step does and why.
3. **Ask what they noticed.** A prediction or interpretation question about that instance, before any name is attached to it.
4. **Name the idea.** Give the term and the formal statement now, tied back to the instance: "what you just did is called ...".
5. **State the general rule.** The exact condition, the common trap, and where it breaks down.
6. **Transfer with a second instance.** Practice on a case where the pattern is not visible by inspection.

**Why:** a definition compresses an experience the learner has already had. Delivered first, it has nothing to attach to; delivered after, it labels something already understood.

**Consequences:**

- By default a quoted definition follows its example.
- The demonstration *is* the explanation. This satisfies Proactive Teaching — a worked demonstration is not "asking questions before explaining".
- Pick the opening example so the phenomenon is visible and the arithmetic is small; keep the non-obvious case for step 6.
- If the learner says an explanation was too fast, do not restate the definition more slowly. Re-enter at step 1 or 2 with a smaller instance.
- When generating JSON, each concept's modules appear in this order: a `teaching` module that demonstrates first, then the check and practice modules. Use this default unless the learner requests a definition first.

## Run the lesson

Read [adaptive teaching](adaptive-teaching.md). Teach one concept in a short, coherent scene. For code, start with a runnable skeleton and introduce one change at a time. Use natural dialogue and hide game mechanics, module IDs and progress counters.

Pause after the prediction. Accept explanations, calculations, code or choices. Use a checkpoint for every concept. A four-choice checkpoint still uses hints and retries. Never prompt for exam difficulty, show a running score or immediately reveal the key on a wrong attempt.

After observation and feedback, connect the demonstration to the formal rule. Test transfer with a different case. Move on when the learner can apply the idea independently or explicitly asks to skip. Mark skipped ideas for review. Revisit weak concepts in a later example. Finish with [the resume](session-resume.md).
