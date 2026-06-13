# Design Mobile - Palm Disease Detector

## Vue d'ensemble
Application mobile pour détecter les maladies des palmiers en analysant des zones spécifiques d'une image. L'utilisateur peut charger une image, capturer une photo avec la caméra, dessiner des boîtes autour des zones suspectes, et recevoir un diagnostic automatique.

## Principes de Design
- **Orientation** : Portrait (9:16)
- **Interaction** : Tactile optimisée pour une main
- **Philosophie** : Suivre les guidelines iOS (HIG) pour une expérience native
- **Accessibilité** : Boutons larges, texte lisible, feedback haptique

---

## Écrans et Fonctionnalités

### 1. **Écran d'accueil (Home Screen)**
**Objectif** : Présenter l'app et permettre le choix de la source d'image

**Contenu principal** :
- Logo/titre "Palm Disease Detector"
- Trois boutons d'action principaux :
  - 📸 **Prendre une photo** (caméra)
  - 📁 **Ouvrir une image** (galerie)
  - 📤 **Charger un fichier** (upload)
- Brève description du processus (3 étapes)
- Historique des analyses récentes (optionnel)

**Fonctionnalités** :
- Lancer la caméra
- Accéder à la galerie
- Ouvrir le sélecteur de fichiers
- Navigation vers l'écran d'analyse

---

### 2. **Écran d'analyse (Analysis Screen)**
**Objectif** : Permettre à l'utilisateur de dessiner des boîtes sur l'image et lancer l'analyse

**Contenu principal** :
- **Affichage de l'image** (pleine largeur, hauteur adaptée)
- **Boîtes dessinées** (rectangles bleus semi-transparents avec numérotation)
- **Barre d'outils** :
  - Bouton "Effacer tout" (trash icon)
  - Compteur de zones sélectionnées
  - Bouton "Retour" (back)
- **Bouton d'action** : "Analyser les zones" (prominent, bottom-fixed)
- **Liste des zones** (scrollable si plusieurs zones)

**Fonctionnalités** :
- Dessiner des boîtes en glissant le doigt (touch events)
- Supprimer une boîte individuellement
- Effacer toutes les boîtes
- Afficher les dimensions de chaque zone
- Valider et envoyer l'analyse

**Interactions tactiles** :
- `onTouchStart` : Début du dessin
- `onTouchMove` : Mise à jour en temps réel
- `onTouchEnd` : Finalisation de la boîte
- Tap sur une boîte : Option de suppression

---

### 3. **Écran de résultats (Results Screen)**
**Objectif** : Afficher le diagnostic et les prédictions

**Contenu principal** :
- **Image annotée** (avec les boîtes et prédictions)
- **Résultats par zone** :
  - Zone 1: Maladie X (Confiance: 92%)
  - Zone 2: Maladie Y (Confiance: 87%)
- **Diagnostic global** (résumé)
- **Boutons d'action** :
  - 📥 Télécharger les résultats (JSON)
  - 🔄 Analyser une autre image
  - ❌ Retour à l'accueil

**Fonctionnalités** :
- Afficher les prédictions avec barres de confiance
- Télécharger les résultats
- Partager les résultats
- Retour à l'accueil

---

### 4. **Écran de caméra (Camera Screen)**
**Objectif** : Capturer une photo avec la caméra de l'appareil

**Contenu principal** :
- **Aperçu caméra** (plein écran)
- **Bouton de capture** (grand cercle blanc au centre-bas)
- **Bouton retour** (top-left)
- **Bouton basculer caméra** (front/back, top-right)
- **Galerie rapide** (thumbnail de la dernière photo, bottom-left)

**Fonctionnalités** :
- Capturer une photo
- Basculer entre caméra avant/arrière
- Accéder à la galerie
- Retour sans capturer

---

## Flux utilisateur principal

```
Accueil
  ├─ Prendre une photo → Écran caméra → Capturer → Écran d'analyse
  ├─ Ouvrir une image → Galerie → Sélectionner → Écran d'analyse
  └─ Charger un fichier → Sélecteur → Écran d'analyse

Écran d'analyse
  ├─ Dessiner des boîtes
  ├─ Valider → Envoi API
  └─ Résultats → Écran de résultats

Écran de résultats
  ├─ Télécharger
  ├─ Partager
  └─ Nouvelle analyse → Accueil
```

---

## Choix de couleurs

| Élément | Couleur | Utilisation |
|---------|---------|------------|
| Primaire | `#0a7ea4` (Bleu) | Boutons principaux, boîtes dessinées |
| Arrière-plan | `#ffffff` (Blanc) | Fond des écrans |
| Surface | `#f5f5f5` (Gris clair) | Cartes, listes |
| Texte principal | `#11181c` (Noir) | Titres, contenu |
| Texte secondaire | `#687076` (Gris) | Sous-titres, descriptions |
| Succès | `#22c55e` (Vert) | Résultats positifs |
| Avertissement | `#f59e0b` (Orange) | Alertes |
| Erreur | `#ef4444` (Rouge) | Erreurs, zones dangereuses |

---

## Composants clés

### PatchDrawingCanvas
- Affiche l'image
- Gère les gestes tactiles pour dessiner
- Normalise les coordonnées
- Affiche les boîtes existantes et en cours

### ImageSelector
- Boutons pour caméra/galerie/fichier
- Gère les permissions

### ResultsDisplay
- Affiche les prédictions
- Barres de confiance
- Boutons d'action

### CameraScreen
- Aperçu caméra
- Capture et gestion des photos

---

## Considérations techniques

1. **Gestion des images** :
   - Utiliser `expo-image-picker` pour la galerie
   - Utiliser `expo-camera` pour la caméra
   - Compresser les images avant upload (max 10MB)

2. **Dessin des boîtes** :
   - Utiliser `react-native-gesture-handler` pour les gestes
   - Normaliser les coordonnées (image affichée → image originale)
   - Afficher en temps réel pendant le dessin

3. **API** :
   - Endpoint : `POST /predict-patches`
   - Payload : FormData avec image + patches JSON
   - Timeout : 60 secondes

4. **État local** :
   - Utiliser `useState` pour l'image sélectionnée
   - Utiliser `useState` pour les patches
   - Utiliser `useState` pour les résultats

5. **Permissions** :
   - Caméra : `expo-camera`
   - Galerie : `expo-image-picker`
   - Stockage : géré par Expo

---

## Prochaines étapes
1. Créer les composants React Native
2. Implémenter la logique de dessin tactile
3. Intégrer l'API
4. Tester sur Expo Go
5. Générer l'APK/IPA
