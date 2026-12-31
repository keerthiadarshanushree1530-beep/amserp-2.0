import { Folder, Refresh } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import React from "react";

export default function UtlNoData({ handleApi }: { handleApi: () => void }) {
  return (
    <div className="overflow-hidden flex flex-col items-center justify-center h-[58vh] text-center p-6 cosmic-glass">
      <img
        src={`${process.env.BASE_URL}/images/no-data.png`}
        alt="No data"
        className="w-40 sm:w-52 mb-5 opacity-85 drop-shadow-[0_10px_30px_rgba(99,102,241,0.3)]"
      />
      <p
        className="text-xl sm:text-2xl font-bold flex items-center mb-2"
        style={{ color: "var(--app-text)" }}
      >
        <span>There is No Data</span>
        <Folder className="inline-block ml-2 text-indigo-500" />
      </p>
      <p
        className="text-sm mb-5 max-w-md font-medium"
        style={{ color: "var(--app-text-subtle)" }}
      >
        No records matched this view yet. Try refreshing or adding a new entry.
      </p>
      <IconButton
        onClick={handleApi}
        sx={{
          background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
          color: "#fff",
          p: 1.5,
          boxShadow: "0 8px 24px -4px rgba(79, 70, 229, 0.45)",
          "&:hover": {
            background: "linear-gradient(135deg, #4338CA 0%, #6D28D9 100%)",
          },
        }}
      >
        <Refresh className="text-white transition-transform duration-500 hover:rotate-180" />
      </IconButton>
    </div>
  );
}
