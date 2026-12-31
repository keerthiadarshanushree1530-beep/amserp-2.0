import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import { Button, IconButton } from "@mui/material";
import CloseIcon from "@mui/icons-material/Close";
import Toolbar from "@mui/material/Toolbar";
import Grid from "@mui/material/Grid";
import AppBar from "@mui/material/AppBar";
import { ModalProps } from "@/interface/utl";
import UtlButton from "./UtlButton";

const UtlModal = (props: ModalProps) => {
  let closeBtn = null;

  if (props.closeText) {
    closeBtn = (
      <Button
        variant="outlined"
        onClick={() => props.handleClose!()}
        sx={{
          textTransform: "none",
          fontWeight: 700,
          fontSize: "13px",
          borderRadius: "10px",
          px: 2.5,
          py: 0.75,
          color: "var(--modal-cancel-text)",
          backgroundColor: "var(--modal-cancel-bg)",
          borderColor: "var(--modal-cancel-border)",
          "&:hover": {
            filter: "brightness(0.96)",
            borderColor: "var(--modal-cancel-border)",
          },
        }}
      >
        {props.closeText}
      </Button>
    );
  }

  let okBtn = null;
  if (props.okText) {
    okBtn = (
      <UtlButton
        className="!mr-2"
        onClick={() =>
          props.handleOK ? props.handleOK() : props.handleClose!()
        }
        title={props.okText}
        isForm={true}
      />
    );
  }

  return (
    <Dialog
      open={props.open}
      onClose={() => {}}
      aria-labelledby="alert-dialog-title"
      aria-describedby="alert-dialog-description"
      fullWidth
      maxWidth={props.width ? props.width : "md"}
      slotProps={{
        backdrop: {
          sx: {
            backgroundColor: "rgba(15, 23, 42, 0.45)",
            backdropFilter: "blur(3px)",
          },
        },
      }}
      PaperProps={{
        style: {
          borderRadius: 18,
          minHeight: 70,
          color: "var(--app-text)",
          backgroundColor: props?.isTransperantBackground ? "transparent" : "var(--app-bg)",
          background: props?.isTransperantBackground
            ? "transparent"
            : "var(--modal-bg)",
          border: props?.isTransperantBackground
            ? "none"
            : "1px solid var(--card-border)",
          boxShadow: props?.isTransperantBackground
            ? "none"
            : "0 24px 64px -12px rgba(79, 70, 229, 0.28)",
        },
      }}
    >
      <AppBar
        position="static"
        color="default"
        elevation={0}
        sx={{
          borderBottom: "1px solid rgba(99, 102, 241, 0.22)",
          background:
            "linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #C026D3 100%)",
        }}
      >
        <Toolbar className={`!min-h-12`}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={10} sm={11}>
              <h3
                className={`text-left text-[17px] font-bold text-white ${
                  props.subTitle ? "pt-[8px]" : ""
                }`}
              >
                {props.modalTitle}
              </h3>
              {props?.subTitle && (
                <p className="text-[11px] text-indigo-100 pb-[8px] mt-[0px]">
                  {props?.subTitle}
                </p>
              )}
            </Grid>
            <Grid item xs={2} sm={1}>
              <IconButton
                onClick={props.handleClose}
                style={{ float: "right", color: "#FFFFFF" }}
              >
                <CloseIcon />
              </IconButton>
            </Grid>
          </Grid>
        </Toolbar>
      </AppBar>
      <div
        className={props.okText ? "p-[28px]" : "p-2"}
        style={{ color: "var(--app-text)" }}
      >
        {props.modalBody}
      </div>
      {(closeBtn || okBtn) && (
        <DialogActions
          style={{
            padding: "12px 24px 18px 24px",
            borderTop: "1px solid rgba(99, 102, 241, 0.14)",
          }}
        >
          {closeBtn}
          {okBtn}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default UtlModal;
