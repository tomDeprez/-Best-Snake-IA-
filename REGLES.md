# 📋 Règles du Jeu Snake

## 🎯 Objectif du jeu

Le but du jeu Snake est de faire grandir votre serpent en mangeant des pommes tout en évitant les collisions avec les murs ou votre propre corps.

## 🎮 Comment jouer

### Démarrage
- Ouvrez le fichier `index.html` dans votre navigateur
- Le jeu commence quand vous appuyez sur une touche de direction
- Le serpent commence avec une longueur de 1 case au centre du terrain

### Contrôles
- **Flèches directionnelles** ou **WASD** pour diriger le serpent
- **Barre d'espace** pour mettre le jeu en pause/reprendre
- **Toute autre touche** pour recommencer après un Game Over

## 📊 Système de points

- **+10 points** pour chaque pomme mangée
- Le score est affiché en temps réel
- Le meilleur score est sauvegardé automatiquement
- Pas de points négatifs

## 🍎 Les pommes

- Apparaissent à des positions aléatoires sur le terrain
- Une seule pomme à la fois
- Ne peuvent pas apparaître sur le serpent
- Disparaissent quand mangées par le serpent
- Une nouvelle pomme apparaît immédiatement

## 🐍 Le serpent

### Croissance
- Le serpent grandit d'une case à chaque pomme mangée
- La queue suit toujours la tête
- La longueur augmente indéfiniment

### Mouvement
- Le serpent se déplace case par case
- Ne peut pas s'arrêter (mouvement continu)
- Ne peut pas reculer directement (pas de demi-tour instantané)
- Vitesse augmente progressivement avec le score

## ⚠️ Conditions de Game Over

Le jeu se termine si le serpent :

1. **Touche un mur** (bordure du terrain)
2. **Se mord la queue** (tête touche le corps)
3. **Touche son propre corps** à n'importe quel endroit

## 🏆 Conditions de victoire

- **Pas de fin définie** : Le jeu continue jusqu'au Game Over
- **Objectif** : Obtenir le score le plus élevé possible
- **Défi** : Survivre le plus longtemps possible

## 🎛️ Fonctionnalités spéciales

### Pause
- Appuyez sur **Espace** pour mettre en pause
- Le jeu se fige complètement
- Appuyez à nouveau sur **Espace** pour reprendre
- Disponible uniquement pendant le jeu

### Matrice en temps réel
- Affichage de la matrice 7x7 du jeu
- **0** = Case vide (gris)
- **1** = Serpent (vert)
- **2** = Pomme (rouge)
- Mise à jour automatique à chaque mouvement

### Vitesse progressive
- Vitesse de base : 150ms entre chaque mouvement
- Accélération : -2ms par pomme mangée
- Vitesse minimum : 50ms
- Plus le score est élevé, plus le jeu est rapide

## 🎨 Interface utilisateur

### Affichage du score
- **Score actuel** : Points de la partie en cours
- **Meilleur score** : Record personnel sauvegardé
- Animation lors de l'augmentation du score

### Statut du jeu
- **"Appuyez sur une touche pour commencer"** : État initial
- **"Jeu en cours..."** : Partie active
- **"Jeu en pause"** : Partie en pause
- **"Game Over!"** : Fin de partie

### Légende de la matrice
- Code couleur pour comprendre la matrice
- Explication des valeurs (0, 1, 2)
- Affichage en temps réel de l'état du jeu

## 🔧 Paramètres techniques

### Terrain de jeu
- **Taille** : 7x7 cases (400x400 pixels)
- **Grille** : Lignes de séparation visibles
- **Bordures** : Murs infranchissables

### Responsive design
- Interface adaptée aux écrans mobiles
- Contrôles tactiles compatibles
- Affichage optimisé pour différentes tailles d'écran

## 💾 Sauvegarde

- **Meilleur score** : Sauvegardé automatiquement
- **Persistance** : Conservé entre les sessions
- **LocalStorage** : Données stockées dans le navigateur

## 🎯 Conseils de jeu

1. **Planifiez vos mouvements** : Anticipez l'espace nécessaire
2. **Utilisez tout l'espace** : Évitez de vous coincer dans un coin
3. **Surveillez votre queue** : Plus le serpent est long, plus c'est difficile
4. **Gérez la vitesse** : Le jeu s'accélère avec le score
5. **Utilisez la pause** : Prenez le temps de réfléchir si nécessaire

## 🏅 Niveaux de difficulté

- **Débutant** : Score 0-50 (vitesse lente)
- **Intermédiaire** : Score 50-200 (vitesse moyenne)
- **Avancé** : Score 200+ (vitesse rapide)
- **Expert** : Score 500+ (vitesse très rapide)

---

**Bonne chance et amusez-vous bien !** 🐍🍎 