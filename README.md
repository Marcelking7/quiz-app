# Quiz fun

Mini-projet React : un quiz à choix unique. Une question s'affiche à la fois,
on peut revenir en arrière pour modifier une réponse, et le score est affiché
à la fin.

## Fonctionnalités

- **F01** — La première question s'affiche dès le lancement (numéro, énoncé, 4 réponses).
- **F02 / F03** — 5 questions tirées au hasard au lancement dans une banque de
  20 questions (`src/data/questions.json`). Chacune a 4 réponses, dont une seule correcte.
- **F04** — Une seule réponse sélectionnable par question, visible et modifiable à tout moment.
- **F05** — Boutons « Précédent » (désactivé à la première question) et « Suivant ».
- **F06** — « Suivant » est désactivé tant qu'aucune réponse n'est sélectionnée.
- **F07** — Chaque réponse reste sélectionnée quand on quitte une question puis qu'on y revient.
- **F08** — À la dernière question, « Terminer le quiz » ouvre l'écran des résultats.
- **F09** — Le score indique le nombre de bonnes réponses sur le nombre de questions.
- **F10** — « Recommencer » efface les réponses et ramène à la première question
  (les mêmes 5 questions sont conservées).
- Interface lisible sur mobile et sur ordinateur.

## Lancer le projet

Prérequis : Node.js 18 ou plus récent.

```bash
npm install
npm run dev
```

Ouvrez ensuite l'adresse affichée dans le terminal (en général http://localhost:5173).

Pour compiler la version de production :

```bash
npm run build
npm run preview
```

## Technologies

React 19, Vite 6, Tailwind CSS v4, JavaScript (sans TypeScript).

## Organisation du code

```
src/
├── main.jsx                point d'entrée React
├── App.jsx                 état du quiz (useState) et assemblage
├── quizLogic.js            tirage aléatoire des questions et calcul du score
├── index.css               Tailwind, thème (couleurs) et style des boutons
├── data/questions.json     banque de 20 questions
└── components/
    ├── Question.jsx        une question, la barre de progression et la navigation
    ├── Choice.jsx          une proposition de réponse
    └── Result.jsx          l'écran de score
```

### Découpage des composants

| Composant | Rôle | State | Props reçues |
|---|---|---|---|
| `App` | Garde l'état, gère les actions, choisit l'écran à afficher | oui | — |
| `Question` | Affiche la question, ses 4 réponses et les boutons de navigation | non | `question`, `index`, `total`, `selected`, `onSelect`, `onPrev`, `onNext` |
| `Choice` | Affiche une réponse et signale le clic | non | `letter`, `label`, `selected`, `onSelect` |
| `Result` | Affiche le score et le bouton « Recommencer » | non | `score`, `total`, `onRestart` |

Seul `App` possède un state. Les autres composants reçoivent les données par
props et remontent les clics à `App` par des fonctions (`onSelect`, `onNext`...).

### Format des questions

Chaque question est un objet du fichier `questions.json` :

```json
{
  "id": 1,
  "question": "Quel animal est surnommé le roi de la jungle ?",
  "options": ["Le tigre", "Le lion", "L'éléphant", "Le gorille"],
  "correctIndex": 1
}
```

`correctIndex` est la position (de 0 à 3) de la bonne réponse dans `options`.

### Où sont conservées les réponses ?

Dans `App.jsx`, avec `useState`. L'état du quiz est :

- `quizQuestions` : les 5 questions tirées au lancement ;
- `current` : l'indice de la question affichée ;
- `answers` : un tableau avec une case par question, qui contient `null`
  (pas encore de réponse) ou l'indice de la réponse choisie ;
- `done` : indique si on affiche le questionnaire ou les résultats
  (rendu conditionnel).

Comme `answers` garde toutes les réponses, une réponse reste sélectionnée quand
on change de question puis qu'on revient. L'état est placé dans `App` parce qu'il
doit survivre au changement de question et servir aussi à l'écran de résultats.

### Comment est calculé le score ?

Le score n'est pas stocké dans le state : `calculateScore` (dans `quizLogic.js`)
le recalcule à chaque rendu en comparant chaque réponse de `answers` avec le
`correctIndex` de la question correspondante.

### Choix techniques

- **Mise à jour immuable** : quand on sélectionne une réponse, `answers` est
  remplacé par un nouveau tableau créé avec `map()`. React compare les références
  pour savoir si le state a changé : modifier directement le tableau existant ne
  garantirait pas un nouveau rendu.
- **Affichage des réponses** : les 4 réponses sont affichées avec `map()` sur
  `question.options`, avec `key={option}` pour que React identifie chaque élément de la liste.
- **Boutons désactivés** : « Précédent » est désactivé quand `current === 0`,
  « Suivant » et « Terminer le quiz » le sont tant que la réponse vaut `null`.
- **Tirage aléatoire** : `drawQuestions` mélange une copie de la banque
  (algorithme de Fisher-Yates) et garde les 5 premières. Il est appelé une seule fois,
  au lancement, via `useState(() => drawQuestions())`.
- **Thème** : les couleurs sont définies une seule fois dans `index.css` (`@theme`)
  et utilisées partout avec des classes Tailwind (`bg-brand`, `text-ink-muted`...).

La documentation technique détaillée se trouve dans [`docs/DOCUMENTATION.md`](docs/DOCUMENTATION.md).

## Ressources utilisées

- **VS Code** : éditeur de code du projet.
- **Documentation officielle de React** (react.dev) : `useState`, les props, le
  rendu conditionnel, les listes et l'attribut `key`.
- **Claude**, utilisé comme assistant : explications sur React et sur les hooks,
  relecture du code, vérification de la conformité avec le sujet (F01 à F10) et
  aide pour réunir mes deux premières versions du quiz en une seule.
- **Lovable** : aide pour générer une première version de l'interface.
- **ChatGPT** : aide pour la génération de code et la compréhension de React.

## Difficultés et apprentissages

### 1. Traduire le comportement attendu en code

**Difficulté :** le sujet décrit ce que le joueur doit voir et faire (« la réponse
reste sélectionnée quand on revient », « Suivant est bloqué tant qu'on n'a pas
répondu »...). J'avais du mal à passer de ces phrases à des variables et à des
fonctions concrètes.

**Ce que j'ai essayé :** au début, je voulais stocker beaucoup de choses : la
réponse de la question affichée, le score, un indicateur « déjà répondu »...
Ces valeurs se contredisaient vite (par exemple un score qui ne se mettait pas à
jour quand je changeais de réponse).

**Ce qui a fonctionné :** reprendre chaque fonctionnalité (F01 à F10) une par une
et me demander « quelle information faut-il retenir pour ça ? ». J'ai fini avec
seulement quatre états : les questions de la partie, l'indice de la question
affichée, un tableau `answers` avec une case par question, et `done` pour savoir
si on affiche les résultats. Tout le reste (le score, « est-ce la dernière
question ? », « y a-t-il une réponse ? ») se **calcule** à partir de ces états.

**Ressources :** la page « Choosing the State Structure » de react.dev et Claude
comme assistant pour m'expliquer pourquoi le score n'a pas besoin d'être un state.

**Ce que j'en retiens :** garder le moins d'état possible et calculer le reste.
Moins il y a d'états, moins il y a de risques d'incohérence.

### 2. Choisir les bonnes fonctions et comprendre les hooks

**Difficulté :** savoir quel outil utiliser à quel moment : `useState` ou une
simple variable ? `map()`, `filter()` ou `reduce()` ? Et pourquoi `answers[0] = 2`
ne suffit pas à mettre l'écran à jour.

**Ce que j'ai essayé :** modifier directement le tableau des réponses. L'affichage
ne changeait pas toujours, et je ne comprenais pas pourquoi.

**Ce qui a fonctionné :** comprendre que React compare les **références** : il faut
donner à `setAnswers` un **nouveau** tableau, créé avec `map()`. J'ai aussi appris
à utiliser `map()` pour afficher les 4 réponses, `reduce()` pour compter les bonnes
réponses, et `useState(() => drawQuestions())` pour que le tirage des questions ne
se fasse qu'une seule fois, au lancement.

**Ressources :** les pages « Updating Arrays in State » et « useState » de react.dev,
et Claude comme assistant pour m'expliquer les hooks et relire mon code.

**Ce que j'en retiens :** un hook comme `useState` garde une valeur entre deux rendus,
et seul l'appel de sa fonction de mise à jour déclenche un nouveau rendu. Les
données doivent être traitées comme non modifiables : on crée une nouvelle version
au lieu de changer l'ancienne.
