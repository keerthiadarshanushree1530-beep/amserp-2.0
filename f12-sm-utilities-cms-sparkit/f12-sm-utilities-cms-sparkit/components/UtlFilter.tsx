import { Close, Done } from "@mui/icons-material";
import { Button, Grid } from "@mui/material";
import React from "react";
import "tailwindcss/tailwind.css";
import UtlButton from "./UtlButton";

export default function UtlFilter({
  children,
  filter,
  className,
  handleFilter,
  handleApplyFilter,
}: any) {
  return (
    <>
      {filter && (
        <div className={`tw-filter-container ${className ?? ""}`}>
          <Grid container className="w-full max-w-[440px] max-h-[60vh] overflow-y-auto">
            {children}
          </Grid>
          <div className="flex items-center gap-2 mt-2 w-full justify-end">
            <Button
              variant="outlined"
              onClick={handleFilter}
              startIcon={<Close />}
              sx={{
                textTransform: "none",
                fontWeight: 700,
                fontSize: "13px",
                borderRadius: "10px",
                px: 2,
                py: 0.7,
                color: "var(--modal-cancel-text)",
                backgroundColor: "var(--modal-cancel-bg)",
                borderColor: "var(--modal-cancel-border)",
                "&:hover": {
                  filter: "brightness(0.95)",
                  borderColor: "var(--modal-cancel-border)",
                },
              }}
            >
              Close
            </Button>
            <UtlButton
              title="Apply"
              onClick={handleApplyFilter}
              spanClassName="!ml-0"
              isForm={true}
              icon={<Done />}
            />
          </div>
        </div>
      )}
    </>
  );
}
