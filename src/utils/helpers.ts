// src/utils/helpers.js
export const classifyGlucose = (val) => {
  if (val < 70) return { label: "Low", cls: "cls-low", bar: 15 };
  if (val <= 99)
    return {
      label: "Normal",
      cls: "cls-normal",
      bar: Math.round(((val - 70) / 29) * 40 + 10),
    };
  if (val <= 125)
    return {
      label: "Elevated",
      cls: "cls-elevated",
      bar: Math.round(((val - 99) / 26) * 25 + 50),
    };
  return {
    label: "High",
    cls: "cls-high",
    bar: Math.min(95, Math.round(((val - 125) / 175) * 30 + 75)),
  };
};

export const formatJSON = (obj) => {
  return JSON.stringify(obj, null, 2)
    .replace(/"([^"]+)":/g, '<span class="text-blue-300">"$1"</span>:')
    .replace(/: "([^"]*)"/g, ': <span class="text-emerald-300">"$1"</span>')
    .replace(
      /: ([\d.]+)(?=[,\n\]])/g,
      (m, n) => ': <span class="text-amber-400">' + n + "</span>",
    )
    .replace(/: (true|false)/g, ': <span class="text-purple-400">$1</span>')
    .replace(/: null/g, ': <span class="text-[#3d4f6a]">null</span>');
};
