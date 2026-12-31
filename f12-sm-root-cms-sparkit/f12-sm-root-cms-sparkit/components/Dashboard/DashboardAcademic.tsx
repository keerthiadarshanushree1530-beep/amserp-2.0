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
        background: "linear-gradient(145deg, #FFFFFF 0%, #F5F3FF 52%, #FCE7F3 100%)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: "linear-gradient(135deg, #7C3AED, #6366F1)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
            }}
          >
            <EventNote sx={{ fontSize: 16 }} />
          </span>
          <span style={{ fontSize: 14.5, fontWeight: 800, color: "#0F172A" }}>
            Academic Core
          </span>
        </div>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            padding: "2px 9px",
            borderRadius: 999,
            background: "linear-gradient(135deg, #E0E7FF, #EDE9FE)",
            color: "#312E81",
          }}
        >
          Active
        </span>
      </div>

      <div style={{ margin: "12px 0" }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "#0F172A", letterSpacing: "-0.02em" }}>
          {academic?.n ?? "--"}
        </div>
        <div style={{ fontSize: 12.5, color: "#334155", fontWeight: 500, marginTop: 4 }}>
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
            background: "linear-gradient(135deg, #FFFFFF 0%, #EEF2FF 100%)",
            border: "1px solid rgba(99, 102, 241, 0.28)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <VerifiedUser sx={{ fontSize: 17, color: "#059669" }} />
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "#0F172A" }}>
                Stack Monitor
              </div>
              <div style={{ fontSize: 11, color: "#334155", fontWeight: 500 }}>
                {outdatedSummary
                  ? `${outdatedSummary.safeUpdateCount} safe · ${outdatedSummary.outdatedCount} outdated`
                  : "All stacks synced"}
              </div>
            </div>
          </div>
          <OpenInNew sx={{ fontSize: 15, color: "#4F46E5" }} />
        </div>
      ) : (
        <div
          style={{
            padding: "10px 12px",
            borderRadius: 12,
            background: "#FFFFFF",
            border: "1px solid rgba(99, 102, 241, 0.2)",
            fontSize: 12,
            fontWeight: 500,
            color: "#334155",
          }}
        >
          Current term calendar is active for attendance, fee billing &amp; promotions.
        </div>
      )}
    </div>
  );
}
