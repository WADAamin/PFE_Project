import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  Text,
  View,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Camera from 'expo-camera';
// Icônes simples
import { ScreenContainer } from '@/components/screen-container';

export default function HomeScreen() {
  const router = useRouter();
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);
  const [mediaPermission, setMediaPermission] = useState<boolean | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const cameraStatus = await ImagePicker.requestCameraPermissionsAsync();
        setCameraPermission(cameraStatus.status === 'granted');

        const mediaStatus = await ImagePicker.requestMediaLibraryPermissionsAsync();
        setMediaPermission(mediaStatus.status === 'granted');
      } catch (error) {
        console.error('Erreur lors de la demande de permissions:', error);
      }
    })();
  }, []);

  const handleTakePhoto = async () => {
    if (!cameraPermission) {
      Alert.alert(
        'Permission refusée',
        'Veuillez autoriser l\'accès à la caméra dans les paramètres.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        const image = result.assets[0];
        router.push({
          pathname: '/analysis',
          params: {
            imageUri: image.uri,
            imageWidth: image.width,
            imageHeight: image.height,
          },
        });
      }
    } catch (error) {
      console.error('Erreur lors de la capture:', error);
      Alert.alert('Erreur', 'Impossible de capturer la photo.');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePickImage = async () => {
    if (!mediaPermission) {
      Alert.alert(
        'Permission refusée',
        'Veuillez autoriser l\'accès à la galerie dans les paramètres.'
      );
      return;
    }

    setIsLoading(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        aspect: [4, 3],
        quality: 1,
      });

      if (!result.canceled && result.assets[0]) {
        const image = result.assets[0];
        router.push({
          pathname: '/analysis',
          params: {
            imageUri: image.uri,
            imageWidth: image.width,
            imageHeight: image.height,
          },
        });
      }
    } catch (error) {
      console.error('Erreur lors de la sélection:', error);
      Alert.alert('Erreur', 'Impossible de sélectionner l\'image.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1 p-6 gap-8 justify-center">
          {/* En-tête */}
          <View className="items-center gap-4">
            <View className="w-20 h-20 bg-primary rounded-full items-center justify-center">
              <Text className="text-5xl">🌴</Text>
            </View>
            <Text className="text-4xl font-bold text-foreground">
              Palm Disease Detector
            </Text>
            <Text className="text-base text-muted text-center leading-relaxed">
              Détectez les maladies des palmiers en analysant des zones spécifiques
              d'une image avec l'IA
            </Text>
          </View>

          {/* Étapes du processus */}
          <View className="gap-3">
            <View className="flex-row items-center gap-3 bg-surface p-4 rounded-lg">
              <View className="w-8 h-8 bg-primary rounded-full items-center justify-center">
                <Text className="text-white font-bold text-sm">1</Text>
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-foreground">
                  Sélectionner une image
                </Text>
                <Text className="text-xs text-muted">
                  Caméra, galerie ou fichier
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3 bg-surface p-4 rounded-lg">
              <View className="w-8 h-8 bg-primary rounded-full items-center justify-center">
                <Text className="text-white font-bold text-sm">2</Text>
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-foreground">
                  Dessiner les zones
                </Text>
                <Text className="text-xs text-muted">
                  Délimiter les zones suspectes
                </Text>
              </View>
            </View>

            <View className="flex-row items-center gap-3 bg-surface p-4 rounded-lg">
              <View className="w-8 h-8 bg-primary rounded-full items-center justify-center">
                <Text className="text-white font-bold text-sm">3</Text>
              </View>
              <View className="flex-1">
                <Text className="font-semibold text-foreground">
                  Obtenir le diagnostic
                </Text>
                <Text className="text-xs text-muted">
                  Résultats avec niveau de confiance
                </Text>
              </View>
            </View>
          </View>

          {/* Boutons d'action */}
          <View className="gap-3">
            <Pressable
              onPress={() => router.push('/history')}
              className="flex-row items-center justify-center gap-3 p-4 rounded-lg bg-surface border border-border mb-2"
            >
              <Text className="text-primary text-2xl">📂</Text>
              <Text className="text-primary font-semibold text-base">
                Voir l'historique des analyses
              </Text>
            </Pressable>

            <Pressable
              onPress={handleTakePhoto}
              disabled={isLoading || cameraPermission === false}
              style={({ pressed }) => ({
                opacity: pressed ? 0.8 : cameraPermission === false ? 0.5 : 1,
              })}
              className="flex-row items-center justify-center gap-3 p-4 rounded-lg bg-primary"
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text className="text-white text-2xl">camera</Text>
                  <Text className="text-white font-semibold text-base">
                    Prendre une photo
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={handlePickImage}
              disabled={isLoading || mediaPermission === false}
              style={({ pressed }) => ({
                opacity: pressed ? 0.8 : mediaPermission === false ? 0.5 : 1,
              })}
              className="flex-row items-center justify-center gap-3 p-4 rounded-lg bg-primary"
            >
              {isLoading ? (
                <ActivityIndicator color="white" />
              ) : (
                <>
                  <Text className="text-white text-2xl">image</Text>
                  <Text className="text-white font-semibold text-base">
                    Ouvrir une image
                  </Text>
                </>
              )}
            </Pressable>

            <Pressable
              onPress={handlePickImage}
              disabled={isLoading || mediaPermission === false}
              style={({ pressed }) => ({
                opacity: pressed ? 0.8 : mediaPermission === false ? 0.5 : 1,
              })}
              className="flex-row items-center justify-center gap-3 p-4 rounded-lg bg-surface border border-border"
            >
              {isLoading ? (
                <ActivityIndicator color="#0a7ea4" />
              ) : (
                <>
                  <Text className="text-primary text-2xl">upload</Text>
                  <Text className="text-primary font-semibold text-base">
                    Charger un fichier
                  </Text>
                </>
              )}
            </Pressable>
          </View>

          {/* Avertissements de permission */}
          {cameraPermission === false && (
            <View className="bg-warning bg-opacity-10 p-3 rounded-lg border border-warning">
              <Text className="text-xs text-warning font-semibold">
                ⚠️ Accès caméra refusé
              </Text>
              <Text className="text-xs text-warning">
                Veuillez autoriser l'accès à la caméra dans les paramètres.
              </Text>
            </View>
          )}

          {mediaPermission === false && (
            <View className="bg-warning bg-opacity-10 p-3 rounded-lg border border-warning">
              <Text className="text-xs text-warning font-semibold">
                ⚠️ Accès galerie refusé
              </Text>
              <Text className="text-xs text-warning">
                Veuillez autoriser l'accès à la galerie dans les paramètres.
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
