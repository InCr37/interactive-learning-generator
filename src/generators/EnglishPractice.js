// Offline prompts quote the supplied material. The host tutor can replace these
// with worked subject-specific examples when it prepares the chat script.
function englishPractice(concepts) {
  const dialogues = [];
  const exercises = [];
  const quizzes = [];
  for (const { term, definition } of concepts) {
    const evidence = definition || term;
    const common = { concepts: [term], designPrinciples: ['progressive-disclosure'] };
    dialogues.push({
      ...common, title: 'Explore the source',
      introduction: { guide: 'Consider this passage from the material: “' + evidence + '”.', prompt: '' },
      branches: [{
        id: 'observe', prompt: 'Which part would you like to explore?',
        options: [
          { id: 'meaning', text: 'The main idea', feedback: 'Restate the passage in your own words.' },
          { id: 'example', text: 'An application', feedback: 'Choose a case where the passage applies.' }
        ]
      }]
    });
    exercises.push({
      ...common, title: 'Apply the idea', scenario: 'A classmate is studying “' + term + '”.',
      task: 'Give one example and identify the detail that connects it to the passage.',
      steps: [{ description: 'Pick an example.', guidance: 'Compare its features with the source.' }],
      hints: [{ text: 'What would change if one condition were different?' }],
      feedback: { success: 'Check your explanation against the original wording.' }
    });
    quizzes.push({
      ...common, title: 'Check your understanding', questionType: 'short_answer',
      questionStem: 'How would you explain “' + term + '” to that classmate?',
      expectedAnswer: evidence,
      maxAttempts: 3,
      progressiveHints: [
        'Look for the key condition or relationship in the passage.',
        'Compare a case that fits the passage with one that changes a single detail.'
      ],
      feedback: { correct: 'Your explanation matches the passage.', incorrect: 'Revisit this passage: ' + evidence }
    });
  }
  return { dialogues, exercises, quizzes };
}

module.exports = englishPractice;
