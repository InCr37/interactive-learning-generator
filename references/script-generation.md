# JSON script

Applies only when generating, revising or importing a script.

Map source evidence to objectives and prerequisites. Mark incomplete coverage. Resolve missing facts before testing them. Label illustrative assumptions.

Create a JSON object with `sessionMode`, title, language and `content.modules` in playback order. Give each module a unique id, type, objective and actual learner-facing content. Use next for a successor ID or advance in array order.

- Teaching uses teaching, dialogue, exercise and checkpoint modules. Put the question under checkpoint. Store maxAttempts and progressiveHints inside checkpoint. Put ordered onIncorrect actions and any onCorrect successor on the module. Adapt only future steps.
- Quiz uses quiz modules with the question under quiz. Keep the prepared key fixed.
- Questions need questionStem, questionType and feedback. Include expectedAnswer for open responses or options with unique IDs, text and correctAnswers referencing those IDs.

Import legacy interactiveModules as content.modules. In teaching, normalize quiz and multiple_choice items to checkpoints. Preserve IDs and keys.

Validate language, mode, source support, complete prompts, finite retries, reachable successors, termination and agreement between choices, explanations and keys. Repair inconsistencies before playback.

Keep progress outside the script. Track currentId, pending response, attempts, hints, demonstrated understanding and gaps. Keep scores only for assessments.
