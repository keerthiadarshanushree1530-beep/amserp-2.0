import { Folder, RoomPreferences } from "@mui/icons-material";
import { Button } from "@mui/material";
import React from "react";

export default function UtlNoDataNonList({
  title,
  description,
  isButton,
  Icon,
  handleOpen,
}: {
  title: string;
  description: string;
  isButton: boolean;
  Icon: any;
  handleOpen: () => void;
}) {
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
        <span>{title ? title : "There is No Data"}</span>
        {Icon ? (
          <Icon className="inline-block ml-2 text-indigo-500" />
        ) : (
          <Folder className="inline-block ml-2 text-indigo-500" />
        )}
      </p>
      <p
        className="text-sm mb-5 max-w-md font-medium"
        style={{ color: "var(--app-text-subtle)" }}
      >
        {description
          ? description
          : "This page currently contains no data. Select a filter or refresh."}
      </p>
      {isButton && (
        <Button
          sx={{
            textTransform: "none",
            background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
            color: "#fff",
            px: 2.5,
            py: 1.1,
            borderRadius: "12px",
            boxShadow: "0 8px 24px -4px rgba(79, 70, 229, 0.45)",
          }}
          onClick={handleOpen}
        >
          <RoomPreferences className="!text-white mr-2" />
          Select Class & Division
        </Button>
      )}
    </div>
  );
}
