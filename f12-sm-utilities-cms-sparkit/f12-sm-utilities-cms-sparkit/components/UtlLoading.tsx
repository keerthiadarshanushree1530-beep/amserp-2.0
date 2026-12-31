import React from "react";

export default function UtlLoading() {
  return (
    <div className="flex space-x-2.5 justify-center items-center py-6">
      <span className="sr-only">Loading...</span>
      <div className="h-3.5 w-3.5 bg-indigo-400 rounded-full animate-bounce [animation-delay:-0.3s] shadow-[0_0_12px_rgba(129,140,248,0.8)]"></div>
      <div className="h-3.5 w-3.5 bg-violet-400 rounded-full animate-bounce [animation-delay:-0.15s] shadow-[0_0_12px_rgba(167,139,250,0.8)]"></div>
      <div className="h-3.5 w-3.5 bg-pink-400 rounded-full animate-bounce shadow-[0_0_12px_rgba(244,114,182,0.8)]"></div>
    </div>
  );
}
