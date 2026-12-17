# Atelier DevOps : réponses

Binôme : **A** = _à compléter_ · **B** = _à compléter_
Dépôt : https://github.com/<utilisateur-A>/atelier-devops
Site : https://<utilisateur-A>.github.io/atelier-devops/

> Les valeurs entre `[ ]` sont à remplacer par ce que vous avez mesuré vous-mêmes.

---

## Exercice 1 : préparer le projet

**a) À quoi sert un test automatisé ? Que vérifie le test « mentions » ?**
Un test automatisé est un petit programme qui exécute le code et compare le résultat obtenu au résultat attendu. On peut le relancer à volonté, en quelques secondes, sans rien vérifier à la main. Il détecte immédiatement une régression, c'est-à-dire une fonctionnalité qui marchait et qui ne marche plus.
Le test « mentions » vérifie que la fonction `mention()` renvoie la bonne mention, y compris aux valeurs limites :
- `mention(16.5)` doit valoir « Très bien » ;
- `mention(12)` doit valoir « Assez bien ». C'est la limite exacte, ce qui vérifie que le seuil est bien `>=` ;
- `mention(9.99)` doit valoir « Non validé », juste en dessous de 10.

**b) Pourquoi le dossier `dist/` est-il dans le `.gitignore` ?**
`dist/` est un dossier **généré** par `npm run build` à partir des sources. On ne versionne que les sources : le dossier peut être recréé à l'identique à tout moment, et c'est le pipeline qui le reconstruit avant chaque déploiement. Le versionner créerait des doublons, des conflits inutiles et un risque de publier une version périmée.

**c) Que fait la commande `npm run build` ?**
Elle exécute le script `build` défini dans `package.json`, c'est-à-dire `node scripts/build.js`. Ce script :
1. supprime l'ancien dossier `dist/` ;
2. recrée `dist/src/` ;
3. copie `index.html` et `src/notes.js` dans `dist/`.

Le résultat est un dossier prêt à être publié sur GitHub Pages.

---

## Exercice 2 : intégration continue (CI)

**a) Sur quelle machine les tests sont-ils exécutés ? Faut-il que votre PC reste allumé ?**
Ils s'exécutent sur un *runner* hébergé par GitHub : une machine virtuelle Ubuntu (`runs-on: ubuntu-latest`), créée pour le job puis détruite. Le PC n'a pas besoin de rester allumé : une fois le `git push` fait, tout se passe sur les serveurs de GitHub.

**b) Quels sont les deux événements qui déclenchent ce pipeline ?**
1. un `push` sur la branche `main` ;
2. une `pull_request` ouverte ou mise à jour vers `main`.

**c) Combien de temps a duré le pipeline ? Pourquoi est-ce important qu'il reste court ?**
Durée mesurée : **[≈ 20 à 30 s]**.
Un pipeline court donne un retour rapide. Le développeur corrige pendant que le contexte est encore frais, les PR ne restent pas bloquées, et l'équipe peut intégrer souvent par petits changements. Un pipeline lent pousse au contraire à le contourner ou à regrouper les changements, ce qui augmente les risques. Il consomme aussi plus de minutes de calcul.

---

## Exercice 3 : casser puis réparer le pipeline

**a) Quel test a échoué, et quelle valeur était attendue ?**
C'est le test **« mentions »**, sur la ligne `assert.strictEqual(mention(12), "Assez bien")`. Avec le seuil passé à `>= 13`, `mention(12)` renvoie « Passable » au lieu de **« Assez bien »**.
Message obtenu : `AssertionError: Expected values to be strictly equal: 'Passable' !== 'Assez bien'`.

**b) Le bug a pourtant été envoyé sur main. Quel problème cela pose-t-il pour l'équipe ?**
Le pipeline a **détecté** le bug, mais seulement **après** qu'il est arrivé sur `main`. Il ne l'a pas **empêché**. Conséquences :
- tous ceux qui font `git pull` récupèrent un code cassé ;
- la branche principale n'est plus livrable, et chacun voit un pipeline rouge sans en être responsable ;
- avec un déploiement automatique, le bug part directement en production.

D'où le besoin de protéger `main` (exercice 4).

**c) Pourquoi utiliser `git revert` plutôt que `git reset --hard` sur une branche partagée ?**
`git revert` crée un **nouveau commit** qui annule le précédent. L'historique est conservé, on garde une trace de l'erreur et de sa correction, et un simple `git push` suffit.
`git reset --hard` **réécrit l'historique** en supprimant des commits. Il faut ensuite un `git push --force`, qui désynchronise les clones des collègues et peut leur faire perdre du travail. De plus, le force push est interdit par la règle de l'exercice 4.

---

## Exercice 4 : protéger la branche main (quality gate)

Code ajouté (branche `feature/mention-excellent`) :

```js
// src/notes.js
function mention(moy) {
  if (moy >= 18) return "Excellent";
  if (moy >= 16) return "Très bien";
  // ...
}
```

```js
// test/notes.test.js
test("mention excellent", () => {
  assert.strictEqual(mention(18), "Excellent");
  assert.strictEqual(mention(17.99), "Très bien");
});
```

**a) Qu'est-ce qu'une quality gate ? Quelles sont les deux conditions de la vôtre ?**
Une *quality gate* (barrière qualité) est un point de contrôle obligatoire. Un changement doit remplir des critères définis à l'avance avant de passer à l'étape suivante, ici la fusion dans `main`.
Nos deux conditions :
1. une Pull Request **relue et approuvée** par au moins 1 personne ;
2. le status check **`tests`** du pipeline CI doit être **vert**.

Les force pushes sont aussi bloqués.

**b) Pourquoi ce mécanisme intéresse-t-il un chef de projet ?**
- `main` reste toujours stable et livrable : la qualité minimale est garantie par l'outil, sans dépendre de la discipline de chacun ;
- les bugs sont repérés tôt, quand ils coûtent le moins cher à corriger ;
- il y a une **traçabilité** complète : qui a modifié, qui a relu, quels tests ont tourné ;
- la relecture partage la connaissance du code dans l'équipe, ce qui limite la dépendance à une seule personne ;
- le processus est visible et mesurable, ce qui fournit des indicateurs pour piloter le projet.

**c) Pourquoi faut-il ajouter le test en même temps que la fonctionnalité ?**
Sans test, la nouvelle fonctionnalité n'est pas protégée : le pipeline vert ne prouve rien pour elle, et une future modification pourrait la casser sans que personne ne le voie. Le test :
- prouve que la fonctionnalité marche, valeurs limites comprises ;
- documente le comportement attendu, ce qui aide le relecteur ;
- protège contre les régressions futures.

L'étape 7 le montre bien : un test faux bloque le bouton Merge.

---

## Exercice 5 : déploiement continu sur GitHub Pages

Temps entre la fusion et la mise en ligne du nouveau titre `<h1>` : **[≈ 1 min]**.

**a) À quoi servent les permissions `pages: write` et `id-token: write` ?**
- `pages: write` autorise le workflow à **publier** un site sur GitHub Pages ;
- `id-token: write` permet au workflow de demander un **jeton OIDC**. `actions/deploy-pages` s'en sert pour prouver à GitHub Pages que le déploiement vient bien de ce dépôt et de ce workflow. Aucun mot de passe ni secret n'est stocké.

Les autres droits sont limités (`contents: read`) : c'est le principe du **moindre privilège**.

**b) Pourquoi relancer `npm test` dans ce workflow avant de déployer ?**
`deploy.yml` est un workflow indépendant de `ci.yml`. Relancer les tests garantit qu'on ne publie **que du code testé**, exactement celui qui va partir en ligne. Le code fusionné peut en effet différer de celui testé dans la PR, quand `main` a évolué entre-temps ou qu'un administrateur a contourné la règle. C'est la dernière barrière avant la production, et elle coûte quelques secondes.

**c) Quelle est la différence entre ce que fait `ci.yml` et ce que fait `deploy.yml` ?**

| | `ci.yml` (intégration continue) | `deploy.yml` (déploiement continu) |
|---|---|---|
| Déclencheur | push **et** Pull Request vers `main` | push sur `main` seulement, donc après une fusion |
| Rôle | **vérifier** : tests et build | **publier** : tests, build, puis mise en ligne |
| Résultat | un statut vert ou rouge (retour rapide) | le site mis à jour sur GitHub Pages |
| Jobs | `tests` | `build` puis `deploy` (`needs: build`) |

---

## Exercice 6 : livraison continue

**a) Expliquez avec vos mots la différence entre livraison continue et déploiement continu.**
Dans les deux cas, chaque changement est automatiquement testé et construit.
- **Livraison continue** : la version est toujours **prête** à partir en production, mais la mise en ligne n'a lieu qu'après la **validation d'une personne**. Ici, B doit cliquer sur *Review deployments* puis *Approve*.
- **Déploiement continu** : tout changement qui passe le pipeline part en production **automatiquement**, sans intervention humaine.

**b) Citez deux contextes où une validation humaine avant la mise en production est préférable.**
1. Les **secteurs réglementés ou critiques** (banque, santé, assurance) : la loi ou un audit impose une approbation tracée avant chaque mise en production.
2. Une **mise en ligne liée à une date métier** : lancement commercial ou campagne marketing coordonnée, ou au contraire une période à risque où l'on gèle les déploiements (soldes, inscriptions, examens).

On peut aussi citer : une recette (validation) exigée par le client, ou une migration de base de données irréversible.

---

## Tableau DORA

> L'énoncé de l'exercice 7 ne figure pas dans le document. Le tableau ci-dessous reprend les 4 indicateurs DORA, à compléter avec vos propres données (onglet Actions, historique des PR).

| Indicateur DORA | Définition | Comment le mesurer dans le dépôt | Valeur mesurée |
|---|---|---|---|
| **Fréquence de déploiement** | Nombre de mises en production par période | Nombre d'exécutions réussies du workflow *Deploy* pendant la séance | [ex. 4 déploiements / 3 h] |
| **Délai de mise en production** (*lead time for changes*) | Temps entre le commit et sa mise en ligne | Heure du premier commit de la PR → heure de fin du job `deploy` | [ex. ≈ 10 min] |
| **Taux d'échec des changements** | Part des changements qui provoquent un échec ou un bug | Exécutions rouges / total des exécutions sur `main` | [ex. 1/6 ≈ 17 % (bug de l'ex. 3)] |
| **Temps de restauration** (*MTTR*) | Temps pour revenir à un état sain après un incident | Heure du pipeline rouge (ex. 3) → heure du pipeline vert après `git revert` | [ex. ≈ 3 min] |
