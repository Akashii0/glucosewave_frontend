// src/services/api.ts

// Types
export interface PredictPayload {
  Gender: number;
  Age: number;
  Height: number;
  Weight: number;
  BMI: number;
  Peak_Diff: number;
  index: number;
  PPG_Signal: number;
  Heart_Rate: number;
  Pulse_Area: number;
  Systolic_Peak: number;
  Diastolic_Peak: number;
}

export interface BatchPredictPayload {
  rows: PredictPayload[];
}

export interface PredictResponse {
  glucose_level: number;
  [key: string]: unknown;
}

export interface BatchPredictResponse {
  glucose_level: number[];
  [key: string]: unknown;
}

/**
 * Check the health status of the API
 * @param baseUrl - The base URL of the API (e.g., http://localhost:8000)
 * @returns Promise with the fetch Response object
 */
export const checkHealth = async (baseUrl: string): Promise<Response> => {
  return fetch(`${baseUrl}/health`);
};

/**
 * Send a single prediction request
 * @param baseUrl - The base URL of the API
 * @param payload - The prediction payload containing patient data and PPG signal
 * @returns Promise with the fetch Response object
 */
export const predictSingle = async (
  baseUrl: string,
  payload: PredictPayload,
): Promise<Response> => {
  return fetch(`${baseUrl}/v1/predict`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};

/**
 * Send a batch prediction request
 * @param baseUrl - The base URL of the API
 * @param payload - The batch prediction payload containing an array of prediction records
 * @returns Promise with the fetch Response object
 */
export const predictBatch = async (
  baseUrl: string,
  payload: BatchPredictPayload,
): Promise<Response> => {
  return fetch(`${baseUrl}/v1/predict_batch`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
};
