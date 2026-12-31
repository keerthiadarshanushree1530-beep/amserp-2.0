import dynamic from "next/dynamic";
import React from "react";
import { loadRemoteComponent } from "@/lib/mfRuntime";

function DrawerSkeleton() {
  return React.createElement(
    "div",
    {
      style: {
        minHeight: "100vh",
        display: "flex",
        background: "#070913",
        color: "#F1F5F9",
      },
    },
    React.createElement(
      "div",
      {
        className: "hidden sm:block",
        style: {
          width: 248,
          borderRight: "1px solid rgba(255,255,255,0.08)",
          background: "rgba(13, 17, 34, 0.92)",
          padding: 16,
        },
      },
      React.createElement("div", {
        className: "cosmic-bento-skeleton",
        style: { height: 38, marginBottom: 14 },
      }),
      React.createElement("div", {
        className: "cosmic-bento-skeleton",
        style: { height: 36, marginBottom: 18 },
      }),
      [0, 1, 2, 3, 4].map((i) =>
        React.createElement("div", {
          key: i,
          className: "cosmic-bento-skeleton",
          style: { height: 34, marginBottom: 8 },
        })
      )
    ),
    React.createElement(
      "div",
      { style: { flex: 1, padding: "22px 24px" } },
      React.createElement("div", {
        className: "cosmic-bento-skeleton",
        style: { height: 52, marginBottom: 20 },
      }),
      React.createElement("div", {
        className: "cosmic-bento-skeleton",
        style: { height: 260 },
      })
    )
  );
}

const RemoteDrawer = dynamic<any>(() => loadRemoteComponent("utl/UtlDrawer"), {
  ssr: false,
  loading: () => React.createElement(DrawerSkeleton),
});

export default RemoteDrawer;
