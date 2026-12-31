import { EventNote, OpenInNew, VerifiedUser } from "@mui/icons-material";
import moment from "moment";
import Cookies from "js-cookie";
import React from "react";
import { useRouter } from "next/router";

export default function DashboardAcademic({
  academic,
  isSuperAdmin,
  outdatedSummary,
}: {
  academic: any;
  isSuperAdmin?: boolean;
  outdatedSummary?: { outdatedCount: number; safeUpdateCount: number } | null;
}) {
  const router = useRouter();
  if (academic?.i) {
    Cookies.set("academicId", academic.i, { expires: 7 });
  }

  return (
    <div
      className="cosmic-glass cosmic-enter"
      style={{
        padding: "18px 20px",
        height: "100%",
        minHeight: 220,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animationDelay: "360ms",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "rgba(139, 92, 246, 0.2)",
              border: "1px solid rgba(167, 139, 250, 0.35)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#A78BFA",
            }}
          >
            <EventNote sx={{ fontSize: 16 }} />
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC" }}>
            Academic Core
          </span>
        </div>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 600,
            padding: "2px 8px",
            borderRadius: 999,
            background: "rgba(99, 102, 241, 0.16)",
            color: "#A5B4FC",
          }}
        >
          Active
        </span>
      </div>

      <div style={{ margin: "12px 0" }}>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#F8FAFC", letterSpacing: "-0.02em" }}>
          {academic?.n ?? "--"}
        </div>
        <div style={{ fontSize: 12, color: "#94A3B8", marginTop: 4 }}>
          {academic?.n ? moment(academic?.s).format("DD MMM YYYY") : "--"} —{" "}
          {academic?.n ? moment(academic?.e).format("DD MMM YYYY") : "--"}
        </div>
      </div>

      {isSuperAdmin ? (
        <div
          onClick={() => router.push("/system-updates")}
          style={{
            padding: "10px 12px",
            borderRadius: 12,
            background: "rgba(255, 255, 255, 0.04)",
            border: "1px solid rgba(129, 140, 248, 0.25)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <VerifiedUser sx={{ fontSize: 16, color: "#34D399" }} />
            <div>
              <div style={{ fontSize: 12, fontWeight: 600, color: "#F1F5F9" }}>
                Stack Monitor
              </div>
              <div style={{ fontSize: 11, color: "#94A3B8" }}>
                {outdatedSummary
                  ? `${outdatedSummary.safeUpdateCount} safe · ${outdatedSummary.outdatedCount} outdated`
                  : "All stacks synced"}
              </div>
            </div>
          </div>
          <OpenInNew sx={{ fontSize: 15, color: "#818CF8" }} />
        </div>
      ) : (
        <div
          style={{
            padding: "10px 12px",
            borderRadius: 12,
            background: "rgba(255, 255, 255, 0.035)",
            border: "1px solid rgba(255, 255, 255, 0.08)",
            fontSize: 12,
            color: "#94A3B8",
          }}
        >
          Current term calendar is active for attendance, fee billing &amp; promotions.
        </div>
      )}
    </div>
  );
}
