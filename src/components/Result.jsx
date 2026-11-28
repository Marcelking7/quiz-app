// Écran de résultats. Reçoit le score déjà calculé par App.
export default function Result({ score, total, onRestart }) {
  return (
    <section className="py-6 text-center">
      <h1 className="text-3xl font-semibold">Quiz terminé !</h1>

      {/* F09 : bonnes réponses sur le nombre total de questions */}
      <p className="mt-8 font-mono text-7xl font-extrabold text-brand">
        {score}
        <span className="text-ink-muted"> / {total}</span>
      </p>
      <p className="mt-4 text-ink-muted">
        Vous avez obtenu {score} bonne{score > 1 ? "s" : ""} réponse{score > 1 ? "s" : ""} sur {total}.
      </p>

      {/* F10 */}
      <button type="button" className="btn mt-10 bg-brand text-canvas" onClick={onRestart}>
        Recommencer
      </button>
    </section>
  );
}
