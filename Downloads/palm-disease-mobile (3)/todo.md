# Palm Disease Detector Mobile - TODO

## Fonctionnalités principales

### Écran d'accueil
- [x] Afficher le logo et titre de l'app
- [x] Implémenter bouton "Prendre une photo" (caméra)
- [x] Implémenter bouton "Ouvrir une image" (galerie)
- [x] Implémenter bouton "Charger un fichier" (upload)
- [x] Afficher les 3 étapes du processus
- [x] Gestion des permissions (caméra, galerie)

### Écran caméra
- [ ] Intégrer expo-camera
- [ ] Afficher l'aperçu caméra
- [ ] Implémenter bouton de capture
- [ ] Implémenter basculement caméra avant/arrière
- [ ] Afficher la galerie rapide (dernière photo)
- [ ] Gérer les erreurs de caméra

### Écran d'analyse (Drawing Canvas)
- [x] Afficher l'image sélectionnée
- [x] Implémenter les gestes tactiles pour dessiner des boîtes
- [x] Normaliser les coordonnées (affichée → originale)
- [x] Afficher les boîtes en temps réel
- [x] Afficher les boîtes finalisées avec numérotation
- [x] Implémenter suppression de boîte individuelle
- [x] Implémenter "Effacer tout"
- [x] Afficher le compteur de zones
- [x] Afficher la liste des zones avec dimensions
- [x] Implémenter bouton "Analyser"
- [x] Implémenter bouton "Retour"

### Écran de résultats
- [x] Afficher l'image avec boîtes
- [x] Afficher les prédictions par zone
- [x] Afficher les barres de confiance
- [x] Implémenter téléchargement des résultats (JSON)
- [x] Implémenter partage des résultats
- [x] Implémenter bouton "Nouvelle analyse"
- [x] Implémenter bouton "Retour à l'accueil"

### Intégration API
- [x] Configurer l'endpoint API (`/predict-patches`)
- [x] Implémenter l'envoi d'image + patches
- [x] Gérer le timeout (60 secondes)
- [x] Afficher l'indicateur de chargement
- [x] Gérer les erreurs API
- [ ] Compresser les images avant upload

### Branding et configuration
- [x] Générer le logo de l'app
- [x] Mettre à jour app.config.ts avec le nom et logo
- [x] Configurer les icônes Android/iOS
- [x] Configurer le splash screen

### Navigation
- [ ] Implémenter la structure de navigation (Expo Router)
- [ ] Configurer les routes entre écrans
- [ ] Implémenter les transitions

### Styles et UI
- [ ] Appliquer le thème de couleurs
- [ ] Implémenter les composants réutilisables
- [ ] Ajouter le feedback haptique
- [ ] Tester le responsive design (portrait)

### Tests et déploiement
- [ ] Tester sur Expo Go (iOS/Android)
- [ ] Tester les gestes tactiles
- [ ] Tester l'upload d'images
- [ ] Tester la caméra
- [ ] Tester l'API
- [ ] Générer l'APK
- [ ] Générer l'IPA

## Bugs et problèmes
(À remplir lors du développement)

## Notes
- API base URL : `http://127.0.0.1:8001`
- Timeout API : 360000ms (60 secondes)
- Taille max image : 10MB
- Taille min boîte : 10×10px


## Bugs à corriger

- [x] Navigation vers l'écran de résultats ne se déclenche pas après réception de l'API
- [x] Format de réponse invalide du serveur - adaptation au format du backend
