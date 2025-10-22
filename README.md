# 🐍 Jeu Snake

Un jeu Snake classique créé avec HTML, CSS et JavaScript, utilisant une matrice pour représenter l'état du jeu.

## 🎮 Fonctionnalités

- **Matrice de jeu** : Le jeu utilise une matrice 7x7 où :
  - `0` = Case vide
  - `1` = Serpent
  - `2` = Pomme
- **Interface moderne** : Design responsive avec animations
- **Système de score** : Score actuel et meilleur score sauvegardé
- **Contrôles multiples** : Flèches directionnelles ou WASD
- **Pause** : Possibilité de mettre le jeu en pause avec la barre d'espace
- **Affichage en temps réel** : La matrice du jeu est affichée et mise à jour en temps réel

## 🚀 Comment jouer

1. Ouvrez le fichier `index.html` dans votre navigateur
2. Utilisez les flèches directionnelles ou WASD pour diriger le serpent
3. Mangez les pommes rouges pour grandir et marquer des points
4. Évitez les murs et votre propre corps
5. Appuyez sur Espace pour mettre en pause

## 📁 Structure des fichiers

```
Snake/
├── index.html      # Page principale du jeu
├── style.css       # Styles et design
├── script.js       # Logique du jeu
└── README.md       # Documentation
```

## 🎯 Contrôles

- **↑ ou W** : Monter
- **↓ ou S** : Descendre
- **← ou A** : Aller à gauche
- **→ ou D** : Aller à droite
- **Espace** : Pause/Reprendre

## 🔧 Fonctionnalités techniques

- **Matrice dynamique** : La matrice est mise à jour à chaque mouvement
- **Collision detection** : Détection des collisions avec les murs et le corps
- **Génération aléatoire** : Les pommes apparaissent à des positions aléatoires
- **Vitesse progressive** : Le jeu s'accélère à mesure que le score augmente
- **Persistance** : Le meilleur score est sauvegardé dans le localStorage

## 🎨 Design

- Interface moderne avec dégradés et ombres
- Design responsive pour mobile et desktop
- Animations fluides
- Code couleur intuitif pour la matrice

## 🐛 Démarrage rapide

1. Clonez ou téléchargez les fichiers
2. Ouvrez `index.html` dans votre navigateur
3. Commencez à jouer !

Amusez-vous bien ! 🎮 # -Best-Snake-IA-
