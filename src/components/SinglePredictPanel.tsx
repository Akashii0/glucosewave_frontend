// src/components/SinglePredictPanel.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { User, Activity, Send, Edit2, Trash2 } from "lucide-react";
import { predictSingle, type PredictPayload } from "../api/api";
import { formatJSON, classifyGlucose } from "../utils/helpers";

interface SinglePredictPanelProps {
  baseUrl: string;
  showToast: (message: string, duration?: number) => void;
}

interface ResponseData {
  [key: string]: unknown;
  glucose_level?: number;
  error?: string;
}

interface StatusState {
  code: number | null;
  text: string;
  time: string | null;
}

interface PredictionState {
  value: string;
  label: string;
  cls: string;
  bar: number;
}

const SinglePredictPanel: React.FC<SinglePredictPanelProps> = ({
  baseUrl,
  showToast,
}) => {
  const [formData, setFormData] = useState({
    Gender: "0", // 0 for Male, 1 for Female (or as per your backend)
    Age: "",
    Height: "",
    Weight: "",
    BMI: "",
    index: "1",
    Heart_Rate: "",
    Pulse_Area: "",
    Peak_Diff: "",
    Systolic_Peak: "",
    Diastolic_Peak: "",
    PPG_Signal: "", // Now a single number, not an array
  });
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<StatusState>({
    code: null,
    text: "—",
    time: null,
  });
  const [prediction, setPrediction] = useState<PredictionState | null>(null);

  const computeBMI = (height: string, weight: string): string => {
    const h = parseFloat(height);
    const w = parseFloat(weight);
    if (h > 0 && w > 0) {
      const bmi = w / (h / 100) ** 2;
      return bmi.toFixed(2);
    }
    return "";
  };

  const handleInputChange = (field: string, value: string): void => {
    const newData = { ...formData, [field]: value };
    if (field === "Height" || field === "Weight") {
      const bmi = computeBMI(
        field === "Height" ? value : formData.Height,
        field === "Weight" ? value : formData.Weight,
      );
      newData.BMI = bmi;
    }
    setFormData(newData);
  };

  const buildPayload = (): PredictPayload => {
    // Convert Gender string to number (0 for Male, 1 for Female)
    const genderValue = formData.Gender === "Male" ? 0 : 1;

    // Parse PPG_Signal as a single number
    const ppgValue = parseFloat(formData.PPG_Signal) || 0;

    return {
      Gender: genderValue,
      Age: parseInt(formData.Age) || 0,
      Height: parseFloat(formData.Height) || 0,
      Weight: parseFloat(formData.Weight) || 0,
      BMI: formData.BMI
        ? parseFloat(formData.BMI)
        : parseFloat(computeBMI(formData.Height, formData.Weight)) || 0,
      Peak_Diff: parseFloat(formData.Peak_Diff) || 0,
      index: parseInt(formData.index) || 0,
      PPG_Signal: ppgValue, // Now a single number
      Heart_Rate: parseFloat(formData.Heart_Rate) || 0,
      Pulse_Area: parseFloat(formData.Pulse_Area) || 0,
      Systolic_Peak: parseFloat(formData.Systolic_Peak) || 0,
      Diastolic_Peak: parseFloat(formData.Diastolic_Peak) || 0,
    };
  };

  const handleSend = async (): Promise<void> => {
    // Validate required fields
    if (!formData.Age || !formData.Height || !formData.Weight) {
      showToast("Please fill in Age, Height, and Weight");
      return;
    }

    const payload = buildPayload();

    setLoading(true);
    const startTime = Date.now();
    try {
      const res = await predictSingle(baseUrl, payload);
      const time = Date.now() - startTime;
      const data = (await res.json()) as ResponseData;
      setStatus({ code: res.status, text: res.statusText, time: `${time}ms` });
      setResponse(data);
      if (res.ok && data.glucose_level !== undefined) {
        setPrediction({
          value: data.glucose_level.toFixed(1),
          ...classifyGlucose(data.glucose_level),
        });
      } else {
        setPrediction(null);
      }
    } catch (err) {
      const error = err as Error;
      setStatus({ code: null, text: "Network Error", time: null });
      setResponse({ error: error.message });
      setPrediction(null);
      showToast("Failed to send request");
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (): void => {
    // Helper function to generate random number within range
    const rand = (min: number, max: number, decimals: number = 0): string => {
      const value = min + Math.random() * (max - min);
      return decimals > 0
        ? value.toFixed(decimals)
        : Math.floor(value).toString();
    };

    const height = parseFloat(rand(150, 190, 1));
    const weight = parseFloat(rand(50, 100, 1));
    const bmi = (weight / (height / 100) ** 2).toFixed(2);

    setFormData({
      Gender: Math.random() < 0.5 ? "0" : "1",
      Age: rand(18, 90, 0),
      Height: height.toString(),
      Weight: weight.toString(),
      BMI: bmi,
      index: rand(1, 100, 0),
      Heart_Rate: rand(60, 100, 1),
      Pulse_Area: rand(0.5, 1.2, 3),
      Peak_Diff: rand(0.1, 0.5, 3),
      Systolic_Peak: rand(0.7, 1.1, 3),
      Diastolic_Peak: rand(0.4, 0.8, 3),
      PPG_Signal: rand(0.3, 1.2, 3),
    });
    showToast("Random demo values generated");
  };
  const clearForm = (): void => {
    setFormData({
      Gender: "0",
      Age: "",
      Height: "",
      Weight: "",
      BMI: "",
      index: "1",
      Heart_Rate: "",
      Pulse_Area: "",
      Peak_Diff: "",
      Systolic_Peak: "",
      Diastolic_Peak: "",
      PPG_Signal: "",
    });
    setPrediction(null);
    setResponse(null);
    setStatus({ code: null, text: "—", time: null });
  };

  // Helper to display gender as string
  const getGenderDisplay = (value: string): string => {
    return value === "0" ? "Male" : "Female";
  };

  return (
    <div className="space-y-6">
      {/* Subject Card */}
      <div className="bg-[#111620] border border-[rgba(80,140,255,0.1)] rounded-xl overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
        <div className="flex items-center gap-3 p-5 border-b border-[rgba(80,140,255,0.1)]">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
            <User size={18} />
          </div>
          <div>
            <h3 className="font-syne text-sm font-bold text-[#e2e8f8]">
              Subject & Session Context
            </h3>
            <p className="text-xs text-[#3d4f6a] font-mono">
              Demographics and anthropometric fields
            </p>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Gender{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  int (0=Male, 1=Female)
                </span>
              </label>
              <select
                value={formData.Gender}
                onChange={(e) => handleInputChange("Gender", e.target.value)}
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              >
                <option value="0">Male (0)</option>
                <option value="1">Female (1)</option>
              </select>
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Age{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  int
                </span>
              </label>
              <input
                type="number"
                value={formData.Age}
                onChange={(e) => handleInputChange("Age", e.target.value)}
                placeholder="35"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                index{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  int
                </span>
              </label>
              <input
                type="number"
                value={formData.index}
                onChange={(e) => handleInputChange("index", e.target.value)}
                placeholder="1"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Height (cm){" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.Height}
                onChange={(e) => handleInputChange("Height", e.target.value)}
                placeholder="172.0"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Weight (kg){" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.Weight}
                onChange={(e) => handleInputChange("Weight", e.target.value)}
                placeholder="75.0"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                BMI{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.BMI}
                readOnly
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#3d4f6a] font-mono cursor-not-allowed"
              />
            </div>
          </div>
        </div>
      </div>

      {/* PPG Card */}
      <div className="bg-[#111620] border border-[rgba(80,140,255,0.1)] rounded-xl overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-emerald-500 to-transparent" />
        <div className="flex items-center gap-3 p-5 border-b border-[rgba(80,140,255,0.1)]">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <Activity size={18} />
          </div>
          <div>
            <h3 className="font-syne text-sm font-bold text-[#e2e8f8]">
              PPG / Pulse Morphology
            </h3>
            <p className="text-xs text-[#3d4f6a] font-mono">
              Photoplethysmography and pulse-derived features
            </p>
          </div>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Heart_Rate (bpm){" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.1"
                value={formData.Heart_Rate}
                onChange={(e) =>
                  handleInputChange("Heart_Rate", e.target.value)
                }
                placeholder="72.0"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Pulse_Area{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.001"
                value={formData.Pulse_Area}
                onChange={(e) =>
                  handleInputChange("Pulse_Area", e.target.value)
                }
                placeholder="0.843"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Peak_Diff{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.001"
                value={formData.Peak_Diff}
                onChange={(e) => handleInputChange("Peak_Diff", e.target.value)}
                placeholder="0.312"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Systolic_Peak{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.001"
                value={formData.Systolic_Peak}
                onChange={(e) =>
                  handleInputChange("Systolic_Peak", e.target.value)
                }
                placeholder="0.921"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
            <div>
              <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
                Diastolic_Peak{" "}
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                  float
                </span>
              </label>
              <input
                type="number"
                step="0.001"
                value={formData.Diastolic_Peak}
                onChange={(e) =>
                  handleInputChange("Diastolic_Peak", e.target.value)
                }
                placeholder="0.612"
                className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] flex items-center gap-2 mb-1">
              PPG_Signal{" "}
              <span className="text-[9px] px-1.5 py-0.5 rounded bg-blue-500/10 text-blue-300">
                float
              </span>
              <span className="text-[9px] text-[#3d4f6a] ml-2">
                single numeric value
              </span>
            </label>
            <input
              type="number"
              step="0.01"
              value={formData.PPG_Signal}
              onChange={(e) => handleInputChange("PPG_Signal", e.target.value)}
              placeholder="0.85"
              className="w-full bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-sm text-[#e2e8f8] font-mono focus:border-blue-500/45 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap gap-3 mt-6">
            <button
              onClick={handleSend}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-500 text-white text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
              ) : (
                <Send size={14} />
              )}
              Predict
            </button>
            <button
              onClick={fillDemo}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent border border-[rgba(80,140,255,0.1)] text-[#7d90b0] text-sm font-medium hover:bg-[#171e2e] hover:text-[#e2e8f8] transition-all"
            >
              <Edit2 size={14} /> Fill Demo Values
            </button>
            <button
              onClick={clearForm}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent border border-[rgba(80,140,255,0.1)] text-[#7d90b0] text-sm font-medium hover:bg-[#171e2e] hover:text-[#e2e8f8] transition-all"
            >
              <Trash2 size={14} /> Clear
            </button>
          </div>
        </div>
      </div>

      {/* Prediction Result */}
      {prediction && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#111620] border border-[rgba(80,140,255,0.1)] rounded-xl p-6"
        >
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="text-center">
              <div className="font-syne text-6xl font-extrabold tracking-tighter bg-gradient-to-r from-[#e2e8f8] to-emerald-400 bg-clip-text text-transparent">
                {prediction.value}
              </div>
              <div className="font-mono text-xs text-[#3d4f6a] mt-1">
                mg / dL
              </div>
            </div>
            <div className="w-px h-16 bg-[rgba(80,140,255,0.1)] hidden md:block" />
            <div className="flex-1 w-full">
              <div className="font-mono text-[10px] uppercase tracking-wider text-[#3d4f6a] mb-2">
                Estimated Blood Glucose
              </div>
              <div className="h-1.5 bg-[#07090f] rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${prediction.bar}%` }}
                  transition={{ duration: 0.8, ease: "easeOut" }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-blue-500"
                />
              </div>
              <div className="font-mono text-[11px] text-[#3d4f6a] mt-1.5">
                {prediction.value} mg/dL
              </div>
              <div
                className={`inline-flex items-center gap-1.5 mt-3 px-3 py-1.5 rounded-full text-[11px] font-mono ${prediction.cls}`}
              >
                {prediction.label}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Response Panel */}
      <div className="bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-xl overflow-hidden">
        <div className="flex items-center gap-3 px-5 py-3 bg-[#111620] border-b border-[rgba(80,140,255,0.1)]">
          <span
            className={`font-mono text-[11px] px-2.5 py-1 rounded-md ${
              status.code === 200
                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                : status.code
                  ? "bg-red-500/10 text-red-400 border border-red-500/20"
                  : "bg-[#3d4f6a]/30 text-[#3d4f6a] border border-[rgba(80,140,255,0.1)]"
            }`}
          >
            {status.code ? `${status.code} ${status.text}` : status.text}
          </span>
          <span className="flex-1 font-mono text-[11px] text-[#3d4f6a]">
            POST /v1/predict
          </span>
          {status.time && (
            <span className="font-mono text-[11px] text-[#3d4f6a]">
              {status.time}
            </span>
          )}
        </div>
        <div className="p-5 font-mono text-xs text-[#7d90b0] whitespace-pre-wrap max-h-96 overflow-y-auto">
          {response ? (
            <div dangerouslySetInnerHTML={{ __html: formatJSON(response) }} />
          ) : (
            <div className="flex flex-col items-center justify-center py-8 text-[#3d4f6a]">
              <Send size={32} strokeWidth={1.2} />
              <p className="text-xs mt-2">
                Fill in the fields and send the request
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SinglePredictPanel;
