import questionBank from "./data/questions.json";

// Nombre de questions par partie
export const QUIZ_LENGTH = 5;

// Tire `count` questions au hasard (mélange de Fisher-Yates sur une copie :
// la banque d'origine n'est jamais modifiée).
export function drawQuestions(source = questionBank, count = QUIZ_LENGTH, random = Math.random) {
  const shuffled = [...source];

  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, Math.min(count, source.length));
}

// F09 : nombre de bonnes réponses.
// answers[i] = position de la réponse choisie à la question i (ou null).
export function calculateScore(answers, questions) {
  return answers.reduce(
    (score, selected, i) => (selected === questions[i].correctIndex ? score + 1 : score),
    0,
  );
}
