import axios, { AxiosInstance } from 'axios';
import { Patch, PredictionResult } from '@/types';

// Configuration de l'API
const API_BASE_URL = 'http://10.102.176.166:8001';

const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 360000, // 60 secondes pour les prédictions
});

// Intercepteur pour les erreurs
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);

    if (error.code === 'ECONNABORTED') {
      throw new Error('La requête a pris trop de temps. Veuillez réessayer.');
    }

    if (error.response) {
      const message =
        error.response.data?.detail ||
        error.response.data?.message ||
        `Erreur ${error.response.status}: ${error.response.statusText}`;
      throw new Error(message);
    } else if (error.request) {
      throw new Error('Impossible de contacter le serveur. Vérifiez votre connexion.');
    } else {
      throw new Error('Erreur de configuration de la requête.');
    }
  }
);

export const apiService = {
  /**
   * Vérifie l'état de l'API
   */
  async healthCheck(): Promise<any> {
    try {
      const response = await apiClient.get('/health');
      return response.data;
    } catch (error) {
      console.error('Health check failed:', error);
      throw error;
    }
  },

  /**
   * Obtient la liste des classes de maladies
   */
  async getClasses(): Promise<any> {
    try {
      const response = await apiClient.get('/classes');
      return response.data;
    } catch (error) {
      console.error('Failed to get classes:', error);
      throw error;
    }
  },

  /**
   * Envoie une image et des patches pour prédiction
   */
  async predictPatches(
    imageUri: string,
    patches: Patch[]
  ): Promise<PredictionResult> {
    try {
      // Validation côté client
      if (!imageUri) {
        throw new Error('Aucune image sélectionnée');
      }

      if (patches.length === 0) {
        throw new Error('Aucune zone sélectionnée pour l\'analyse');
      }

      // Préparer les données du formulaire
      const formData = new FormData();

      // Ajouter l'image
      const imageFile = {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'image.jpg',
      };
      formData.append('image', imageFile as any);

      // Nettoyer et valider les patches avant l'envoi
      const cleanedPatches = patches.map(p => ({
        id: String(p.id),
        x: Math.round(Number(p.x) || 0),
        y: Math.round(Number(p.y) || 0),
        width: Math.round(Number(p.width) || 10),
        height: Math.round(Number(p.height) || 10),
      }));

      console.log('CLEANED PATCHES FOR API:', JSON.stringify(cleanedPatches));

      // Ajouter les patches
      formData.append('patches', JSON.stringify(cleanedPatches));

      console.log('Sending prediction request:', {
        imageUri,
        patchesCount: cleanedPatches.length,
      });

      // Envoyer la requête
      const response = await apiClient.post('/predict-patches', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          if (progressEvent.total) {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            console.log(`Upload progress: ${percentCompleted}%`);
          }
        },
      });

      console.log('Prediction response received:', response.data);

      // Adapter la réponse du backend
      const responseData = response.data;
      console.log('Raw response data:', JSON.stringify(responseData, null, 2));
      
      let result: PredictionResult;
      
      // Cas 1: Réponse du backend avec structure { success, results, annotated_image, ... }
      if (responseData.success && responseData.results && Array.isArray(responseData.results)) {
        result = {
          success: true,
          predictions: responseData.results.map((pred: any, index: number) => ({
            patch_id: pred.patch?.toString() || pred.id || 'unknown',
            disease: pred.class || pred.disease || 'Unknown',
            confidence: typeof pred.confidence === 'number' ? pred.confidence / 100 : (pred.confidence || 0),
            description: pred.description,
            patch: cleanedPatches[index], // Inclure les coordonnées nettoyées
          })),
          annotated_image: responseData.annotated_image,
        };
      }
      // Cas 2: Réponse déjà au bon format
      else if (responseData.predictions && Array.isArray(responseData.predictions)) {
        result = responseData as PredictionResult;
      }
      // Cas 3: Tableau de prédictions
      else if (Array.isArray(responseData)) {
        result = {
          success: true,
          predictions: responseData.map((pred: any, index: number) => ({
            patch_id: patches[index]?.id || `patch-${index}`,
            disease: pred.disease || pred[1] || 'Unknown',
            confidence: pred.confidence || pred[0] || 0,
            description: pred.description,
            patch: cleanedPatches[index], // Inclure les coordonnées nettoyées
          })),
        };
      }
      // Cas 4: Erreur
      else if (responseData.success === false) {
        throw new Error(
          responseData.error?.message || 'Erreur lors de l\'analyse'
        );
      }
      // Cas 5: Format inattendu
      else {
        console.error('Unexpected response format:', responseData);
        throw new Error('Format de réponse invalide du serveur');
      }

      console.log('Transformed result:', result);
      return result;
    } catch (error) {
      console.error('Prediction request failed:', error);

      if (axios.isAxiosError(error)) {
        if (error.code === 'ECONNABORTED') {
          throw new Error(
            'L\'analyse prend trop de temps. Essayez avec moins de zones ou une image plus petite.'
          );
        }

        if (error.response?.status === 413) {
          throw new Error('L\'image est trop volumineuse pour être traitée.');
        }

        if (error.response?.status === 422) {
          console.log('422 Response data:', error.response.data);
          throw new Error(
            'Format de données invalide. Vérifiez votre image et les zones sélectionnées.'
          );
        }

        if (error.response?.status === 200) {
          // Parfois le serveur retourne 200 mais avec des données
          console.log('200 Response data:', error.response.data);
        }
      }

      throw error;
    }
  },
};

export default apiService;
