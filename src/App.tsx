// src/App.tsx
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Sidebar from "./components/Sidebar";
import Topbar from "./components/Topbar";
import HealthPanel from "./components/HealthPanel";
import SinglePredictPanel from "./components/SinglePredictPanel";
import BatchPredictPanel from "./components/BatchPredictPanel";
import Toast from "./components/Toast";
import { checkHealth as checkHealthAPI } from "./api/api";

// Types
type ViewType = "health" | "single" | "batch";

interface HealthStatus {
  status: "ok" | "error" | "unknown";
  message: string;
  dotClass: "ok" | "err" | "";
}

interface ToastState {
  message: string;
  show: boolean;
}

const App: React.FC = () => {
  const [activeView, setActiveView] = useState<ViewType>("single");
  const [baseUrl, setBaseUrl] = useState<string>("http://localhost:8000");
  const [healthStatus, setHealthStatus] = useState<HealthStatus>({
    status: "unknown",
    message: "—",
    dotClass: "",
  });
  const [toast, setToast] = useState<ToastState>({ message: "", show: false });

  useEffect(() => {
    // Auto-check health on mount
    handleHealthCheck();
  }, [baseUrl]);

  const handleHealthCheck = async (): Promise<void> => {
    try {
      const res = await checkHealthAPI(baseUrl);
      setHealthStatus({
        status: "ok",
        message: res.ok ? "Service Online" : "Service error",
        dotClass: res.ok ? "ok" : "err",
      });
    } catch (err) {
      setHealthStatus({
        status: "error",
        message: "Unreachable",
        dotClass: "err",
      });
    }
  };

  const showToast = (message: string, duration: number = 2500): void => {
    setToast({ message, show: true });
    setTimeout(() => setToast({ message: "", show: false }), duration);
  };

  return (
    <div className="relative min-h-screen">
      {/* Background Grid & Glows */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 32 32\' width=\'32\' height=\'32\' fill=\'none\'%3E%3Cpath fill=\'%233b82f6\' fill-opacity=\'0.025\' d=\'M0 .5H32V32H0z\'/%3E%3C/svg%3E')] bg-repeat" />
        <div className="absolute top-[-150px] left-[-180px] w-[500px] h-[500px] rounded-full bg-[#1a3d8a] filter blur-[110px] opacity-20" />
        <div className="absolute bottom-0 right-[-100px] w-[360px] h-[360px] rounded-full bg-[#064d34] filter blur-[110px] opacity-20" />
      </div>

      {/* Fixed Sidebar */}
      <Sidebar
        activeView={activeView}
        setActiveView={setActiveView}
        healthStatus={healthStatus}
        onHealthCheck={handleHealthCheck}
      />

      {/* Main Content Area - offset by sidebar width */}
      <div className="ml-64 flex flex-col min-h-screen">
        <Topbar
          activeView={activeView}
          baseUrl={baseUrl}
          setBaseUrl={setBaseUrl}
        />
        <main className="flex-1 overflow-y-auto p-6 md:p-8">
          <AnimatePresence mode="wait">
            {activeView === "health" && (
              <motion.div
                key="health"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <HealthPanel baseUrl={baseUrl} showToast={showToast} />
              </motion.div>
            )}
            {activeView === "single" && (
              <motion.div
                key="single"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <SinglePredictPanel baseUrl={baseUrl} showToast={showToast} />
              </motion.div>
            )}
            {activeView === "batch" && (
              <motion.div
                key="batch"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
              >
                <BatchPredictPanel baseUrl={baseUrl} showToast={showToast} />
              </motion.div>
            )}
          </AnimatePresence>
        </main>
      </div>

      <Toast message={toast.message} isVisible={toast.show} />
    </div>
  );
};

export default App;
