// src/components/Sidebar.tsx
import React from "react";
import { Activity, Layers, Zap } from "lucide-react";

// Types
type ViewType = "health" | "single" | "batch";

interface HealthStatus {
  status: "ok" | "error" | "unknown";
  message: string;
  dotClass: "ok" | "err" | "";
}

interface SidebarProps {
  activeView: ViewType;
  setActiveView: (view: ViewType) => void;
  healthStatus: HealthStatus;
  onHealthCheck: () => void;
}

interface NavItem {
  id: ViewType;
  label: string;
  icon: React.ComponentType<{ size?: number; strokeWidth?: number }>;
  // method: "GET" | "POST";
  methodColor: string;
}

const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  setActiveView,
  healthStatus,
  onHealthCheck,
}) => {
  const navItems: NavItem[] = [
    {
      id: "health",
      label: "Health Check",
      icon: Activity,
      // method: "GET",
      methodColor: "emerald-400",
    },
    {
      id: "single",
      label: "Single Predict",
      icon: Zap,
      // method: "POST",
      methodColor: "blue-400",
    },
    {
      id: "batch",
      label: "Batch Predict",
      icon: Layers,
      // method: "POST",
      methodColor: "purple-400",
    },
  ];

  const getDotColorClass = (): string => {
    switch (healthStatus.dotClass) {
      case "ok":
        return "bg-emerald-400";
      case "err":
        return "bg-red-500";
      default:
        return "bg-[#3d4f6a]";
    }
  };

  const getStatusBadgeText = (): string => {
    switch (healthStatus.status) {
      case "ok":
        return "200";
      case "error":
        return "ERR";
      default:
        return "—";
    }
  };

  return (
    <aside className="w-64 bg-[#0d1119] border-r border-[rgba(80,140,255,0.1)] flex flex-col h-screen fixed top-0 overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 h-18 border-b border-[rgba(80,140,255,0.1)]">
        <div className="w-2 h-2 bg-emerald-400 rounded-full animate-blink" />
        <span className="font-syne text-lg font-extrabold tracking-tight text-[#e2e8f8]">
          GlucoWave
        </span>
      </div>

      {/* Navigation */}
      <div className="flex-1 py-6">
        <div className="px-4 pb-2">
          <div className="font-mono text-sm tracking-wider text-[#3d4f6a] uppercase px-2 mb-2">
            Endpoints
          </div>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveView(item.id)}
                className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all mb-1 ${
                  isActive
                    ? `bg-[rgba(59,130,246,0.12)] text-${item.methodColor} border border-[rgba(59,130,246,0.25)]`
                    : `text-[#7d90b0] hover:bg-[rgba(59,130,246,0.07)] hover:text-[#e2e8f8] border border-transparent`
                }`}
              >
                <Icon size={15} strokeWidth={1.8} />
                <span className="flex-1 text-left">{item.label}</span>
                {/* <span
                  className={`font-mono text-[9px] px-2 py-0.5 rounded ${
                    item.method === "GET"
                      ? "bg-emerald-500/10 text-emerald-400"
                      : "bg-blue-500/10 text-blue-400"
                  }`}
                >
                  {item.method}
                </span> */}
              </button>
            );
          })}
        </div>

        {/* Schema Info */}
        <div className="mt-6 px-4">
          <div className="font-mono text-sm tracking-wider text-[#3d4f6a] uppercase px-2 mb-2">
            Schema
          </div>
          <div className="px-2 font-mono text-[12px] text-[#3d4f6a] leading-relaxed">
            <span className="text-blue-300">Gender</span> ·{" "}
            <span className="text-blue-300">Age</span> ·{" "}
            <span className="text-blue-300">Height</span>
            <br />
            <span className="text-blue-300">Weight</span> ·{" "}
            <span className="text-blue-300">BMI</span> ·{" "}
            <span className="text-blue-300">Peak_Diff</span>
            <br />
            <span className="text-blue-300">index</span>
            <br />
            <span className="text-emerald-400">PPG_Signal</span> ·{" "}
            <span className="text-emerald-400">Heart_Rate</span>
            <br />
            <span className="text-emerald-400">Pulse_Area</span> ·{" "}
            <span className="text-emerald-400">Systolic_Peak</span>
            <br />
            <span className="text-emerald-400">Diastolic_Peak</span>
          </div>
        </div>
      </div>

      {/* Health Status */}
      <div className="p-4 border-t border-[rgba(80,140,255,0.1)]">
        <div
          onClick={onHealthCheck}
          className="flex items-center gap-2 p-2 rounded-lg bg-[#111620] border border-[rgba(80,140,255,0.1)] cursor-pointer hover:border-[rgba(80,140,255,0.22)] transition-colors"
        >
          <div className={`w-1.5 h-1.5 rounded-full ${getDotColorClass()}`} />
          <span className="font-mono text-[11px] text-[#7d90b0] flex-1">
            {healthStatus.message}
          </span>
          <span className="font-mono text-[10px] text-[#3d4f6a]">
            {getStatusBadgeText()}
          </span>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;
