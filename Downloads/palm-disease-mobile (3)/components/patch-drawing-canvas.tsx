import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Pressable,
  ScrollView,
  Text,
} from 'react-native';
import { Image } from 'expo-image';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, runOnJS } from 'react-native-reanimated';
import { Patch } from '@/types';

interface PatchDrawingCanvasProps {
  imageUri: string;
  imageWidth: number;
  imageHeight: number;
  patches: Patch[];
  onPatchesChange: (patches: Patch[]) => void;
}

export const PatchDrawingCanvas: React.FC<PatchDrawingCanvasProps> = ({
  imageUri,
  imageWidth,
  imageHeight,
  patches,
  onPatchesChange,
}) => {
  const [displaySize, setDisplaySize] = useState({ width: 1, height: 1 });

  // Valeurs partagées pour le dessin en cours
  const startX = useSharedValue(0);
  const startY = useSharedValue(0);
  const currentX = useSharedValue(0);
  const currentY = useSharedValue(0);
  const isDrawing = useSharedValue(false);

  const onLayout = useCallback((event: any) => {
    const { width, height } = event.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setDisplaySize({ width, height });
    }
  }, []);

  const addPatch = useCallback((patch: { x: number, y: number, width: number, height: number }) => {
    // Éviter les patches trop petits
    if (patch.width < 5 || patch.height < 5) return;

    // Utiliser les dimensions passées en props ou celles détectées, avec fallback
    const imgW = imageWidth || 1;
    const imgH = imageHeight || 1;
    const dispW = displaySize.width || 1;
    const dispH = displaySize.height || 1;

    const scaleX = imgW / dispW;
    const scaleY = imgH / dispH;

    // S'assurer que les valeurs sont des nombres valides
    const safeX = Math.round((patch.x || 0) * scaleX);
    const safeY = Math.round((patch.y || 0) * scaleY);
    const safeW = Math.round((patch.width || 0) * scaleX);
    const safeH = Math.round((patch.height || 0) * scaleY);

    const newPatch: Patch = {
      id: Date.now().toString(),
      x: isNaN(safeX) ? 0 : safeX,
      y: isNaN(safeY) ? 0 : safeY,
      width: isNaN(safeW) ? 10 : safeW,
      height: isNaN(safeH) ? 10 : safeH,
    };

    onPatchesChange([...patches, newPatch]);
  }, [patches, onPatchesChange, imageWidth, imageHeight, displaySize]);

  const gesture = Gesture.Pan()
    .onStart((e) => {
      startX.value = e.x;
      startY.value = e.y;
      currentX.value = e.x;
      currentY.value = e.y;
      isDrawing.value = true;
    })
    .onUpdate((e) => {
      currentX.value = e.x;
      currentY.value = e.y;
    })
    .onEnd(() => {
      const x = Math.min(startX.value, currentX.value);
      const y = Math.min(startY.value, currentY.value);
      const width = Math.abs(currentX.value - startX.value);
      const height = Math.abs(currentY.value - startY.value);
      
      runOnJS(addPatch)({ x, y, width, height });
      isDrawing.value = false;
    });

  const animatedStyle = useAnimatedStyle(() => {
    if (!isDrawing.value) return { opacity: 0 };
    
    const left = Math.min(startX.value, currentX.value);
    const top = Math.min(startY.value, currentY.value);
    const width = Math.abs(currentX.value - startX.value);
    const height = Math.abs(currentY.value - startY.value);

    return {
      position: 'absolute',
      left,
      top,
      width,
      height,
      borderWidth: 2,
      borderColor: '#ef4444',
      backgroundColor: 'rgba(239, 68, 68, 0.2)',
      opacity: 1,
    };
  });

  const handleDeletePatch = (id: string) => {
    onPatchesChange(patches.filter(p => p.id !== id));
  };

  const displayPatches = useMemo(() => {
    const imgW = imageWidth || 1;
    const imgH = imageHeight || 1;
    const dispW = displaySize.width || 1;
    const dispH = displaySize.height || 1;
    
    const scaleX = dispW / imgW;
    const scaleY = dispH / imgH;
    
    return patches.map(patch => ({
      ...patch,
      displayX: patch.x * scaleX,
      displayY: patch.y * scaleY,
      displayWidth: patch.width * scaleX,
      displayHeight: patch.height * scaleY,
    }));
  }, [patches, displaySize, imageWidth, imageHeight]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ScrollView className="flex-1 bg-background">
        <View className="p-4 gap-4">
          <View className="flex-row items-center justify-between">
            <Text className="text-sm text-muted font-medium">Dessinez sur les symptômes</Text>
            {patches.length > 0 && (
              <Pressable onPress={() => onPatchesChange([])} className="bg-error/10 px-2 py-1 rounded">
                <Text className="text-xs text-error font-semibold">Effacer tout</Text>
              </Pressable>
            )}
          </View>

          <View 
            onLayout={onLayout}
            className="relative bg-surface rounded-xl overflow-hidden border border-border shadow-sm"
          >
            <GestureDetector gesture={gesture}>
              <View>
                <Image
                  source={{ uri: imageUri }}
                  style={{
                    width: '100%',
                    aspectRatio: imageWidth / imageHeight || 1,
                  }}
                  contentFit="contain"
                />
                
                {displayPatches.map((patch, index) => (
                  <View
                    key={patch.id}
                    style={{
                      position: 'absolute',
                      left: patch.displayX,
                      top: patch.displayY,
                      width: patch.displayWidth,
                      height: patch.displayHeight,
                      borderWidth: 2,
                      borderColor: '#0a7ea4',
                      backgroundColor: 'rgba(10, 126, 164, 0.15)',
                      borderRadius: 4,
                    }}
                  >
                    <Pressable 
                      onPress={() => handleDeletePatch(patch.id)}
                      className="absolute -top-3 -right-3 bg-error w-6 h-6 rounded-full items-center justify-center border-2 border-white shadow-sm"
                    >
                      <Text className="text-white text-xs font-bold">✕</Text>
                    </Pressable>
                  </View>
                ))}
                
                <Animated.View style={animatedStyle} pointerEvents="none" />
              </View>
            </GestureDetector>
          </View>

          {patches.length > 0 && (
            <View className="bg-surface rounded-xl p-4 gap-3 border border-border shadow-sm">
              <Text className="font-bold text-foreground">
                Zones sélectionnées ({patches.length})
              </Text>
              <View className="flex-row flex-wrap gap-2">
                {patches.map((patch, index) => (
                  <View key={patch.id} className="flex-row items-center bg-background px-3 py-2 rounded-lg border border-border gap-2">
                    <Text className="text-xs font-semibold text-primary">Zone {index + 1}</Text>
                    <Pressable onPress={() => handleDeletePatch(patch.id)}>
                      <Text className="text-error text-xs">✕</Text>
                    </Pressable>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>
    </GestureHandlerRootView>
  );
};
