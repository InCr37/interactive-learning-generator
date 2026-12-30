# JSON session script

Before playback, map the source to objectives, prerequisites and common confusions. Plan a path that covers each requested objective. Ground factual claims and answer keys in readable material. Label illustrative assumptions. Resolve contradictions or missing evidence before testing a claim.

Generate a private JSON object with sessionMode (teaching or quiz), title, language and content.modules in playback order. Each module needs a unique id, type, objective and actual learner-facing material. Use next for a named successor, otherwise advance in array order. The final module ends the path. Supply complete examples, questions, expected reasoning and responses, including the words of each hint. Keep session state separate from authored material.

- Teaching uses teaching, dialogue, exercise and checkpoint modules. Store explanations in content. Put a checkpoint's questionStem, questionType, expectedAnswer or correctAnswers, options, feedback, progressiveHints and maxAttempts inside checkpoint. Use onIncorrect for ordered remediation actions and onCorrect for the next module ID. Adapt only future teaching steps. Use a fresh transfer checkpoint after a worked solution, even at the end of the planned script. See [worked script](../examples/sample_output.json).
- In assessment scripts use type quiz with the item under quiz. Follow the active guide for construction and scoring.
- Give choices unique IDs and text. Store the key as correctAnswers containing option IDs. A learner sees only the current prompt and public choices. Keep keys, rubrics, hint lists, branching logic and explanations private until needed.
- Import older interactiveModules as content.modules. Interpret old quiz and multiple_choice items inside teaching as checkpoints. Preserve original identifiers and correct choices. An explicit session selection takes precedence over imported labels.
- Validate before playback and after edits. Check nonempty steps, unique IDs, reachable successors, finite retries, a path to completion, valid keys, agreement between explanations and keys, language and mode. Repair inconsistent data before use. Ask for missing source facts when verification is impossible.

## Keep the position across turns

Keep sessionMode, currentId, objective, pending prompt, attempts, hints used, observations and remaining module IDs together. Before presenting a question, store its ID. After a side question or clarification, return to that same ID. Recheck the active guide when the conversation grows long. Never reselect the mode from a module name or from the last answer. For an explicit switch keep separate state for each script. Neither a score nor a hint counter carries between scripts.
