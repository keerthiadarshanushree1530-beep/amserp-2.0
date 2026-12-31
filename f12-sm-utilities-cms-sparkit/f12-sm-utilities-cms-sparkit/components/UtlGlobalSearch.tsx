import { Grid } from "@mui/material";
import React from "react";
import "tailwindcss/tailwind.css";

export default function UtlGlobalSearch({
  children,
  filter,
  className,
}: any) {
  return (
    <>
      {filter && (
        <div className={`tw-global-filter-container ${className ?? ""}`}>
          <Grid container className="w-full max-w-[520px]">
            {children}
          </Grid>
        </div>
      )}
    </>
  );
}
