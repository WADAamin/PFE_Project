import { PredictionResult } from '@/types';

let storedAnalysisResult: PredictionResult | null = null;

export const setAnalysisResult = (result: PredictionResult) => {
  storedAnalysisResult = result;
};

export const getAnalysisResult = (): PredictionResult | null => {
  return storedAnalysisResult;
};

export const clearAnalysisResult = () => {
  storedAnalysisResult = null;
};
