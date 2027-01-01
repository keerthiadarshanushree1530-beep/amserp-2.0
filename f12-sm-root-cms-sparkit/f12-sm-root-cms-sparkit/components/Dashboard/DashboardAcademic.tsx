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
  outdatedSummary?: {
    outdatedCount: number;
    safeUpdateCount: number;
    manualMigrationCount?: number;
  } | null;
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
        background: "var(--academic-bg)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: "linear-gradient(135deg, #064E3B, #059669)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
            }}
          >
            <EventNote sx={{ fontSize: 16 }} />
          </span>
          <span style={{ fontSize: 14.5, fontWeight: 800, color: "var(--app-text)" }}>
            Academic Core
          </span>
        </div>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            padding: "2px 9px",
            borderRadius: 999,
            background: "var(--pill-bg)",
            color: "var(--pill-text)",
          }}
        >
          Active
        </span>
      </div>

      <div style={{ margin: "12px 0" }}>
        <div style={{ fontSize: 22, fontWeight: 800, color: "var(--app-text)", letterSpacing: "-0.02em" }}>
          {academic?.n ?? "--"}
        </div>
        <div style={{ fontSize: 12.5, color: "var(--app-text-muted)", fontWeight: 500, marginTop: 4 }}>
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
            background: "var(--card-inner-bg)",
            border: "1px solid var(--card-border)",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            cursor: "pointer",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <VerifiedUser sx={{ fontSize: 17, color: "var(--primary-color)" }} />
            <div>
              <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--app-text)" }}>
                Stack Monitor
              </div>
              <div style={{ fontSize: 11, color: "var(--app-text-muted)", fontWeight: 500 }}>
                {outdatedSummary
                  ? outdatedSummary.outdatedCount > 0
                    ? `${outdatedSummary.safeUpdateCount} safe · ${outdatedSummary.outdatedCount} outdated`
                    : outdatedSummary.manualMigrationCount
                      ? `All up to date · ${outdatedSummary.manualMigrationCount} LTS pinned`
                      : "All stacks up to date"
                  : "All stacks synced"}
              </div>
            </div>
          </div>
          <OpenInNew sx={{ fontSize: 15, color: "var(--primary-color)" }} />
        </div>
      ) : (
        <div
          style={{
            padding: "10px 12px",
            borderRadius: 12,
            background: "var(--card-inner-bg)",
            border: "1px solid var(--card-inner-border)",
            fontSize: 12,
            fontWeight: 500,
            color: "var(--app-text-muted)",
          }}
        >
          Current term calendar is active for attendance, fee billing &amp; promotions.
        </div>
      )}
    </div>
  );
}
