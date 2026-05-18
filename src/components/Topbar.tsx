// src/components/Topbar.tsx
import React from "react";

// Types
type ViewType = "health" | "single" | "batch";

interface MethodPathInfo {
  method: "GET" | "POST";
  path: string;
  methodClass: string;
}

interface TopbarProps {
  activeView: ViewType;
  baseUrl: string;
  setBaseUrl: (url: string) => void;
}

const Topbar: React.FC<TopbarProps> = ({ activeView, baseUrl, setBaseUrl }) => {
  const getMethodAndPath = (): MethodPathInfo => {
    switch (activeView) {
      case "health":
        return {
          method: "GET",
          path: "/health",
          methodClass:
            "text-emerald-400 border-emerald-500/25 bg-emerald-500/10",
        };
      case "single":
        return {
          method: "POST",
          path: "/v1/predict",
          methodClass: "text-blue-400 border-blue-500/25 bg-blue-500/10",
        };
      case "batch":
        return {
          method: "POST",
          path: "/v1/predict_batch",
          methodClass: "text-blue-400 border-blue-500/25 bg-blue-500/10",
        };
      default:
        return {
          method: "POST",
          path: "/v1/predict",
          methodClass: "",
        };
    }
  };

  const { method, path, methodClass } = getMethodAndPath();

  const handleBaseUrlChange = (
    e: React.ChangeEvent<HTMLInputElement>,
  ): void => {
    setBaseUrl(e.target.value);
  };

  return (
    <div className="sticky w-full glass-topbar border-b border-[rgba(80,140,255,0.1)] px-6 h-18 flex items-center gap-4 top-0 z-10">
      <div className="flex items-center gap-3 flex-1">
        <span
          className={`font-mono text-[11px] font-medium px-2.5 py-1 rounded-md border ${methodClass}`}
        >
          {method}
        </span>
        <span className="font-mono text-xs">
          <span className="text-[#3d4f6a]">{baseUrl}</span>
          <span className="text-[#e2e8f8]">{path}</span>
        </span>
      </div>
      <input
        type="text"
        value={baseUrl}
        onChange={handleBaseUrlChange}
        className="font-mono text-xs bg-[#111620] border border-[rgba(80,140,255,0.1)] rounded-md px-3 py-1.5 text-[#7d90b0] focus:border-[rgba(80,140,255,0.22)] focus:outline-none focus:text-[#e2e8f8] w-56 transition-all"
        placeholder="http://localhost:8000"
      />
    </div>
  );
};

export default Topbar;
