import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system/legacy';
import { PredictionResult, Patch } from '@/types';

const HISTORY_KEY = '@palm_disease_history';
const IMAGES_DIRECTORY = `${FileSystem.documentDirectory}history_images/`;

export interface HistoryItem {
  id: string;
  date: string;
  imageUri: string;
  originalImageWidth: number;
  originalImageHeight: number;
  result: PredictionResult;
  patches: Patch[];
}

export const historyService = {
  /**
   * Initialiser dossier images
   */
  async init() {
    try {
      const dirInfo = await FileSystem.getInfoAsync(IMAGES_DIRECTORY);

      if (!dirInfo.exists) {
        console.log('Creating history_images directory...');

        await FileSystem.makeDirectoryAsync(IMAGES_DIRECTORY, {
          intermediates: true,
        });
      }
    } catch (error) {
      console.error('Failed to initialize history directory:', error);
    }
  },

  /**
   * Sauvegarder analyse
   */
  async saveAnalysis(
    imageUri: string,
    imageWidth: number,
    imageHeight: number,
    result: PredictionResult,
    patches: Patch[]
  ): Promise<HistoryItem> {
    await this.init();

    const id = Date.now().toString();
    const date = new Date().toISOString();

    const fileExtension = imageUri.split('.').pop() || 'jpg';

    const permanentImageUri =
      `${IMAGES_DIRECTORY}${id}.${fileExtension}`;

    /**
     * Lightweight result
     */
    const lightweightResult: PredictionResult = {
      success: result.success,

      predictions: result.predictions.map((prediction) => ({
        patch_id: prediction.patch_id,
        disease: prediction.disease,
        confidence: prediction.confidence,
        description: prediction.description,

        patch: prediction.patch
          ? {
              id: prediction.patch.id,
              x: prediction.patch.x,
              y: prediction.patch.y,
              width: prediction.patch.width,
              height: prediction.patch.height,
            }
          : undefined,
      })),
    };

    const newItem: HistoryItem = {
      id,
      date,
      imageUri: permanentImageUri,

      originalImageWidth: imageWidth,
      originalImageHeight: imageHeight,

      result: lightweightResult,

      patches: patches.map((patch) => ({
        id: patch.id,
        x: patch.x,
        y: patch.y,
        width: patch.width,
        height: patch.height,
      })),
    };

    /**
     * Copier image
     */
    try {
      console.log(
        `Attempting to copy image from ${imageUri} to ${permanentImageUri}`
      );

      await FileSystem.copyAsync({
        from: imageUri,
        to: permanentImageUri,
      });

      console.log('Image copy successful');

    } catch (error) {
      console.error('CRITICAL: Failed to copy image:', error);

      // fallback
      newItem.imageUri = imageUri;
    }

    /**
     * Get history
     */
    const history = await this.getHistory();

    /**
     * Limit history size
     */
    const updatedHistory = [newItem, ...history].slice(0, 20);

    try {
      const historyString = JSON.stringify(updatedHistory);

      console.log(
        'History JSON size:',
        historyString.length
      );

      await AsyncStorage.setItem(
        HISTORY_KEY,
        historyString
      );

      console.log(
        `History saved successfully. Total items: ${updatedHistory.length}`
      );

    } catch (error) {
      console.error('Failed to save history:', error);
    }

    return newItem;
  },

  /**
   * Get history
   */
  async getHistory(): Promise<HistoryItem[]> {
    try {
      const historyJson = await AsyncStorage.getItem(HISTORY_KEY);

      return historyJson ? JSON.parse(historyJson) : [];

    } catch (error) {
      console.error('Failed to fetch history:', error);
      return [];
    }
  },

  /**
   * Delete single item
   */
  async deleteItem(id: string) {
    try {
      const history = await this.getHistory();

      const itemToDelete = history.find(
        (item) => item.id === id
      );

      if (itemToDelete) {
        try {
          await FileSystem.deleteAsync(
            itemToDelete.imageUri,
            { idempotent: true }
          );

        } catch (e) {
          console.error(
            'Failed to delete image file:',
            e
          );
        }
      }

      const updatedHistory = history.filter(
        (item) => item.id !== id
      );

      await AsyncStorage.setItem(
        HISTORY_KEY,
        JSON.stringify(updatedHistory)
      );

    } catch (error) {
      console.error(
        'Failed to delete history item:',
        error
      );
    }
  },

  /**
   * Clear all history
   */
  async clearAll() {
    try {
      const history = await this.getHistory();

      for (const item of history) {
        try {
          await FileSystem.deleteAsync(
            item.imageUri,
            { idempotent: true }
          );

        } catch (e) {
          console.error(
            'Failed deleting image:',
            e
          );
        }
      }

      await AsyncStorage.removeItem(HISTORY_KEY);

      console.log('History cleared');

    } catch (error) {
      console.error('Failed to clear history:', error);
    }
  },
};