import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Image } from 'expo-image';
import { useRouter, useFocusEffect } from 'expo-router';
import { ScreenContainer } from '@/components/screen-container';
import { historyService, HistoryItem } from '@/lib/history-service';
import { setAnalysisResult } from '@/lib/analysis-results-store';

export default function HistoryScreen() {
  const router = useRouter();
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await historyService.getHistory();
      setHistory(data);
    } catch (error) {
      console.error(error);
      Alert.alert('Erreur', 'Impossible de charger l\'historique');
    } finally {
      setIsLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadHistory();
    }, [loadHistory])
  );

  const handleSelectItem = (item: HistoryItem) => {
    // Restaurer le résultat dans le store pour l'écran de résultats
    setAnalysisResult(item.result);
    
    // Naviguer vers l'écran de résultats avec les paramètres originaux
    router.push({
      pathname: '/results',
      params: {
        imageUri: item.imageUri,
        imageWidth: item.originalImageWidth.toString(),
        imageHeight: item.originalImageHeight.toString(),
      },
    });
  };

  const handleDeleteItem = (id: string) => {
    Alert.alert(
      'Supprimer',
      'Voulez-vous supprimer cette analyse de l\'historique ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Supprimer', 
          style: 'destructive',
          onPress: async () => {
            await historyService.deleteItem(id);
            loadHistory();
          }
        }
      ]
    );
  };

  const renderItem = ({ item }: { item: HistoryItem }) => {
    const date = new Date(item.date).toLocaleDateString('fr-FR', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const mainPrediction = item.result.predictions[0];
    const otherCount = item.result.predictions.length - 1;

    return (
      <Pressable
        onPress={() => handleSelectItem(item)}
        className="bg-surface rounded-2xl mb-4 overflow-hidden border border-border shadow-sm flex-row"
      >
        <Image
          source={{ uri: item.imageUri }}
          style={{ width: 100, height: 100 }}
          contentFit="cover"
        />
        <View className="flex-1 p-3 justify-between">
          <View>
            <View className="flex-row justify-between items-start">
              <Text className="text-[10px] text-muted font-bold uppercase mb-1">{date}</Text>
              <Pressable onPress={() => handleDeleteItem(item.id)} className="p-1">
                <Text className="text-error text-xs">✕</Text>
              </Pressable>
            </View>
            <Text className="font-bold text-foreground text-sm" numberOfLines={1}>
              {mainPrediction?.disease || 'Analyse inconnue'}
            </Text>
            <Text className="text-xs text-muted">
              Confiance: {Math.round((mainPrediction?.confidence || 0) * 100)}%
            </Text>
          </View>
          
          <View className="flex-row items-center justify-between">
            <View className="bg-primary/10 px-2 py-0.5 rounded">
              <Text className="text-primary text-[10px] font-bold">
                {item.result.predictions.length} zone{item.result.predictions.length > 1 ? 's' : ''}
              </Text>
            </View>
            <Text className="text-primary text-xs font-bold">Voir ›</Text>
          </View>
        </View>
      </Pressable>
    );
  };

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1 p-4">
        <View className="flex-row items-center justify-between mb-6">
          <View className="flex-row items-center gap-3">
            <Pressable onPress={() => router.back()} className="bg-surface p-2 rounded-full border border-border">
              <Text className="text-primary text-xl font-bold">‹</Text>
            </Pressable>
            <Text className="text-2xl font-bold text-foreground">Historique</Text>
          </View>
          {history.length > 0 && (
            <Pressable 
              onPress={() => {
                Alert.alert('Vider tout', 'Supprimer tout l\'historique ?', [
                  { text: 'Annuler', style: 'cancel' },
                  { text: 'Tout supprimer', style: 'destructive', onPress: async () => {
                    await historyService.clearAll();
                    loadHistory();
                  }}
                ]);
              }}
              className="bg-error/10 px-3 py-1.5 rounded-full"
            >
              <Text className="text-error text-xs font-bold">Tout vider</Text>
            </Pressable>
          )}
        </View>

        {isLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator size="large" color="#0a7ea4" />
          </View>
        ) : history.length === 0 ? (
          <View className="flex-1 items-center justify-center gap-4">
            <View className="bg-surface p-6 rounded-full">
              <Text className="text-4xl">📂</Text>
            </View>
            <Text className="text-muted text-center font-medium">
              Aucune analyse enregistrée pour le moment.
            </Text>
            <Pressable 
              onPress={() => router.push('/')}
              className="bg-primary px-6 py-3 rounded-xl"
            >
              <Text className="text-white font-bold">Nouvelle analyse</Text>
            </Pressable>
          </View>
        ) : (
          <FlatList
            data={history}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}
      </View>
    </ScreenContainer>
  );
}
