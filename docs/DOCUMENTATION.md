# Documentation technique : Quiz fun

Ce document décrit le fonctionnement du projet : fichiers, données, état, flux
de données, correspondance avec le sujet (F01 à F10) et plan de test. Pour
lancer le projet, voir le `README.md`.

## 1. Présentation

Quiz interactif à choix unique, développé avec React.

- 5 questions sont tirées au hasard dans une banque de 20 questions.
- Chaque question propose 4 réponses, dont une seule est correcte.
- Le joueur navigue avec « Précédent » et « Suivant », et peut modifier ses réponses.
- À la fin, l'écran de résultats affiche le score, avec un bouton « Recommencer ».

Aucun serveur, aucune base de données et aucune sauvegarde : tout vit dans la
mémoire du navigateur et disparaît à l'actualisation de la page.

## 2. Technologies

| Outil | Version | Rôle |
|---|---|---|
| React | 19 | Interface et état |
| Vite | 6 | Serveur de développement et compilation |
| Tailwind CSS | 4 | Mise en forme (classes utilitaires) |
| JavaScript | ES modules | Pas de TypeScript |

## 3. Arborescence

```
quiz-app/
├── .gitignore                 exclut node_modules, dist, fichiers .env
├── README.md                  présentation et lancement
├── docs/DOCUMENTATION.md      ce document
├── index.html                 page HTML qui contient <div id="root">
├── package.json               dépendances et scripts npm
├── vite.config.js             configuration de Vite (plugins React et Tailwind)
└── src/
    ├── main.jsx               point d'entrée : monte <App /> dans #root
    ├── App.jsx                état du quiz et assemblage
    ├── quizLogic.js           tirage aléatoire et calcul du score
    ├── index.css              Tailwind, thème et style des boutons
    ├── data/questions.json    banque de questions
    └── components/
        ├── Question.jsx       question + progression + navigation
        ├── Choice.jsx         une proposition de réponse
        └── Result.jsx         écran de score
```

### Rôle de chaque fichier

- **`index.html`** : fournit l'élément `#root` et charge `src/main.jsx`.
- **`main.jsx`** : crée la racine React avec `createRoot` et affiche `<App />`
  dans `<StrictMode>` (mode qui détecte certains problèmes en développement).
- **`App.jsx`** : garde l'état, définit les actions (`selectAnswer`, `goPrev`,
  `goNext`, `restart`) et choisit l'écran à afficher.
- **`components/`** : composants d'affichage, sans state, qui reçoivent tout par props.
- **`quizLogic.js`** : fonctions pures, sans React : `drawQuestions` et `calculateScore`.
- **`questions.json`** : les données. Modifier les questions ne demande aucun
  changement dans le code.
- **`index.css`** : `@import "tailwindcss"`, le thème `@theme` (couleurs `canvas`,
  `panel`, `raised`, `brand`, `finish`, `ink`, `ink-muted`) et l'utilitaire `btn`.

## 4. Les données

| Champ | Type | Règle |
|---|---|---|
| `id` | nombre | Unique. |
| `question` | texte | L'énoncé affiché. |
| `options` | tableau de 4 textes | Les réponses proposées, toutes différentes (utilisées comme `key`). |
| `correctIndex` | nombre de 0 à 3 | Position de la bonne réponse dans `options`. |

### Ajouter une question

1. Ajoutez un objet à la fin de `questions.json`, avec un `id` nouveau.
2. Mettez exactement 4 `options`, toutes différentes.
3. Indiquez la position de la bonne réponse dans `correctIndex` (la première
   réponse a l'indice 0).

## 5. Fonctions de `quizLogic.js`

### `drawQuestions(source, count, random)`

Retourne `count` questions (5 par défaut) tirées au hasard.

1. Copie le tableau avec `[...source]`, pour ne pas modifier la banque d'origine.
2. Mélange la copie avec l'algorithme de Fisher-Yates.
3. Garde les `count` premières questions avec `slice`.

### `calculateScore(answers, questions)`

Retourne le nombre de bonnes réponses : pour chaque case de `answers`, ajoute 1
si la valeur est égale au `correctIndex` de la question au même rang. Une
question sans réponse (`null`) ne rapporte rien.

## 6. L'état et les props

### State (dans `App`)

| État | Valeur initiale | Rôle |
|---|---|---|
| `quizQuestions` | 5 questions tirées par `drawQuestions()` | Les questions de la partie. Jamais modifié après le lancement. |
| `current` | `0` | Indice de la question affichée. |
| `answers` | `[null, null, null, null, null]` | Une case par question : `null` ou l'indice de la réponse choisie. |
| `done` | `false` | `false` : questionnaire. `true` : résultats. |

### Valeurs calculées (pas de state)

- `score = calculateScore(answers, quizQuestions)` dans `App` ;
- `isLast` et `hasAnswer` dans `Question`, à partir de ses props.

Stocker ces valeurs dans un state obligerait à les garder synchronisées avec les
autres, ce qui ouvre la porte aux incohérences.

### Props

```
App ──question, index, total, selected, onSelect, onPrev, onNext──▶ Question
Question ──letter, label, selected, onSelect──▶ Choice (×4)
App ──score, total, onRestart──▶ Result
```

Les données descendent par props ; les événements remontent par les fonctions
reçues en props (`onSelect`, `onNext`, `onRestart`...).

### Pourquoi l'état est-il dans `App` ?

`answers` doit survivre au changement de question (F07) et servir à l'écran de
résultats (F09). `App` est le parent commun de `Question` et de `Result` : c'est
donc le bon endroit. Si l'état était dans `Question`, il serait perdu quand on
affiche `Result`.

## 7. Flux de données : que se passe-t-il quand on clique sur une réponse ?

1. Le joueur clique sur un `Choice`. Son `onClick` appelle `onSelect()`.
2. Cette fonction, créée dans `Question`, appelle `onSelect(i)` reçue de `App`,
   c'est-à-dire `selectAnswer(i)`.
3. `selectAnswer` appelle `setAnswers(...)` avec une fonction qui construit un
   **nouveau tableau** : `map()` remplace la valeur à la position `current` par `i`
   et recopie les autres.
4. L'appel de `setAnswers` demande à React un nouveau rendu de `App`.
5. React réexécute `App` : `answers[current]` contient la nouvelle valeur, transmise
   à `Question` par la prop `selected`.
6. `Question` passe `selected === i` à chaque `Choice` : le bouton choisi prend la
   couleur d'accent et `aria-pressed` passe à `true`.
7. React compare le résultat avec l'affichage précédent et ne modifie dans le
   navigateur que ce qui a changé.

### Pourquoi créer un nouveau tableau ?

React détecte un changement de state en comparant les **références** (l'ancien
tableau et le nouveau). Si l'on modifiait le tableau existant (`answers[0] = 2`),
la référence ne changerait pas, et React pourrait ne pas redessiner l'écran.
`map()` renvoie toujours un nouveau tableau, ce qui garantit la mise à jour.

### Qu'est-ce qui déclenche un nouveau rendu ?

L'appel d'une fonction de mise à jour du state (`setAnswers`, `setCurrent`,
`setDone`) avec une valeur différente. React réexécute alors le composant et ses
enfants, recalcule le JSX et met à jour uniquement les parties du DOM qui ont changé.

## 8. Rendu conditionnel et listes

- **Questionnaire ou résultats** : `{done ? <Result ... /> : <Question ... />}` dans `App`.
- **Bouton de droite** : « Suivant » ou « Terminer le quiz » selon `isLast`.
- **Boutons désactivés** : `disabled={index === 0}` pour « Précédent » ;
  `disabled={!hasAnswer}` pour « Suivant » et « Terminer le quiz ».
- **Liste des réponses** : `question.options.map((option, i) => <Choice key={option} ... />)`.

### À quoi sert `key` ?

`key` permet à React d'identifier chaque élément d'une liste d'un rendu à l'autre,
pour savoir lequel a été ajouté, retiré ou conservé. Elle doit être unique parmi
les éléments de la liste et stable. Ici, le texte de l'option remplit ce rôle.
L'indice du tableau convient mal quand l'ordre de la liste peut changer.

## 9. Correspondance avec le sujet

| Nº | Comportement attendu | Mise en œuvre |
|---|---|---|
| F01 | Le quiz affiche directement la question au lancement | Pas d'écran d'accueil. `current` vaut `0` : `App` affiche la première question. |
| F02 | Au moins 3 questions, 4 réponses, une seule correcte | 20 questions dans le JSON, 5 par partie. 4 `options` et un `correctIndex` par question. |
| F03 | Questions issues d'une collection, affichées une par une | `questions.json` est lu par `drawQuestions`. On affiche `quizQuestions[current]`. |
| F04 | Une seule réponse sélectionnable, modifiable | `selectAnswer` remplace la valeur de `answers[current]`. `Choice` met en évidence le choix. |
| F05 | « Précédent » et « Suivant », « Précédent » désactivé à la première | `goPrev` / `goNext` ; `disabled={index === 0}`. |
| F06 | Pas de question suivante sans réponse | `disabled={!hasAnswer}`, et `goNext` ne fait rien si la réponse vaut `null`. |
| F07 | La réponse reste sélectionnée au retour | `answers` garde toutes les réponses ; `selected={answers[current]}`. |
| F08 | « Terminer le quiz » ouvre les résultats | Sur la dernière question, `goNext` appelle `setDone(true)`. |
| F09 | Score = bonnes réponses / nombre de questions | `calculateScore` ; `Result` affiche `{score} / {total}`. |
| F10 | « Recommencer » efface les réponses et revient à la première question | `restart` : `setAnswers` avec des `null`, `setCurrent(0)`, `setDone(false)`. |

### Choix de conception

- **Pas d'écran d'accueil** : F01 demande d'afficher directement la question.
- **Tirage aléatoire au lancement** : les questions varient d'une partie à l'autre.
  Le tirage n'est fait qu'une fois (`useState(() => drawQuestions())`). Ainsi
  « Recommencer » garde les mêmes questions, et F10 est vérifiable simplement.
- **Pas de correction détaillée** : non exigée par le sujet.

## 10. Plan de test manuel

Lancez `npm run dev`, puis vérifiez dans l'ordre.

| Test | Résultat attendu |
|---|---|
| Ouvrir la page | La question 1 s'affiche, avec 4 réponses. « Précédent » est grisé. |
| Cliquer sur « Suivant » sans rien choisir | Le bouton est grisé, on reste sur la question. |
| Choisir une réponse | Elle est mise en évidence. |
| Choisir une autre réponse | La première est désélectionnée, la nouvelle est en évidence. |
| Passer à la question 2 puis revenir | La réponse choisie à la question 1 est toujours en évidence. |
| Aller à la dernière question | Le bouton devient « Terminer le quiz », grisé tant que rien n'est choisi. |
| Terminer avec 3 bonnes et 2 mauvaises réponses | L'écran affiche `3 / 5`. |
| Cliquer sur « Recommencer » | La question 1 s'affiche, et plus aucune réponse n'est sélectionnée. |
| Réduire la fenêtre à la taille d'un téléphone | L'interface reste lisible. |
| Actualiser la page | Une nouvelle partie démarre avec 5 questions tirées au hasard. |

Astuce : pour connaître la bonne réponse de chaque question pendant les tests,
regardez le `correctIndex` dans `questions.json`.

## 11. Limites et évolutions possibles

- Afficher une correction détaillée à la fin.
- Afficher le score en pourcentage.
- Sauvegarder les meilleurs scores (stockage persistant, non exigé).
- Ajouter des tests automatiques sur `drawQuestions` et `calculateScore`.

## 12. Ressources utilisées

- Documentation officielle de React (react.dev).
- VS Code : éditeur de code.
- Claude, utilisé comme assistant : explications sur React et les hooks,
  relecture, vérification de la conformité avec le sujet.
- Lovable : génération d'une première version de l'interface.
- ChatGPT : génération de code et compréhension de React.
