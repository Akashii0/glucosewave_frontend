// src/components/Toast.jsx
import React from "react";
import { motion, AnimatePresence } from "framer-motion";

const Toast = ({ message, isVisible }) => {
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 50 }}
          transition={{ duration: 0.2 }}
          className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50"
        >
          <div className="bg-[#171e2e] border border-[rgba(80,140,255,0.22)] rounded-lg px-5 py-2.5 font-mono text-xs text-[#e2e8f8] shadow-lg">
            {message}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default Toast;
