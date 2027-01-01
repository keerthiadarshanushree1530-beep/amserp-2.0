import { Folder, Refresh } from "@mui/icons-material";
import { IconButton } from "@mui/material";
import React from "react";

export default function UtlNoData({ handleApi }: { handleApi: () => void }) {
  return (
    <div className="overflow-hidden flex flex-col items-center justify-center h-[58vh] text-center p-6 cosmic-glass">
      <img
        src={`${process.env.BASE_URL}/images/no-data.png`}
        alt="No data"
        className="w-40 sm:w-52 mb-5 opacity-85 drop-shadow-[0_10px_30px_rgba(5,150,105,0.22)]"
      />
      <p
        className="text-xl sm:text-2xl font-bold flex items-center mb-2"
        style={{ color: "var(--app-text)" }}
      >
        <span>There is No Data</span>
        <Folder className="inline-block ml-2 text-emerald-600" />
      </p>
      <p
        className="text-sm mb-5 max-w-md font-medium"
        style={{ color: "var(--app-text-muted)" }}
      >
        No records matched this view yet. Try refreshing or adding a new entry.
      </p>
      <IconButton
        onClick={handleApi}
        sx={{
          background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
          color: "#fff",
          p: 1.5,
          boxShadow: "0 8px 24px -4px rgba(5, 150, 105, 0.45)",
          "&:hover": {
            background: "linear-gradient(135deg, #047857 0%, #065F46 100%)",
          },
        }}
      >
        <Refresh className="text-white transition-transform duration-500 hover:rotate-180" />
      </IconButton>
    </div>
  );
}
