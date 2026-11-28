import { useState } from "react";
import { calculateScore, drawQuestions } from "./quizLogic.js";
import Question from "./components/Question.jsx";
import Result from "./components/Result.jsx";

// App garde TOUT l'état du quiz : il doit survivre au changement de question
// et servir aussi à l'écran de résultats. Les enfants le reçoivent par props.
export default function App() {
  // 1. Les 5 questions de la partie, tirées une seule fois au lancement.
  const [quizQuestions] = useState(() => drawQuestions());

  // 2. Question affichée (0 = la première) — F01
  const [current, setCurrent] = useState(0);

  // 3. Une case par question : null = pas répondu, sinon position choisie (0 à 3) — F07
  const [answers, setAnswers] = useState(() => quizQuestions.map(() => null));

  // 4. Questionnaire (false) ou résultats (true) ?
  const [done, setDone] = useState(false);

  const total = quizQuestions.length;

  // Le score n'est pas stocké : il se déduit des réponses à chaque rendu.
  const score = calculateScore(answers, quizQuestions);

  // F04 : remplace la réponse de la question courante.
  // map() crée un NOUVEAU tableau : React voit le changement et refait le rendu.
  const selectAnswer = (optionIndex) => {
    setAnswers((prev) => prev.map((a, i) => (i === current ? optionIndex : a)));
  };

  const goPrev = () => setCurrent((c) => c - 1);

  const goNext = () => {
    if (answers[current] === null) return; // F06
    if (current === total - 1) setDone(true); // F08
    else setCurrent((c) => c + 1);
  };

  // F10 : tout remettre à zéro (les mêmes questions sont conservées)
  const restart = () => {
    setAnswers(quizQuestions.map(() => null));
    setCurrent(0);
    setDone(false);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col justify-center px-4 py-10 sm:py-16">
      <p className="mb-6 font-mono text-xs tracking-[0.3em] text-brand uppercase">
        Mini-projet · Quiz fun
      </p>

      <div className="rounded-3xl bg-panel p-5 shadow-xl sm:p-8">
        {/* Rendu conditionnel : questionnaire ou résultats */}
        {done ? (
          <Result score={score} total={total} onRestart={restart} />
        ) : (
          <Question
            question={quizQuestions[current]}
            index={current}
            total={total}
            selected={answers[current]}
            onSelect={selectAnswer}
            onPrev={goPrev}
            onNext={goNext}
          />
        )}
      </div>
    </main>
  );
}
