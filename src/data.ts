/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Course, Lesson, Evaluation, CourseModule } from './types';

export const INITIAL_COURSES: Course[] = [
  // --- HIGHER EDUCATION (Licence L2 / L3) ---
  {
    id: 'cours-web-dynamique',
    title: 'Développement Web Dynamique & AJAX',
    description: 'Conception d\'architectures client-serveur réactives adaptées aux licences technologiques. Couvre HTML5/CSS3, JavaScript asynchrone, requêtes AJAX avec Fetch, et intégration asynchrone avec base de données.',
    category: 'Ingénierie Web',
    teacherName: 'Dr. Jean Dupont (Université de Yaoundé I)',
    createdAt: '2026-05-10T08:00:00Z',
    image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=600&q=80',
    subsystem: 'bilingue',
    level: 'superieur',
    gradeClass: 'Licence 2 (L2)',
    officialExam: 'Licence'
  },
  {
    id: 'cours-bdd-sql',
    title: 'Bases de Données Relationnelles & SQL',
    description: 'Modélisation conceptuelle (MCD, MLD) et manipulation avancée avec le langage SQL. Création de tables, contraintes d\'intégrité, indexation, jointures et requêtes optimisées conformes au système LMD.',
    category: 'Systèmes de Données',
    teacherName: 'Mme. Sophie Martin (Université de Douala)',
    createdAt: '2026-05-12T09:30:00Z',
    image: 'https://images.unsplash.com/photo-1544383835-bda2bc66a55d?auto=format&fit=crop&w=600&q=80',
    subsystem: 'bilingue',
    level: 'superieur',
    gradeClass: 'Licence 2 (L2)',
    officialExam: 'Licence'
  },
  {
    id: 'cours-algo-structures',
    title: 'Algorithmique & Structures de Données',
    description: 'Principes fondamentaux de programmation universitaire : récursivité, arbres de recherche, complexité algorithmique temporelle et spatiale pour cadres de développement au Cameroun.',
    category: 'Sciences de l\'Ingénierie',
    teacherName: 'Prof. Marc Bernard (Université de Dschang)',
    createdAt: '2026-05-14T11:00:00Z',
    image: 'https://images.unsplash.com/photo-1607799279861-4dd421887fb3?auto=format&fit=crop&w=600&q=80',
    subsystem: 'bilingue',
    level: 'superieur',
    gradeClass: 'Licence 2 (L2)',
    officialExam: 'Licence'
  },

  // --- SECONDARY GENERAL EDUCATION - Francophone (Terminale C / D / TI) ---
  {
    id: 'cours-maths-tlec',
    title: 'Mathématiques Spéciales : Algèbre & Analyse',
    description: 'Préparation intensive aux épreuves de Mathématiques du Baccalauréat C et D camerounais. Traite des nombres complexes, de la géométrie vectorielle de l\'espace, et de l\'intégration.',
    category: 'Mathématiques',
    teacherName: 'M. Jean-Marc Mbarga (Lycée de Mballa II, Yaoundé)',
    createdAt: '2026-05-15T09:00:00Z',
    image: 'https://images.unsplash.com/photo-1635070041078-e363dbe005cb?auto=format&fit=crop&w=600&q=80',
    subsystem: 'francophone',
    level: 'secondaire_general',
    gradeClass: 'Terminale C',
    officialExam: 'BACC'
  },
  {
    id: 'cours-citoyennete-bepc',
    title: 'Éducation à la Citoyenneté et Éthique',
    description: 'Programme national de l\'enseignement secondaire camerounais pour la classe de Troisième. Étude des institutions de l\'État, civisme, patriotisme, démocratie et organisation de l\'Union Africaine.',
    category: 'Civisme & Législations',
    teacherName: 'Mme. Solange Atangana (Collège Vogt, Yaoundé)',
    createdAt: '2026-05-16T14:20:00Z',
    image: 'https://images.unsplash.com/photo-1541829019-259276a7f013?auto=format&fit=crop&w=600&q=80',
    subsystem: 'francophone',
    level: 'secondaire_general',
    gradeClass: 'Troisième',
    officialExam: 'BEPC'
  },

  // --- SECONDARY TECHNICAL EDUCATION - Francophone (Terminale G / F) ---
  {
    id: 'cours-compta-ohada',
    title: 'Comptabilité Générale conforme au Système OHADA',
    description: 'Syllabus pratique pour l\'Enseignement Technique Commercial camerounais (Série G2/G3). Enregistrement comptable des flux, analyse du bilan, comptes de gestion et fiscalité de l\'entreprise.',
    category: 'Gestion & Finances',
    teacherName: 'M. Charles Kamga (Lycée Technique de Koumassi, Douala)',
    createdAt: '2026-05-18T10:15:00Z',
    image: 'https://images.unsplash.com/photo-1554224155-8d04cb21cd6c?auto=format&fit=crop&w=600&q=80',
    subsystem: 'francophone',
    level: 'secondaire_technique',
    gradeClass: 'Terminale G2 (Comptabilité)',
    officialExam: 'BACC'
  },

  // --- ANGLOPHONE SUBSYSTEM (Form 5 / Upper Sixth) ---
  {
    id: 'cours-cs-gce-alevel',
    title: 'Computer Science & Software Principles (GCE Prep)',
    description: 'Comprehensive preparation syllabus for candidates of the Cameroon GCE Advanced Level. Covers structural programming, Boolean algebra, computer architecture, and binary representations.',
    category: 'Computer Science',
    teacherName: 'Mr. Emmanuel Tabi (Government Bilingual High School, Bamenda)',
    createdAt: '2026-05-20T11:45:00Z',
    image: 'https://images.unsplash.com/photo-1488590528505-98d2b5aba04b?auto=format&fit=crop&w=600&q=80',
    subsystem: 'anglophone',
    level: 'secondaire_general',
    gradeClass: 'Upper Sixth Sciences',
    officialExam: 'GCE A-Level'
  }
];

export const INITIAL_LESSONS: Lesson[] = [
  // --- WEB DYNAMIQUE (L2) ---
  {
    id: 'lesson-ajax-1',
    courseId: 'cours-web-dynamique',
    title: 'Les Fondations d\'AJAX et du JavaScript Asynchrone',
    description: 'Comprendre l\'échange de données asynchrone sans rechargement de page en utilisant l\'API Fetch.',
    fileType: 'pdf',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    content: `### 1. Qu'est-ce que l'asynchronisme ?
En développement web traditionnel, chaque interaction de l'utilisateur avec le serveur (soumission de formulaire, clic) nécessite un rechargement complet de la page. 

L'**asynchronisme** permet d'exécuter des tâches en arrière-plan sans bloquer l'interface utilisateur.

### 2. Définition d'AJAX
**AJAX** (Asynchronous JavaScript And XML) désigne un ensemble de technologies permettant de mettre à jour des parties d'une page Web en échangeant des données avec un serveur Web. Aujourd'hui, on utilise préférentiellement le format **JSON** plutôt que le XML.

### 3. Fonctionnement Général d'un Appel AJAX
1. Un événement survient sur la page (clic sur un bouton, changement de champ).
2. L'écriture d'un script JavaScript crée et envoie une requête HTTP en tâche de fond.
3. Le serveur reçoit la requête asynchrone, traite la demande (ex: requête à la Base de Données) et renvoie un résultat au format JSON.
4. JavaScript réceptionne la réponse et met à jour dynamiquement le contenu du DOM (Document Object Model).

### 4. L'API FETCH en JavaScript Modern
L'API Fetch est le moyen natif moderne d'initier des échanges AJAX :

\`\`\`javascript
// Exemple de requête de sélection d'étudiants
fetch('/api/etudiants')
  .then(response => {
    if (!response.ok) {
      throw new Error("Erreur de réseau");
    }
    return response.json();
  })
  .then(data => {
    console.log("Liste reçue :", data);
    // Code de mise à jour du DOM ici
  })
  .catch(error => {
    console.error("Problème lors du fetch :", error);
  });
\`\`\`

### 5. Gestion des Réponses du Serveur PHP/FastAPI
Rappelez-vous que le serveur retournera généralement un code de statut HTTP convenable (ex: 200 OK ou 201 Created) accompagné d'une chaîne structurée au format JSON.`,
    order: 1
  },
  {
    id: 'lesson-ajax-2',
    courseId: 'cours-web-dynamique',
    title: 'Intégration d\'API et Traitement des Données JSON',
    description: 'Méthodes avancées de manipulation du JSON et gestion des requêtes POST de formulaires en AJAX.',
    fileType: 'video',
    fileUrl: 'https://www.youtube.com/embed/OEV8gMkGK90',
    content: `### Guide Pratique : Regardez la vidéo explicative puis lisez le résumé ci-dessous

Cette leçon en vidéo démontre comment intercepter la soumission d'un formulaire HTML avec JavaScript, empêcher le comportement par défaut de soumission de navigateur (grâce à \`event.preventDefault()\`), puis sérialiser et transmettre les données au format JSON.

### Points clés à retenir :
- **Prévenir le comportement par défaut** : \`event.preventDefault()\` empêche le navigateur d'envoyer la requête de manière synchronisée et de recharger la page entière.
- **Headers Requis** : Pour une requête POST, spécifiez toujours le header \`'Content-Type': 'application/json'\` afin que le serveur sache comment décrypter la charge utile SQL/NoSQL.
- **Conversion** : \`JSON.stringify(objetJavaScript)\` convertit vos structures de données en chaîne JSON compatible pour le réseau.
- **Traitement Dynamique** : Après validation, insérez dynamiquement l'élément de succès via un composant de dialogue ou une alerte discrète.`,
    order: 2
  },

  // --- BASES DE DONNÉES (L2) ---
  {
    id: 'lesson-sql-1',
    courseId: 'cours-bdd-sql',
    title: 'Le Concept de Clé Primaire et de Clé Étrangère',
    description: 'Comprendre l\'intégrité référentielle et les contraintes fondamentales des bases de données relationnelles.',
    fileType: 'pdf',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    content: `### Éléments Théoriques fondamentaux

Une base de données relationnelle s'appuie sur des relations (tables) interconnectées où la qualité des données dépend du respect scrupuleux des règles d'intégrité.

### 1. Clé Primaire (Primary Key - PK)
Une clé primaire est une colonne (ou un groupe de colonnes) qui identifie de manière unique chaque ligne d'une table.
* **Unicité :** Deux lignes ne peuvent pas avoir la même valeur de clé primaire.
* **Non Nul (NOT NULL) :** Une clé primaire ne peut jamais contenir de valeur \`NULL\`.
* **Pratique recommandée :** Utiliser des clés auto-incrémentées ou des UUIDs pour éviter les collisions de données réelles.

### 2. Clé Étrangère (Foreign Key - FK)
Une clé étrangère est une colonne qui référence une clé primaire dans une autre table (ou dans la même table, par exemple pour l'auto-références d'un manager).
* Elle permet d'établir un lien relationnel fort (ex: un cours appartient à une catégorie).
* Elle garantit l'**Intégrité Référentielle** : on ne peut pas insérer un enregistrement avec une clé étrangère pointant vers une clé primaire inexistante.

### 3. Schéma SQL de mise en œuvre :
\`\`\`sql
CREATE TABLE categories (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL
);

CREATE TABLE cours (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titre VARCHAR(150) NOT NULL,
    categorie_id INT,
    FOREIGN KEY (categorie_id) REFERENCES categories(id) ON DELETE CASCADE
);
\`\`\`
L'option \`ON DELETE CASCADE\` indique que si une catégorie est supprimée, tous les cours qui y sont connectés seront automatiquement nettoyés de la Base de Données, évitant ainsi des lignes orphelines.`,
    order: 1
  },
  {
    id: 'lesson-sql-2',
    courseId: 'cours-bdd-sql',
    title: 'Maîtriser les Jointures SQL complexes (INNER, LEFT, RIGHT)',
    description: 'Savoir combiner efficacement les enregistrements de plusieurs tables sur la base de critères logiques.',
    fileType: 'video',
    fileUrl: 'https://www.youtube.com/embed/27vU88vYvU4',
    content: `### Syntaxe et Cas d'Usage des Jointures

Parce que notre schéma relationnel est souvent éclaté en plusieurs tables pour éviter la redondance (première et deuxième formes normales), nous devons ré-assembler ces données au moment de l'affichage via des jointures SQL.

### 1. INNER JOIN (Jointure Interne)
Retourne les lignes lorsqu'il y a au moins une correspondance dans les deux tables concernées.

\`\`\`sql
SELECT cours.titre, categories.nom 
FROM cours
INNER JOIN categories ON cours.categorie_id = categories.id;
\`\`\`

### 2. LEFT JOIN (Jointure Gauche)
Retourne toutes les lignes de la table de gauche (première nommée), et les lignes correspondantes de la table de droite. S'il n'y a pas de correspondance, les colonnes retournées pour la table de droite contiendront la valeur \`NULL\`.

\`\`\`sql
-- Affiche tous les cours, y compris ceux qui n'ont pas de catégorie associée
SELECT cours.titre, categories.nom 
FROM cours
LEFT JOIN categories ON cours.categorie_id = categories.id;
\`\`\`

### 3. RIGHT JOIN (Jointure Droite)
Fait l'inverse du LEFT JOIN : retourne toutes les lignes de la table de droite, et les correspondances de gauche.`,
    order: 2
  },

  // --- ALGORITHMIQUE (L2) ---
  {
    id: 'lesson-algo-1',
    courseId: 'cours-algo-structures',
    title: 'Découverte de la Récursivité en Informatique',
    description: 'Écrire des fonctions élégantes en les faisant s\'auto-appeler avec une condition d\'arrêt robuste.',
    fileType: 'pdf',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    content: `### Concept clés de la récursion

Une méthode classique de résolution de problèmes en informatique consiste à diviser un problème complexe en sous-problèmes plus simples du même type.

### 1. Définition
Une fonction est dite **récursive** lorsqu'elle s'appelle elle-même directement ou indirectement au cours de l'exécution.

### 2. Les deux sections clés d'une fonction récursive
Pour fonctionner sans consommer infiniment la mémoire vive (et déclencher la fameuse erreur \`Stack Overflow\`), toute fonction récursive doit impérativement respecter deux règles :

* **Le cas de base (ou Cas d'Arrêt) :** La condition simple sous laquelle la boucle récursive s'interrompt pour commencer à propager ses valeurs de retour.
* **L'étape récursive :** L'appel de la fonction sur un paramètre réduit de taille, progressant logiquement vers le cas de base.

### 3. Exemple standard en JavaScript : La Factorielle ($n!$)
\`\`\`javascript
function factorielle(n) {
  // 1. Cas de base
  if (n <= 1) {
    return 1;
  }
  // 2. Étape récursive
  return n * factorielle(n - 1);
}
\`\`\`

*Si on appelle \`factorielle(3)\` :*
* Elle s'auto-évalue comme \`3 * factorielle(2)\`.
* \`factorielle(2)\` s'auto-évalue comme \`2 * factorielle(1)\`.
* \`factorielle(1)\` correspond au cas de base, elle retourne \`1\`.
* Les appels s'empilent et retournent successivement : \`2 * 1 = 2\`, puis \`3 * 2 = 6\`.`,
    order: 1
  },

  // --- MATHS TERMINALE C ---
  {
    id: 'lesson-maths-1',
    courseId: 'cours-maths-tlec',
    title: 'Tle C - Ch.1 : Écriture Algébrique et Forme Trigonométrique des Complexes',
    description: 'Savoir manipuler l\'ensemble C, calculer le module, l\'argument et passer d\'une forme à l\'autre.',
    fileType: 'pdf',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    content: `### Cours sur l\'Ensemble des Nombres Complexes (Terminale C / D / TI)
Au Cameroun, les nombres complexes constituent un pivot majeur de l\'épreuve de Mathématiques au Baccalauréat (Série C, D et TI - Coefficient 5 à 6).

### 1. Définition et écriture algébrique
L'ensemble des nombres complexes, noté C, contient l'ensemble R des nombres réels, et un élément imaginaire $i$ tel que : $i^2 = -1$.
Tout élément $z$ de C s'écrit de façon unique :
$$z = a + ib$$
avec $a$ (partie réelle, $Re(z)$) et $b$ (partie imaginaire, $Im(z)$) réels.

### 2. Conjugué d'un nombre complexe
Le conjugué de $z = a + ib$ est le complexe :
$$\\bar{z} = a - ib$$
Propriété essentielle :
$$z \\cdot \\bar{z} = a^2 + b^2$$

### 3. Forme Trigonométrique et Module
Le module de $z$, noté $|z|$, est le réel positif :
$$|z| = \\sqrt{z \\cdot \\bar{z}} = \\sqrt{a^2 + b^2}$$
Un argument de $z$ ($z \\neq 0$), noté $\\theta$, est défini par :
$$\\cos(\\theta) = \\frac{a}{|z|} \\quad \\text{et} \\quad \\sin(\\theta) = \\frac{b}{|z|}$$
Soit :
$$z = |z|(\\cos(\\theta) + i\\sin(\\theta))$$

### 4. Forme exponentielle (Formule d\'Euler)
$$z = |z|e^{i\\theta}$$

### Application Pratique (Type Épreuve Baccalauréat Camerounais) :
Résoudre dans C l'équation : $z^2 - 4z + 8 = 0$.
Calcul du discriminant : $\\Delta = (-4)^2 - 4(1)(8) = 16 - 32 = -16 = (4i)^2$.
Deux solutions conjuguées :
$$z_1 = \\frac{4 - 4i}{2} = 2 - 2i \\quad \\text{et} \\quad z_2 = 2 + 2i$$
Calculons le module de $z_2$ :
$$|z_2| = \\sqrt{2^2 + 2^2} = \\sqrt{8} = 2\\sqrt{2}$$`,
    order: 1
  },

  // --- ÉDUCATION À LA CITOYENNETÉ (Troisième - BEPC) ---
  {
    id: 'lesson-citoyen-1',
    courseId: 'cours-citoyennete-bepc',
    title: '3ème - Ch.1 : La Constitution du Cameroun et les Institutions de la République',
    description: 'Structure de l\'État camerounais, de la présidence aux pouvoirs législatif et judiciaire.',
    fileType: 'pdf',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    content: `### Éduc. Citoyenne : La Constitution camerounaise et les Institutions
Ce cours prépare les élèves de classe de Troisième à l'évaluation d'Éducation à la Citoyenneté de l'examen officiel du BEPC (Brevet d'Études du Premier Cycle).

### 1. La Constitution, Loi Fondamentale
La **Constitution** est la loi la plus haute d'un pays. Elle définit la forme de l'État, organise le fonctionnement des pouvoirs publics et proclame les droits et devoirs des citoyens.
* Au Cameroun, la constitution actuelle de référence date du **18 janvier 1996**, révisant celle du 2 juin 1972 qui avait consacré la République Unie.

### 2. La Forme de l'État : Une et Indivisible
Le Cameroun est une république **unitaire, décentralisée, laïque et démocratique**. Ses langues de travail officielles sont le **Français et l'Anglais**, ce qui en fait un patrimoine culturel bilingue unique.

### 3. Les Trois Pouvoirs Publics
* **Le Pouvoir Exécutif :** Détenu par le **Président de la République** (Chef de l'État) et le **Premier Ministre** (Chef du Gouvernement). Ils veillent à l'exécution des lois et dirigent l'administration nationale.
* **Le Pouvoir Législatif :** Représenté par le Parlement qui vote les lois et contrôle l'action du gouvernement. Le parlement camerounais est **bicaméral** :
  1. L'**Assemblée Nationale** (180 Députés élis pour 5 ans)
  2. Le **Sénat** (100 Sénateurs, dont 70 élis au suffrage indirect et 30 nommés par le Président)
* **Le Pouvoir Judiciaire :** Rendu au nom du peuple par les cours et tribunaux (Tribunaux de Première Instance, Cours d'Appel, Cour Suprême). La justice applique les sanctions légales et arbitre les litiges.`,
    order: 1
  },

  // --- COMPTABILITÉ OHADA (Terminale G2) ---
  {
    id: 'lesson-ohada-1',
    courseId: 'cours-compta-ohada',
    title: 'Tle G - Ch.1 : Fondements et Cadre Conceptuel du SYSCOHADA Révisé',
    description: 'Découvrir la structure et les principes directeurs de comptabilité générale unifiée en Afrique de l\'Ouest et Centrale.',
    fileType: 'pdf',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    content: `### Introduction au SYSCOHADA révisé (Séries G2 / G3 Technique)
Cameroun fait partie intégrante de l'espace **OHADA** (Organisation pour l'Harmonisation en Afrique du Droit des Affaires). Le système comptable en vigueur est le **SYSCOHADA Révisé** (applicable depuis le 1er janvier 2018).

### 1. Les Objectifs de la normalisation SYSCOHADA
* Présenter une information comptable fiable, transparente et homogène.
* Faciliter le contrôle fiscal, l'audit financier et la comparaison sectorielle.
* Offrir un référentiel moderne compatible avec les normes internationales IFRS.

### 2. Les Principes Comptables Fondamentaux
SYSCOHADA répertorie 9 postulats et conventions indispensables :
1. **La prudence :** Ne pas reporter de bénéfice probable, mais enregistrer immédiatement toute perte probable (provisions).
2. **La continuité de l'exploitation :** Présumer que l'entreprise poursuivra son activité commerciale sur l'exercice suivant.
3. **Le coût historique :** Les biens achetés restent inscrits à leur valeur d'achat ou coût réel d'acquisition d'origine, sans réévaluation automatique.
4. **La spécialisation des exercices (ou indépendance) :** Les charges et produits doivent être rattachés uniquement à l'exercice au cours duquel ils sont consommés ou facturés.
5. **La non-compensation :** Aucun regroupement ou compensation de créances et dettes n'est toléré dans les postes du bilan comptable.

### 3. Structure des Classes de Comptes (Plan SYSCOHADA)
* **Classe 1 :** Comptes de ressources durables (Capitaux propres et Emprunts)
* **Classe 2 :** Comptes d'actif immobilisé (Immobilisations corporelles, incorporelles)
* **Classe 3 :** Comptes de stocks (Matières premières, marchandises)
* **Classe 4 :** Comptes de tiers (Clients, Fournisseurs, État, Personnel)
* **Classe 5 :** Comptes de trésorerie (Banque, Caisse, Chèques postaux)
* **Classe 6 :** Comptes de charges (Achats de marchandises, salaires, loyer)
* **Classe 7 :** Comptes de produits (Ventes de marchandises, prestations)
* **Classe 8 :** Comptes des autres charges et produits hors activités ordinaires (HAO)
* **Classe 9 :** Comptes de la comptabilité analytique de gestion (facultatifs)`,
    order: 1
  },

  // --- COMPUTER SCIENCE GCE A-LEVEL (Anglophone) ---
  {
    id: 'lesson-gce-cs-1',
    courseId: 'cours-cs-gce-alevel',
    title: 'Upper Sixth - Lesson 1: Structural Representation of Data and Binary Logic',
    description: 'Master binary representations, sign-and-magnitude, two\'s complement, and Boolean expressions.',
    fileType: 'pdf',
    fileUrl: 'https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf',
    content: `### Masterclass: Computer Science GCE Advanced Level Preparation
For GCE Advanced Level candidates, Computer Science (Paper 1 & Paper 2) holds a major weight. This lecture details raw data encoding and binary arithmetic.

### 1. Number Systems & Bases
Computers operate strictly in **binary (base 2)** due to electronic transistors having two states (ON/OFF).
We represent values using:
* Binary (Base 2): digits 0, 1
* Octal (Base 8): digits 0 to 7
* Decimal (Base 10): digits 0 to 9
* Hexadecimal (Base 16): digits 0 to 9 and letters A to F (A=10, F=15)

### 2. Fixed-Point Integer Representation
* **Unsigned Integers:** Represented directly. For $N$ bits, values range from $0$ to $2^N - 1$.
* **Signed Integers:**
  1. *Sign & Magnitude:* The leftmost bit (MSB) acts as the sign (0 for positive, 1 for negative). The remaining $N-1$ bits denote the value. (Note: Leads to two representations of zero: +0 and -0).
  2. *Two\'s Complement ($2\'s$ C):* The absolute best standard. To find the positive-to-negative representation:
     * Step 1: Write the binary of the absolute positive value.
     * Step 2: One\'s Complement (invert all bits: $1 \\rightarrow 0$, $0 \\rightarrow 1$).
     * Step 3: Add 1 to the result.
     * This avoids double representations of zero and simplifies arithmetic logic circuits.

### 3. Boolean Algebra Laws
To simplify circuit gate designs:
* **De Morgan\'s Theorems:**
  $$\\overline{A \\cdot B} = \\overline{A} + \\overline{B}$$
  $$\\overline{A + B} = \\overline{A} \\cdot \\overline{B}$$
* **Identity Law:** $A + 0 = A$, $A \\cdot 1 = A$
* **Idempotent Law:** $A + A = A$, $A \\cdot A = A$
* **Distributive Law:** $A \\cdot (B + C) = A \\cdot B + A \\cdot C$`,
    order: 1
  }
];

export const INITIAL_EVALUATIONS: Evaluation[] = [
  // --- WEB DYNAMIQUE ---
  {
    id: 'eval-ajax-1',
    lessonId: 'lesson-ajax-1',
    title: 'Évaluation : Les Fondations d\'AJAX',
    questions: [
      {
        id: 'q-ajax-1-1',
        questionText: 'Que signifie l\'acronyme AJAX ?',
        options: [
          'Automatic JavaScript and XML',
          'Asynchronous JavaScript And XML',
          'Alternative JSON And XHTML',
          'Applied JavaScript Abstract XML'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-ajax-1-2',
        questionText: 'Quel avantage majeur apporte l\'introduction de requêtes asynchrones ?',
        options: [
          'Améliorer la sécurité de la Base de Données',
          'Mettre à jour des morceaux de page sans recharger tout l\'écran',
          'Compiler le code JavaScript côté serveur',
          'Écarter l\'utilisation d\'un serveur web externe'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-ajax-1-3',
        questionText: 'Par quoi remplace-t-on le format XML dans la majorité des architectures AJAX contemporaines ?',
        options: [
          'Par du HTML compressé',
          'Par le format CSV',
          'Par des chaînes binaire bin',
          'Par le format JSON'
        ],
        correctAnswerIndex: 3
      }
    ]
  },
  {
    id: 'eval-ajax-2',
    lessonId: 'lesson-ajax-2',
    title: 'Évaluation : Intégration JSON et POST',
    questions: [
      {
        id: 'q-ajax-2-1',
        questionText: 'Quelle méthode de l\'objet global JSON permet de transformer un dictionnaire en chaîne transmissible ?',
        options: [
          'JSON.parse()',
          'JSON.toString()',
          'JSON.stringify()',
          'JSON.convert()'
        ],
        correctAnswerIndex: 2
      },
      {
        id: 'q-ajax-2-2',
        questionText: 'Comment empêcher qu\'un formulaire ne force le rechargement de la page ?',
        options: [
          'En supprimant la balise <form>',
          'En appelant event.preventDefault() lors de l\'interception',
          'En modifiant l\'attribut action="return false"',
          'En désactivant le bouton submit'
        ],
        correctAnswerIndex: 1
      }
    ]
  },

  // --- BASES DE DONNÉES ---
  {
    id: 'eval-sql-1',
    lessonId: 'lesson-sql-1',
    title: 'Évaluation : Clés Primaires et Étrangères',
    questions: [
      {
        id: 'q-sql-1-1',
        questionText: 'Une clé primaire peut-elle accepter une valeur NULL ?',
        options: [
          'Oui, s\'il n\'y a qu\'une seule valeur NULL dans la table',
          'Non, elle doit obligatoirement avoir une valeur non-nulle et unique',
          'Oui, uniquement pour le premier enregistrement',
          'Seulement s\'il s\'agit d\'une table temporaire'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-sql-1-2',
        questionText: 'Que garantit une contrainte de clé étrangère (Foreign Key) ?',
        options: [
          'Que la valeur référencée existe bel et bien dans la table d\'origine',
          'Que la table possédera des temps de réponse d\'écriture optimaux',
          'Que tout utilisateur externe pourra se connecter en lecture seule',
          'L\'exécution d\'un cryptage automatique des données confidentielles'
        ],
        correctAnswerIndex: 0
      }
    ]
  },
  {
    id: 'eval-sql-2',
    lessonId: 'lesson-sql-2',
    title: 'Évaluation : Maîtrise des Jointures SQL',
    questions: [
      {
        id: 'q-sql-2-1',
        questionText: 'Quelle jointure renvoie uniquement les correspondances strictes des deux tables ?',
        options: [
          'LEFT OUTER JOIN',
          'FULL JOIN',
          'INNER JOIN',
          'RIGHT OUTER JOIN'
        ],
        correctAnswerIndex: 2
      },
      {
        id: 'q-sql-2-2',
        questionText: 'Que vaut la valeur d\'une colonne si un LEFT JOIN ne trouve pas de correspondance à droite ?',
        options: [
          '0',
          'Une chaîne de caractères vide ""',
          'La mention "EMPTY"',
          'NULL'
        ],
        correctAnswerIndex: 3
      }
    ]
  },

  // --- ALGORITHMIQUE ---
  {
    id: 'eval-algo-1',
    lessonId: 'lesson-algo-1',
    title: 'Évaluation : Introduction à la Récursivité',
    questions: [
      {
        id: 'q-algo-1-1',
        questionText: 'Quel est l\'ingrédient absolument crucial d\'une récursion pour éviter une boucle infinie ?',
        options: [
          'Une fonction asynchrone auxiliaire',
          'Un cas de base d\'arrêt avec vérification de sortie',
          'Un tableau de tampon global',
          'Une variable let réaffectée périodiquement'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-algo-1-2',
        questionText: 'Que produit l\'erreur de dépassement de pile ou "Stack Overflow" ?',
        options: [
          'Un stockage insuffisant sur le disque dur',
          'Une trop grande accumulation d\'appels récursifs jamais terminés',
          'Une erreur de syntaxe rencontrée par le compilateur',
          'L\'exposition d\'informations critiques sur le serveur'
        ],
        correctAnswerIndex: 1
      }
    ]
  },

  // --- MATHS TERMINALE C ---
  {
    id: 'eval-maths-1',
    lessonId: 'lesson-maths-1',
    title: 'Évaluation : Algèbre des Nombres Complexes (Tle C)',
    questions: [
      {
        id: 'q-maths-1-1',
        questionText: 'Dans les réels, x² = -4 n\'a pas de solution. Dans C, quelles sont les solutions de z² = -4 ?',
        options: [
          'z = -2 et z = +2',
          'z = -2i et z = +2i',
          'z = -4i',
          'z = 2 - i'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-maths-1-2',
        questionText: 'Quel est le module réel du nombre complexe z = 2 - 2i ?',
        options: [
          '|z| = 4',
          '|z| = 2',
          '|z| = sqrt(8) soit 2*sqrt(2)',
          '|z| = 8'
        ],
        correctAnswerIndex: 2
      },
      {
        id: 'q-maths-1-3',
        questionText: 'Si z = i, quelle est l\'écriture trigonométrique de z ?',
        options: [
          'z = 1*(cos(0) + i*sin(0))',
          'z = 1*(cos(pi/2) + i*sin(pi/2))',
          'z = -1*(cos(pi) + i*sin(pi))',
          'z = cos(pi) + i*sin(pi)'
        ],
        correctAnswerIndex: 1
      }
    ]
  },

  // --- ÉDUCATION À LA CITOYENNETÉ PREP BEPC ---
  {
    id: 'eval-citoyen-1',
    lessonId: 'lesson-citoyen-1',
    title: 'Évaluation : Institutions & Constitution Camerounaise',
    questions: [
      {
        id: 'q-citoyen-1-1',
        questionText: 'En quelle année a été révisée l\'actuelle constitution républicaine du Cameroun ?',
        options: [
          'Le 20 mai 1972',
          'Le 18 janvier 1996',
          'Le 24 mars 1985',
          'Le 1er octobre 1961'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-citoyen-1-2',
        questionText: 'De quelles institutions est constitué le Parlement Bicaméral au Cameroun ?',
        options: [
          'La Présidence et la Primature',
          'Le Conseil Économique et Social et la Cour Centrale',
          'L\'Assemblée Nationale et le Sénat',
          'Les Magistrats municipaux et les Chefs traditionnels'
        ],
        correctAnswerIndex: 2
      },
      {
        id: 'q-citoyen-1-3',
        questionText: 'Le bilinguisme est-il un facteur constitutionnel inscrit dans la loi fondamentale du Cameroun ?',
        options: [
          'Oui, le Français et l\'Anglais sont les deux langues de travail co-officielles à égalité',
          'Non, c\'est un décret municipal simple',
          'Uniquement dans les provinces de l\'Ouest',
          'Seulement au niveau de l\'enseignement supérieur'
        ],
        correctAnswerIndex: 0
      }
    ]
  },

  // --- COMPTABILITÉ OHADA PREP BACC G ---
  {
    id: 'eval-ohada-1',
    lessonId: 'lesson-ohada-1',
    title: 'Évaluation : Postulats et Principes SYSCOHADA',
    questions: [
      {
        id: 'q-ohada-1-1',
        questionText: 'Quel principe stipule qu\'on ne peut pas anticiper de gain probable, mais qu\'on doit enregistrer toute perte probable ?',
        options: [
          'Principe de continuité de l\'exploitation',
          'Principe du coût historique',
          'Principe de prudence',
          'Principe de non-compensation'
        ],
        correctAnswerIndex: 2
      },
      {
        id: 'q-ohada-1-2',
        questionText: 'Quel compte correspond à l\'Actif Immobilisé (investissements durables) en classe de compte SYSCOHADA ?',
        options: [
          'Classe 1',
          'Classe 2',
          'Classe 3',
          'Classe 6'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-ohada-1-3',
        questionText: 'À quelle date est officiellement entré en vigueur le SYSCOHADA révisé pour les comptes individuels ?',
        options: [
          '1er Janvier 2000',
          '1er Janvier 2018',
          '1er Juin 2021',
          '15 Octobre 1996'
        ],
        correctAnswerIndex: 1
      }
    ]
  },

  // --- COMPUTER SCIENCE GCE A-LEVEL ---
  {
    id: 'eval-gce-cs-1',
    lessonId: 'lesson-gce-cs-1',
    title: 'Learning Check: Data Representations & Boolean Laws',
    questions: [
      {
        id: 'q-gce-1-1',
        questionText: 'Why is Two\'s Complement heavily preferred over Sign & Magnitude representation in computer architecture?',
        options: [
          'It uses fewer bits in memory',
          'It has a single unique representation for zero and simplifies arithmetic logic Unit (ALU) design',
          'It only represents positive integers',
          'It doesn\'t require binary operations at all'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-gce-1-2',
        questionText: 'According to De Morgan\'s Law, what is the simplified output of NOT (A AND B)?',
        options: [
          '(NOT A) AND (NOT B)',
          '(NOT A) OR (NOT B)',
          'A OR B',
          'NOT A'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'q-gce-1-3',
        questionText: 'Express the decimal number 10 in hexadecimal (Base 16).',
        options: [
          'F',
          'A',
          'B',
          '1010'
        ],
         correctAnswerIndex: 1
      }
    ]
  }
];

export const INITIAL_MODULES: CourseModule[] = [
  // --- MODULE L2 INFORMATIQUE ---
  {
    id: 'mod-genie-logiciel',
    title: 'Module 1 : Spécialité Ingénierie du Web Responsif et Dynamique (L2)',
    description: 'Ce module universitaire valide l\'assimilation de l\'interactivité asynchrone AJAX et client-serveur réactive.',
    courseIds: ['cours-web-dynamique'],
    requiredAverageScore: 70
  },
  {
    id: 'mod-infra-donnees-algo',
    title: 'Module 2 : Systèmes de Données et Algorithmes (L2)',
    description: 'Ce module universitaire valide l\'acquisition de compétences en modélisation SQL d\'entreprise et en conception récursive d\'algorithmes.',
    courseIds: ['cours-bdd-sql', 'cours-algo-structures'],
    requiredAverageScore: 65
  },

  // --- MODULE PREPARATION BACCALAUREAT CAMEROUNAIS ---
  {
    id: 'mod-bac-c-prep',
    title: 'Module de Préparation : Baccalauréat Scientifique de Série C/D',
    description: 'Ce module de révision regroupe le cours théorique de Mathématiques de spécialité C/D et les exercices types d\'évaluation nationaux.',
    courseIds: ['cours-maths-tlec'],
    requiredAverageScore: 60
  },

  // --- MODULE PREPARATION GCE A-LEVEL (ANGLOPHONE) ---
  {
    id: 'mod-gce-al-cs',
    title: 'Cameroon GCE A-Level: Computing & Logic validation Module',
    description: 'Designed by Cameroon GCE board experts to check data structures, logic gates, and digital architectures in Upper Sixth.',
    courseIds: ['cours-cs-gce-alevel'],
    requiredAverageScore: 65
  },

  // --- MODULE PREPARATION BEPC CAMEROUN ---
  {
    id: 'mod-bepc-troisieme-prep',
    title: 'Brevet d\'Études de Premier Cycle (BEPC) - Citoyenneté',
    description: 'Regroupe le syllabus national obligatoire d\'éducation à la citoyenneté pour l\'obtention du Brevet Camerounais (classe de 3ème).',
    courseIds: ['cours-citoyennete-bepc'],
    requiredAverageScore: 55
  },

  // --- MODULE ENSEIGNEMENT TECHNIQUE BACC G ---
  {
    id: 'mod-bac-g-ohada',
    title: 'Baccalauréat Technique Série G2 : Gestion & SYSCOHADA',
    description: 'Vérifie l\'acquisition des écritures comptables consolidées du Plan Comptable SYSCOHADA pour élèves de Terminales Techniques.',
    courseIds: ['cours-compta-ohada'],
    requiredAverageScore: 60
  }
];
