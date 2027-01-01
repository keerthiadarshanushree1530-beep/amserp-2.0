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
        backgroundColor: "var(--app-bg)",
        backgroundImage: "var(--app-bg-image)",
        color: "var(--app-text)",
      },
    },
    React.createElement(
      "div",
      {
        className: "hidden md:block",
        style: {
          width: 248,
          borderRight: "1px solid rgba(167, 243, 208, 0.18)",
          background:
            "linear-gradient(175deg, rgba(2, 44, 34, 0.96) 0%, rgba(6, 78, 59, 0.95) 54%, rgba(6, 95, 70, 0.93) 100%)",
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
