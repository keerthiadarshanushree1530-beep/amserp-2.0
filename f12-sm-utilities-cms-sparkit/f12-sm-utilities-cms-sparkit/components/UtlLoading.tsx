import React from "react";

export default function UtlLoading() {
  return (
    <div className="flex space-x-2.5 justify-center items-center py-6">
      <span className="sr-only">Loading...</span>
      <div className="h-3.5 w-3.5 bg-emerald-700 rounded-full animate-bounce [animation-delay:-0.3s] shadow-[0_0_12px_rgba(4,120,87,0.45)]"></div>
      <div className="h-3.5 w-3.5 bg-emerald-500 rounded-full animate-bounce [animation-delay:-0.15s] shadow-[0_0_12px_rgba(16,185,129,0.45)]"></div>
      <div className="h-3.5 w-3.5 bg-emerald-300 rounded-full animate-bounce shadow-[0_0_12px_rgba(110,231,183,0.45)]"></div>
    </div>
  );
}
