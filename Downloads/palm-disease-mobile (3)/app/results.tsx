import React, { useState, useEffect, useMemo } from 'react';
import { InteractionManager } from 'react-native';

import {
  View,
  Text,
  Pressable,
  ScrollView,
 Share,
  ActivityIndicator,
  Alert,
} from 'react-native';

import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';

import {
  getAnalysisResult,
  clearAnalysisResult,
} from '@/lib/analysis-results-store';

import { historyService } from '@/lib/history-service';
import { getRecommendation } from '@/constants/recommendations';
import { ScreenContainer } from '@/components/screen-container';
import { PredictionResult } from '@/types';

import * as FileSystem from 'expo-file-system/legacy';

export default function ResultsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();

  const imageUri = params.imageUri as string;

  const imageWidth =
    parseInt(params.imageWidth as string) || 1;

  const imageHeight =
    parseInt(params.imageHeight as string) || 1;

  const [isDownloading, setIsDownloading] =
    useState(false);

  const [displayResults, setDisplayResults] =
    useState<PredictionResult | null>(null);

  const [imageLayout, setImageLayout] =
    useState({
      width: 0,
      height: 0,
    });

  useEffect(() => {
    InteractionManager.runAfterInteractions(
      async () => {
        const storedResults =
          getAnalysisResult();

        if (storedResults) {
          setDisplayResults(storedResults);

          try {
            if (
              imageUri &&
              !imageUri.includes(
                'history_images'
              )
            ) {
              await historyService.saveAnalysis(
                imageUri,
                imageWidth,
                imageHeight,
                storedResults,
                []
              );
            }
          } catch (error) {
            console.error(
              'Failed to save to history:',
              error
            );
          }

          clearAnalysisResult();
        }
      }
    );
  }, []);

  const onImageLayout = (event: any) => {
    const { width, height } =
      event.nativeEvent.layout;

    setImageLayout({
      width,
      height,
    });
  };

  const handleNewAnalysis = () => {
    router.push('/');
  };

  /**
   * BOUNDING BOXES
   */
  const boundingBoxes = useMemo(() => {
    if (
      !displayResults ||
      imageLayout.width === 0 ||
      imageLayout.height === 0
    ) {
      return [];
    }

    const containerRatio =
      imageLayout.width /
      imageLayout.height;

    const imageRatio =
      imageWidth / imageHeight;

    let actualDisplayWidth =
      imageLayout.width;

    let actualDisplayHeight =
      imageLayout.height;

    let offsetX = 0;
    let offsetY = 0;

    if (containerRatio > imageRatio) {
      actualDisplayWidth =
        imageLayout.height *
        imageRatio;

      offsetX =
        (imageLayout.width -
          actualDisplayWidth) /
        2;
    } else {
      actualDisplayHeight =
        imageLayout.width /
        imageRatio;

      offsetY =
        (imageLayout.height -
          actualDisplayHeight) /
        2;
    }

    const scaleX =
      actualDisplayWidth / imageWidth;

    const scaleY =
      actualDisplayHeight /
      imageHeight;

    return displayResults.predictions
      .map((pred, index) => {
        if (!pred.patch) return null;

        /**
         * YOLO center coords
         */
        const x =
          ((pred.patch.x -
            pred.patch.width / 2) *
            scaleX) +
          offsetX;

        const y =
          ((pred.patch.y -
            pred.patch.height / 2) *
            scaleY) +
          offsetY;

        const width =
          pred.patch.width * scaleX;

        const height =
          pred.patch.height * scaleY;

        return {
          id: index + 1,

          label: pred.disease,

          confidence:
            pred.confidence,

          x,
          y,
          width,
          height,

          color:
            pred.confidence > 0.8
              ? '#00E676'
              : pred.confidence > 0.6
              ? '#FFB300'
              : '#FF5252',
        };
      })
      .filter(Boolean);
  }, [
    displayResults,
    imageLayout,
    imageWidth,
    imageHeight,
  ]);

  const handleDownloadResults =
    async () => {
      if (!displayResults) return;

      setIsDownloading(true);

      try {
        const filename =
          `palm-disease-${Date.now()}.json`;

        const fileUri =
          `${FileSystem.documentDirectory}${filename}`;

        await FileSystem.writeAsStringAsync(
          fileUri,
          JSON.stringify(
            displayResults,
            null,
            2
          )
        );

        Alert.alert(
          'Succès',
          'Résultats exportés.'
        );
      } catch (error) {
        Alert.alert(
          'Erreur',
          "Impossible d'exporter."
        );
      } finally {
        setIsDownloading(false);
      }
    };

  const handleShare = async () => {
    if (!displayResults) return;

    try {
      const message =
        `Diagnostic Palm Disease :\n\n` +
        displayResults.predictions
          .map(
            (p, i) =>
              `- Zone ${
                i + 1
              }: ${p.disease} (${Math.round(
                p.confidence * 100
              )}%)`
          )
          .join('\n');

      await Share.share({
        message,
        title: 'Analyse',
      });
    } catch (error) {
      console.error(error);
    }
  };

  if (!displayResults) {
    return (
      <ScreenContainer className="bg-background items-center justify-center">
        <ActivityIndicator
          size="large"
          color="#0a7ea4"
        />

        <Text className="text-foreground mt-4 font-medium">
          Analyse en cours...
        </Text>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer className="bg-background">
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1,
        }}
        showsVerticalScrollIndicator={
          false
        }
      >
        <View className="flex-1 p-4 gap-6">

          {/* HEADER */}
          <View className="flex-row items-center justify-between">

            <View className="flex-row items-center gap-3">

              <Pressable
                onPress={() =>
                  router.back()
                }
                className="bg-surface p-2 rounded-full border border-border shadow-sm"
              >
                <Text className="text-primary text-xl font-bold">
                  ‹
                </Text>
              </Pressable>

              <Text className="text-2xl font-bold text-foreground">
                Diagnostic
              </Text>
            </View>

            <View className="bg-primary/10 px-4 py-1.5 rounded-full">

              <Text className="text-primary font-bold text-xs">
                {
                  displayResults
                    .predictions
                    .length
                }{' '}
                Detections
              </Text>
            </View>
          </View>

          {/* IMAGE */}
          <View className="bg-black rounded-[28px] overflow-hidden border border-neutral-800 shadow-2xl">

            <View
              onLayout={
                onImageLayout
              }
              style={{
                position:
                  'relative',
              }}
            >
              <Image
                source={{
                  uri: imageUri,
                }}
                style={{
                  width: '100%',
                  aspectRatio:
                    imageWidth /
                      imageHeight || 1,
                }}
                contentFit="contain"
              />

              {/* BOXES */}
              {boundingBoxes.map(
                (
                  box: any,
                  index
                ) => (
                  <View
                    key={index}
                    style={{
                      position:
                        'absolute',

                      left: box.x,
                      top: box.y,

                      width:
                        box.width,

                      height:
                        box.height,

                      borderWidth: 2.5,

                      borderColor:
                        box.color,

                      backgroundColor:
                        `${box.color}22`,

                      borderRadius: 8,

                      shadowColor:
                        box.color,

                      shadowOpacity: 0.4,

                      shadowRadius: 8,

                      elevation: 4,
                    }}
                  >

                    {/* LABEL */}
                    <View
                      style={{
                        position:
                          'absolute',

                        top: -30,

                        left: -2,

                        backgroundColor:
                          box.color,

                        paddingHorizontal: 10,

                        paddingVertical: 4,

                        flexDirection:
                          'row',

                        alignItems:
                          'center',

                        borderRadius: 8,

                        shadowColor:
                          '#000',

                        shadowOpacity: 0.3,

                        shadowRadius: 4,

                        elevation: 3,
                      }}
                    >
                      <Text
                        style={{
                          color:
                            'white',

                          fontSize: 11,

                          fontWeight:
                            '900',
                        }}
                      >
                        #{box.id}
                      </Text>

                      <Text
                        style={{
                          color:
                            'white',

                          fontSize: 11,

                          fontWeight:
                            '700',

                          marginLeft: 6,
                        }}
                      >
                        {box.label}
                      </Text>

                      <Text
                        style={{
                          color:
                            'white',

                          fontSize: 11,

                          fontWeight:
                            '900',

                          marginLeft: 6,
                        }}
                      >
                        {Math.round(
                          box.confidence *
                            100
                        )}
                        %
                      </Text>
                    </View>
                  </View>
                )
              )}
            </View>
          </View>

          {/* DETAILS */}
          <View className="gap-4">

            <Text className="text-lg font-bold text-foreground px-1">
              Détails par Zone
            </Text>

            {displayResults.predictions.map(
              (
                prediction,
                index
              ) => {
                const rec =
                  getRecommendation(
                    prediction.disease
                  );

                const color =
                  prediction.confidence >
                  0.8
                    ? '#00E676'
                    : prediction.confidence >
                      0.6
                    ? '#FFB300'
                    : '#FF5252';

                return (
                  <View
                    key={index}
                    className="bg-surface rounded-2xl p-4 border border-border shadow-sm gap-4"
                  >

                    {/* TOP */}
                    <View className="flex-row items-center justify-between">

                      <View className="flex-row items-center gap-2">

                        <View
                          style={{
                            backgroundColor:
                              color,
                          }}
                          className="w-8 h-8 rounded-lg items-center justify-center"
                        >
                          <Text className="text-white font-black text-xs">
                            #
                            {index +
                              1}
                          </Text>
                        </View>

                        <Text className="font-bold text-foreground text-lg">
                          {
                            prediction.disease
                          }
                        </Text>
                      </View>

                      <Text
                        style={{
                          color,
                        }}
                        className="text-sm font-bold"
                      >
                        {Math.round(
                          prediction.confidence *
                            100
                        )}
                        %
                      </Text>
                    </View>

                    {/* RECOMMENDATION */}
                    {rec && (
                      <View className="bg-background/50 p-3 rounded-xl border border-border/50 gap-3">

                        <View>
                          <Text className="text-[10px] font-bold text-primary uppercase mb-1">
                            Traitement
                          </Text>

                          <Text className="text-xs text-muted leading-4">
                            {
                              rec.treatment
                            }
                          </Text>
                        </View>

                        <View>
                          <Text className="text-[10px] font-bold text-primary uppercase mb-1">
                            Prévention
                          </Text>

                          <Text className="text-xs text-muted leading-4">
                            {
                              rec.prevention
                            }
                          </Text>
                        </View>
                      </View>
                    )}
                  </View>
                );
              }
            )}
          </View>

          {/* ACTIONS */}
          <View className="gap-3 mt-4 mb-8">

            <Pressable
              onPress={
                handleNewAnalysis
              }
              className="bg-primary p-4 rounded-2xl shadow-md items-center"
            >
              <Text className="text-white font-bold text-lg">
                Nouvelle analyse
              </Text>
            </Pressable>

            <View className="flex-row gap-3">

              <Pressable
                onPress={
                  handleShare
                }
                className="flex-1 bg-surface p-4 rounded-2xl border border-border items-center"
              >
                <Text className="text-foreground font-bold">
                  Partager
                </Text>
              </Pressable>

              <Pressable
                onPress={
                  handleDownloadResults
                }
                className="flex-1 bg-surface p-4 rounded-2xl border border-border items-center"
              >
                {isDownloading ? (
                  <ActivityIndicator
                    size="small"
                    color="#0a7ea4"
                  />
                ) : (
                  <Text className="text-foreground font-bold">
                    Exporter
                  </Text>
                )}
              </Pressable>
            </View>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}