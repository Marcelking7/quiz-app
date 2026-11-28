import Choice from "./Choice.jsx";

const LETTERS = ["A", "B", "C", "D"];

// Affiche UNE question et la navigation. Aucun useState ici :
// l'état vit dans App et arrive par props.
export default function Question({
  question, index, total, selected, onSelect, onPrev, onNext,
}) {
  const isLast = index === total - 1;
  const hasAnswer = selected !== null;

  return (
    <section>
      {/* F01 : numéro de la question */}
      <p className="mb-2 font-mono text-sm text-ink-muted">
        Question {index + 1} sur {total}
      </p>

      {/* Barre de progression */}
      <div className="mb-6 h-1.5 rounded-full bg-raised">
        <div
          className="h-full rounded-full bg-brand transition-all"
          style={{ width: `${((index + 1) / total) * 100}%` }}
        />
      </div>

      <h1 className="text-2xl leading-tight font-bold sm:text-3xl">{question.question}</h1>
      <p className="mt-3 mb-6 text-sm text-brand">Une seule bonne réponse</p>

      {/* map() : un <Choice> par proposition. key = identité stable de l'élément */}
      <div className="grid gap-3">
        {question.options.map((option, i) => (
          <Choice
            key={option}
            letter={LETTERS[i]}
            label={option}
            selected={selected === i}
            onSelect={() => onSelect(i)}
          />
        ))}
      </div>

      <div className="mt-8 flex justify-between gap-4">
        {/* F05 : désactivé à la première question */}
        <button type="button" className="btn bg-raised" onClick={onPrev} disabled={index === 0}>
          Précédent
        </button>

        {/* F06 : désactivé tant qu'aucune réponse n'est choisie.
            F08 : à la dernière question, le bouton devient « Terminer le quiz ». */}
        <button
          type="button"
          className={`btn text-canvas ${isLast ? "bg-finish" : "bg-brand"}`}
          onClick={onNext}
          disabled={!hasAnswer}
        >
          {isLast ? "Terminer le quiz" : "Suivant"}
        </button>
      </div>
    </section>
  );
}
