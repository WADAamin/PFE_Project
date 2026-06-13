/**
 * Représente une zone (patch) dessinée sur l'image
 */
export interface Patch {
  id: string;
  x: number; // Position X en pixels (coordonnées originales)
  y: number; // Position Y en pixels (coordonnées originales)
  width: number; // Largeur en pixels
  height: number; // Hauteur en pixels
}

/**
 * Résultat de prédiction pour une zone
 */
export interface PredictionForPatch {
  patch: any;
  patch_id: string;
  disease: string;
  confidence: number; // 0-1
  description?: string;
}

/**
 * Résultat global de l'analyse
 */
export interface PredictionResult {
  success: boolean;
  predictions: PredictionForPatch[];
  annotated_image?: string; // Base64 de l'image annotée
  error?: {
    message: string;
    code?: string;
  };
}

/**
 * État de l'image sélectionnée
 */
export interface SelectedImage {
  uri: string;
  width: number;
  height: number;
  type?: string;
}
