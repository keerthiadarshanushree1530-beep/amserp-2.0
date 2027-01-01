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
          borderRadius: "12px",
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
            backgroundColor: "rgba(2, 44, 34, 0.48)",
            backdropFilter: "blur(20px)",
          },
        },
      }}
      PaperProps={{
        style: {
          borderRadius: 24,
          minHeight: 70,
          color: "var(--app-text)",
          backgroundColor: props?.isTransperantBackground ? "transparent" : "var(--app-bg)",
          background: props?.isTransperantBackground
            ? "transparent"
            : "var(--modal-bg)",
          backdropFilter: props?.isTransperantBackground ? "none" : "blur(24px) saturate(160%)",
          border: props?.isTransperantBackground
            ? "none"
            : "1px solid var(--card-border)",
          boxShadow: props?.isTransperantBackground
            ? "none"
            : "var(--glass-shadow)",
        },
      }}
    >
      <AppBar
        position="static"
        color="default"
        elevation={0}
        sx={{
          borderBottom: "1px solid var(--divider-subtle)",
          background:
            "linear-gradient(135deg, #064E3B 0%, #059669 65%, #10B981 100%)",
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
                <p className="text-[11px] text-emerald-100 pb-[8px] mt-[0px]">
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
            borderTop: "1px solid var(--divider-subtle)",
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
