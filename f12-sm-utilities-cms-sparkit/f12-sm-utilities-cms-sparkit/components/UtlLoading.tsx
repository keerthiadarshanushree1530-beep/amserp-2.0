import React from "react";

export default function UtlLoading() {
  return (
    <div className="flex space-x-2.5 justify-center items-center py-6">
      <span className="sr-only">Loading...</span>
      <div className="h-3.5 w-3.5 bg-indigo-600 rounded-full animate-bounce [animation-delay:-0.3s] shadow-[0_0_12px_rgba(79,70,229,0.55)]"></div>
      <div className="h-3.5 w-3.5 bg-violet-600 rounded-full animate-bounce [animation-delay:-0.15s] shadow-[0_0_12px_rgba(124,58,237,0.55)]"></div>
      <div className="h-3.5 w-3.5 bg-pink-600 rounded-full animate-bounce shadow-[0_0_12px_rgba(219,39,119,0.55)]"></div>
    </div>
  );
}
