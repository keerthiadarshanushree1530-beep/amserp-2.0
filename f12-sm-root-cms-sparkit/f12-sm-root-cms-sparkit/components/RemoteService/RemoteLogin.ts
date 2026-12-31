import dynamic from "next/dynamic";
import React from "react";
import { loadRemoteComponent } from "@/lib/mfRuntime";

function LoginSkeleton() {
  return React.createElement(
    "div",
    {
      style: {
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "var(--app-bg)",
        backgroundImage: "var(--app-bg-image)",
        padding: 20,
      },
    },
    React.createElement("div", {
      className: "cosmic-bento-skeleton",
      style: { width: "100%", maxWidth: 980, height: 540, borderRadius: 24 },
    })
  );
}

const RemoteLogin = dynamic<any>(() => loadRemoteComponent("user/Login"), {
  ssr: false,
  loading: () => React.createElement(LoginSkeleton),
});

export default RemoteLogin;
