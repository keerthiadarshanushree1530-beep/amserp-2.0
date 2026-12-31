import React from "react";
import Dialog from "@mui/material/Dialog";
import DialogActions from "@mui/material/DialogActions";
import { IconButton } from "@mui/material";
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
      <UtlButton
        title={props.closeText}
        onClick={() => props.handleClose!()}
        className="!bg-rose-500/20 hover:!bg-rose-500/35 !border !border-rose-400/30 !text-rose-200 !shadow-none"
        isForm={true}
      />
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
      PaperProps={{
        style: {
          borderRadius: 18,
          minHeight: 70,
          color: "#F1F5F9",
          background: props?.isTransperantBackground
            ? "transparent"
            : "linear-gradient(155deg, rgba(18, 24, 44, 0.96) 0%, rgba(10, 14, 28, 0.96) 100%)",
          border: props?.isTransperantBackground
            ? "none"
            : "1px solid rgba(129, 140, 248, 0.25)",
          backdropFilter: props?.isTransperantBackground ? "none" : "blur(26px)",
          boxShadow: props?.isTransperantBackground
            ? "none"
            : "0 24px 64px rgba(0, 0, 0, 0.85)",
        },
      }}
    >
      <AppBar
        position="static"
        color="default"
        elevation={0}
        sx={{
          borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
          background:
            "linear-gradient(90deg, rgba(99, 102, 241, 0.25) 0%, rgba(139, 92, 246, 0.14) 100%)",
        }}
      >
        <Toolbar className={`!min-h-12`}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={10} sm={11}>
              <h3
                className={`text-left text-[17px] font-bold text-slate-100 ${
                  props.subTitle ? "pt-[8px]" : ""
                }`}
              >
                {props.modalTitle}
              </h3>
              {props?.subTitle && (
                <p className="text-[11px] text-slate-300 pb-[8px] mt-[0px]">
                  {props?.subTitle}
                </p>
              )}
            </Grid>
            <Grid item xs={2} sm={1}>
              <IconButton
                onClick={props.handleClose}
                style={{ float: "right", color: "#CBD5E1" }}
              >
                <CloseIcon />
              </IconButton>
            </Grid>
          </Grid>
        </Toolbar>
      </AppBar>
      <div className={`${props.okText ? "p-[28px]" : "p-2"} text-slate-200`}>
        {props.modalBody}
      </div>
      {(closeBtn || okBtn) && (
        <DialogActions
          style={{
            padding: "12px 24px 18px 24px",
            borderTop: "1px solid rgba(255,255,255,0.06)",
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
