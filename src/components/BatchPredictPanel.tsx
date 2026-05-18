// src/components/BatchPredictPanel.jsx
import React, { useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  Plus,
  Send,
  Trash2,
  ChevronDown,
  ChevronUp,
  X,
} from "lucide-react";
import { predictBatch } from "../api/api.ts";
import { formatJSON, classifyGlucose } from "../utils/helpers.ts";

const BatchRow = ({
  id,
  data,
  index,
  onUpdate,
  onRemove,
  isOpen,
  onToggle,
}) => {
  const computeBMI = (height, weight) => {
    if (height && weight && parseFloat(height) > 0 && parseFloat(weight) > 0) {
      return (parseFloat(weight) / (parseFloat(height) / 100) ** 2).toFixed(2);
    }
    return "";
  };

  const handleChange = (field, value) => {
    let newData = { ...data, [field]: value };
    if (field === "Height" || field === "Weight") {
      const bmi = computeBMI(
        field === "Height" ? value : data.Height,
        field === "Weight" ? value : data.Weight,
      );
      newData.BMI = bmi;
    }
    onUpdate(id, newData);
  };

  const getTitle = () => {
    return `${data.Gender || "?"}, ${data.Age ? data.Age + " yrs" : "?"}`;
  };

  return (
    <div className="bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-lg overflow-hidden hover:border-[rgba(80,140,255,0.22)] transition-all">
      <div
        className="flex items-center gap-3 px-4 py-3 cursor-pointer border-b border-[rgba(80,140,255,0.1)]"
        onClick={onToggle}
      >
        <span className="font-mono text-[10px] text-[#3d4f6a] bg-[#111620] border border-[rgba(80,140,255,0.1)] px-2 py-0.5 rounded">
          Record {index}
        </span>
        <span className="font-mono text-xs text-[#7d90b0] flex-1">
          {getTitle()}
        </span>
        <button
          onClick={(e) => {
            e.stopPropagation();
            onRemove(id);
          }}
          className="p-1 rounded hover:bg-red-500/10 text-[#3d4f6a] hover:text-red-400 transition-colors"
        >
          <X size={14} />
        </button>
        {isOpen ? (
          <ChevronUp size={14} className="text-[#3d4f6a]" />
        ) : (
          <ChevronDown size={14} className="text-[#3d4f6a]" />
        )}
      </div>
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="overflow-hidden"
          >
            <div className="p-4 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Gender
                  </label>
                  <select
                    value={data.Gender}
                    onChange={(e) => handleChange("Gender", e.target.value)}
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  >
                    <option>Male</option>
                    <option>Female</option>
                  </select>
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Age
                  </label>
                  <input
                    type="number"
                    value={data.Age}
                    onChange={(e) => handleChange("Age", e.target.value)}
                    placeholder="35"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Index
                  </label>
                  <input
                    type="number"
                    value={data.index}
                    onChange={(e) => handleChange("index", e.target.value)}
                    placeholder={index}
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Height (cm)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={data.Height}
                    onChange={(e) => handleChange("Height", e.target.value)}
                    placeholder="172.0"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Weight (kg)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={data.Weight}
                    onChange={(e) => handleChange("Weight", e.target.value)}
                    placeholder="75.0"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    BMI
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={data.BMI}
                    readOnly
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#3d4f6a] cursor-not-allowed"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Heart_Rate
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    value={data.Heart_Rate}
                    onChange={(e) => handleChange("Heart_Rate", e.target.value)}
                    placeholder="72.0"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Pulse_Area
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={data.Pulse_Area}
                    onChange={(e) => handleChange("Pulse_Area", e.target.value)}
                    placeholder="0.843"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Peak_Diff
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={data.Peak_Diff}
                    onChange={(e) => handleChange("Peak_Diff", e.target.value)}
                    placeholder="0.312"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Systolic_Peak
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={data.Systolic_Peak}
                    onChange={(e) =>
                      handleChange("Systolic_Peak", e.target.value)
                    }
                    placeholder="0.921"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
                <div>
                  <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                    Diastolic_Peak
                  </label>
                  <input
                    type="number"
                    step="0.001"
                    value={data.Diastolic_Peak}
                    onChange={(e) =>
                      handleChange("Diastolic_Peak", e.target.value)
                    }
                    placeholder="0.612"
                    className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8]"
                  />
                </div>
              </div>
              <div>
                <label className="font-mono text-[10px] uppercase text-[#3d4f6a] block mb-1">
                  PPG_Signal (comma-separated)
                </label>
                <textarea
                  rows="2"
                  value={data.PPG_Signal}
                  onChange={(e) => handleChange("PPG_Signal", e.target.value)}
                  placeholder="0.12, 0.45, 0.91 ..."
                  className="w-full bg-[#07090f] border border-[rgba(80,140,255,0.1)] rounded-lg px-3 py-2 text-xs font-mono text-[#e2e8f8] resize-y"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const BatchPredictPanel = ({ baseUrl, showToast }) => {
  const [rows, setRows] = useState([]);
  const [nextId, setNextId] = useState(3);
  const [openRows, setOpenRows] = useState(new Set());
  const [response, setResponse] = useState(null);
  const [batchResults, setBatchResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ code: null, text: "—", time: null });

  const createEmptyRow = (id, indexNum) => ({
    id,
    indexNum,
    data: {
      Gender: "Male",
      Age: "",
      Height: "",
      Weight: "",
      BMI: "",
      index: indexNum.toString(),
      Heart_Rate: "",
      Pulse_Area: "",
      Peak_Diff: "",
      Systolic_Peak: "",
      Diastolic_Peak: "",
      PPG_Signal: "",
    },
  });

  const addRow = () => {
    const newId = Date.now();
    const newRow = createEmptyRow(newId, rows.length + 1);
    setRows([...rows, newRow]);
    setOpenRows(new Set([...openRows, newId]));
    setNextId(nextId + 1);
  };

  const removeRow = (id) => {
    setRows(rows.filter((row) => row.id !== id));
    setOpenRows((prev) => {
      const newSet = new Set(prev);
      newSet.delete(id);
      return newSet;
    });
  };

  const updateRowData = (id, newData) => {
    setRows(
      rows.map((row) => (row.id === id ? { ...row, data: newData } : row)),
    );
  };

  const toggleRow = (id) => {
    setOpenRows((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(id)) newSet.delete(id);
      else newSet.add(id);
      return newSet;
    });
  };

  const clearAll = () => {
    setRows([]);
    setOpenRows(new Set());
    setResponse(null);
    setBatchResults(null);
    setStatus({ code: null, text: "—", time: null });
    addRow(); // Add one default row
  };

  const sendBatch = async () => {
    if (rows.length === 0) {
      showToast("Add at least one record");
      return;
    }

    const payloadRows = rows.map((row) => {
      const ppgArray = row.data.PPG_Signal.trim()
        ? row.data.PPG_Signal.split(",")
            .map((v) => parseFloat(v.trim()))
            .filter((v) => !isNaN(v))
        : [];
      return {
        Gender: row.data.Gender,
        Age: parseInt(row.data.Age) || 0,
        Height: parseFloat(row.data.Height) || 0,
        Weight: parseFloat(row.data.Weight) || 0,
        BMI: row.data.BMI ? parseFloat(row.data.BMI) : 0,
        Peak_Diff: parseFloat(row.data.Peak_Diff) || 0,
        index: parseInt(row.data.index) || 0,
        PPG_Signal: ppgArray,
        Heart_Rate: parseFloat(row.data.Heart_Rate) || 0,
        Pulse_Area: parseFloat(row.data.Pulse_Area) || 0,
        Systolic_Peak: parseFloat(row.data.Systolic_Peak) || 0,
        Diastolic_Peak: parseFloat(row.data.Diastolic_Peak) || 0,
      };
    });

    setLoading(true);
    const startTime = Date.now();
    try {
      const res = await predictBatch(baseUrl, { rows: payloadRows });
      const time = Date.now() - startTime;
      const data = await res.json();
      setStatus({ code: res.status, text: res.statusText, time: `${time}ms` });
      setResponse(data);
      if (res.ok && Array.isArray(data.glucose_level)) {
        const results = data.glucose_level.map((val) => ({
          value: val.toFixed(1),
          ...classifyGlucose(val),
        }));
        setBatchResults(results);
      } else {
        setBatchResults(null);
      }
    } catch (err) {
      setStatus({ code: null, text: "Network Error", time: null });
      setResponse({ error: err.message });
      setBatchResults(null);
      showToast("Failed to send batch request");
    } finally {
      setLoading(false);
    }
  };

  // Initialize with 2 rows
  React.useEffect(() => {
    if (rows.length === 0) {
      const initialRows = [
        createEmptyRow(Date.now(), 1),
        createEmptyRow(Date.now() + 1, 2),
      ];
      setRows(initialRows);
      setOpenRows(new Set(initialRows.map((r) => r.id)));
    }
  }, []);

  return (
    <div className="space-y-6">
      <div className="bg-[#111620] border border-[rgba(80,140,255,0.1)] rounded-xl overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
        <div className="flex items-center gap-3 p-5 border-b border-[rgba(80,140,255,0.1)]">
          <div className="w-9 h-9 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
            <Layers size={18} />
          </div>
          <div>
            <h3 className="font-syne text-sm font-bold text-[#e2e8f8]">
              Batch Predict
            </h3>
            <p className="text-xs text-[#3d4f6a] font-mono">
              POST /v1/predict_batch — multiple records in one request
            </p>
          </div>
        </div>
        <div className="p-6">
          <div className="space-y-3">
            {rows.map((row, idx) => (
              <BatchRow
                key={row.id}
                id={row.id}
                data={row.data}
                index={idx + 1}
                onUpdate={updateRowData}
                onRemove={removeRow}
                isOpen={openRows.has(row.id)}
                onToggle={() => toggleRow(row.id)}
              />
            ))}
          </div>
          <button
            onClick={addRow}
            className="w-full mt-4 py-3 rounded-lg border border-dashed border-emerald-500/25 bg-emerald-500/5 text-emerald-400 text-sm font-medium flex items-center justify-center gap-2 hover:bg-emerald-500/10 hover:border-emerald-500/45 transition-all"
          >
            <Plus size={14} /> Add Record
          </button>
          <div className="flex gap-3 mt-6">
            <button
              onClick={sendBatch}
              disabled={loading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-blue-500 text-white text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin-slow" />
              ) : (
                <Send size={14} />
              )}
              Send to /v1/predict_batch
            </button>
            <button
              onClick={clearAll}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-transparent border border-[rgba(80,140,255,0.1)] text-[#7d90b0] text-sm font-medium hover:bg-[#171e2e] hover:text-[#e2e8f8] transition-all"
            >
              <Trash2 size={14} /> Clear All
            </button>
          </div>
        </div>
      </div>

      {/* Batch Results Table */}
      {batchResults && batchResults.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#111620] border border-[rgba(80,140,255,0.1)] rounded-xl overflow-hidden"
        >
          <div className="flex items-center gap-3 px-5 py-3 bg-[#0d1119] border-b border-[rgba(80,140,255,0.1)]">
            <span className="font-mono text-[11px] text-[#3d4f6a]">
              Batch Results
            </span>
            <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              {batchResults.length} results
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full font-mono text-xs">
              <thead className="text-left border-b border-[rgba(80,140,255,0.1)]">
                <tr>
                  <th className="px-4 py-3 text-[10px] uppercase tracking-wider text-[#3d4f6a]">
                    #
                  </th>
                  <th className="px-4 py-3 text-[10px] uppercase tracking-wider text-[#3d4f6a]">
                    glucose_level
                  </th>
                  <th className="px-4 py-3 text-[10px] uppercase tracking-wider text-[#3d4f6a]">
                    mg/dL range
                  </th>
                  <th className="px-4 py-3 text-[10px] uppercase tracking-wider text-[#3d4f6a]">
                    Classification
                  </th>
                </tr>
              </thead>
              <tbody>
                {batchResults.map((result, idx) => (
                  <tr
                    key={idx}
                    className="border-b border-[rgba(80,140,255,0.06)] hover:bg-blue-500/5"
                  >
                    <td className="px-4 py-3 text-[#3d4f6a]">{idx + 1}</td>
                    <td className="px-4 py-3 text-emerald-400 font-medium">
                      {result.value}
                    </td>
                    <td className="px-4 py-3 text-[#7d90b0]">
                      {result.value} mg/dL
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex px-2 py-1 rounded-full text-[10px] font-mono ${result.cls}`}
                      >
                        {result.label}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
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
            POST /v1/predict_batch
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
              <Layers size={32} strokeWidth={1.2} />
              <p className="text-xs mt-2">
                Add records and send the batch request
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BatchPredictPanel;
