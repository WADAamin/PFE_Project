import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  Pressable,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { setAnalysisResult } from '@/lib/analysis-results-store';
// Icônes simples
import { ScreenContainer } from '@/components/screen-container';
import { PatchDrawingCanvas } from '@/components/patch-drawing-canvas';
import { Patch, PredictionResult } from '@/types';
import apiService from '@/lib/api-service';

export default function AnalysisScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  const imageUri = params.imageUri as string;
  const imageWidth = useMemo(() => parseInt(params.imageWidth as string) || 0, [params.imageWidth]);
  const imageHeight = useMemo(() => parseInt(params.imageHeight as string) || 0, [params.imageHeight]);

  const [patches, setPatches] = useState<Patch[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const handleAnalyze = useCallback(async () => {
    if (patches.length === 0) {
      Alert.alert(
        'Aucune zone sélectionnée',
        'Veuillez dessiner au moins une zone avant d\'analyser.'
      );
      return;
    }

    setIsLoading(true);
    setError('');

    try {
      console.log('DEBUG: Current patches state before API call:', JSON.stringify(patches));
      console.log('Starting prediction...');
      const result = await apiService.predictPatches(imageUri, patches);
      console.log('Prediction result:', result);

      if (!result || !result.predictions) {
        throw new Error('Résultats invalides reçus du serveur');
      }

      console.log('Navigating to results screen...');
      // Stocker le résultat et naviguer vers l'écran de résultats
      setAnalysisResult(result);
      router.push({
        pathname: '/results',
        params: {
          imageUri,
        },
      });
      console.log('Navigation completed');
    } catch (err) {
      console.error('Prediction error:', err);
      const errorMessage =
        err instanceof Error ? err.message : 'Une erreur est survenue lors de l\'analyse.';
      setError(errorMessage);
      Alert.alert('Erreur d\'analyse', errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [patches, imageUri, router]);

  const handleReset = useCallback(() => {
    setPatches([]);
    setError('');
  }, []);

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1 flex-col">
        {/* En-tête */}
        <View className="flex-row items-center justify-between px-4 py-3 border-b border-border">
          <Pressable
            onPress={() => router.back()}
            className="p-2"
          >
            <Text className="text-primary text-2xl">‹</Text>
          </Pressable>
          <Text className="text-lg font-semibold text-foreground">
            Analyse des zones
          </Text>
          <View className="w-10" />
        </View>

        {/* Compteur de zones */}
        {patches.length > 0 && (
          <View className="px-4 py-2 bg-surface">
            <Text className="text-sm text-muted">
              {patches.length} zone{patches.length !== 1 ? 's' : ''} sélectionnée{patches.length !== 1 ? 's' : ''}
            </Text>
          </View>
        )}

        {/* Canvas de dessin */}
        <View className="flex-1">
          <PatchDrawingCanvas
            imageUri={imageUri}
            imageWidth={imageWidth}
            imageHeight={imageHeight}
            patches={patches}
            onPatchesChange={setPatches}
          />
        </View>

        {/* Boutons d'action */}
        <View className="px-4 py-4 gap-3 border-t border-border bg-background">
            <Pressable
              onPress={handleAnalyze}
              disabled={isLoading || patches.length === 0}
              style={({ pressed }) => ({
                opacity: pressed && patches.length > 0 ? 0.8 : patches.length === 0 ? 0.5 : 1,
              })}
              className="flex-row items-center justify-center gap-2 p-4 rounded-lg bg-primary"
            >
              {isLoading ? (
                <>
                  <ActivityIndicator color="white" />
                  <Text className="text-white font-semibold">
                    Analyse en cours...
                  </Text>
                </>
              ) : (
                <>
                  <Text className="text-white text-lg">▶</Text>
                  <Text className="text-white font-semibold">
                    Analyser les zones
                  </Text>
                </>
              )}
            </Pressable>

          <Pressable
            onPress={handleReset}
            disabled={isLoading}
            style={({ pressed }) => ({
              opacity: pressed ? 0.8 : 1,
            })}
            className="flex-row items-center justify-center gap-2 p-4 rounded-lg bg-surface border border-border"
          >
            <Text className="text-foreground font-semibold">Réinitialiser</Text>
          </Pressable>
        </View>

        {/* Message d'erreur */}
        {error && (
          <View className="px-4 py-3 bg-error bg-opacity-10 border-t border-error">
            <Text className="text-sm text-error font-semibold">
              ❌ Erreur
            </Text>
            <Text className="text-xs text-error">{error}</Text>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
