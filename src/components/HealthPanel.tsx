// src/components/HealthPanel.tsx
import React, { useState } from "react";
import { motion } from "framer-motion";
import { Heart, Send } from "lucide-react";
import { checkHealth } from "../api/api";
import { formatJSON } from "../utils/helpers";

// Types
interface HealthPanelProps {
  baseUrl: string;
  showToast: (message: string, duration?: number) => void;
}

interface ResponseData {
  [key: string]: unknown;
  error?: string;
}

interface StatusState {
  code: number | null;
  text: string;
  time: string | null;
}

const HealthPanel: React.FC<HealthPanelProps> = ({ baseUrl, showToast }) => {
  const [response, setResponse] = useState<ResponseData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [status, setStatus] = useState<StatusState>({
    code: null,
    text: "—",
    time: null,
  });

  const handleSend = async (): Promise<void> => {
    setLoading(true);
    const startTime = Date.now();
    try {
      const res = await checkHealth(baseUrl);
      const time = Date.now() - startTime;
      const data = (await res.json()) as ResponseData;
      setStatus({ code: res.status, text: res.statusText, time: `${time}ms` });
      setResponse(data);
    } catch (err) {
      const error = err as Error;
      setStatus({ code: null, text: "Network Error", time: null });
      setResponse({ error: error.message });
      showToast("Failed to connect to server");
    } finally {
      setLoading(false);
    }
  };

  const getStatusClassName = (): string => {
    if (status.code === 200) {
      return "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20";
    }
    if (status.code) {
      return "bg-red-500/10 text-red-400 border border-red-500/20";
    }
    return "bg-[#3d4f6a]/30 text-[#3d4f6a] border border-[rgba(80,140,255,0.1)]";
  };

  const getStatusText = (): string => {
    if (status.code) {
      return `${status.code} ${status.text}`;
    }
    return status.text;
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#111620] border border-[rgba(80,140,255,0.1)] rounded-xl overflow-hidden relative">
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-blue-500 to-transparent" />
        <div className="flex items-center gap-3 p-5 border-b border-[rgba(80,140,255,0.1)]">
          <div className="w-9 h-9 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <Heart size={18} />
          </div>
          <div>
            <h3 className="font-syne text-sm font-bold text-[#e2e8f8]">
              Health Check
            </h3>
            <p className="text-xs text-[#3d4f6a] font-mono">
              GET /health — liveness and resolved model path
            </p>
          </div>
        </div>
        <div className="p-6">
          <p className="text-sm text-[#7d90b0] mb-5">
            This endpoint returns the service liveness status and the resolved
            path of the loaded model file. No body is required.
          </p>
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
            Send Request
          </button>
        </div>
      </div>

      {/* Response Panel */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="bg-[#0d1119] border border-[rgba(80,140,255,0.1)] rounded-xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-5 py-3 bg-[#111620] border-b border-[rgba(80,140,255,0.1)]">
          <span
            className={`font-mono text-[11px] px-2.5 py-1 rounded-md ${getStatusClassName()}`}
          >
            {getStatusText()}
          </span>
          <span className="flex-1 font-mono text-[11px] text-[#3d4f6a]">
            Response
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
              <Heart size={32} strokeWidth={1.2} />
              <p className="text-xs mt-2">Send a request to see the response</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default HealthPanel;
