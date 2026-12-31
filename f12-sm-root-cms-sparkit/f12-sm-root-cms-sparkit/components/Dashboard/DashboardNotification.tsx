import { ChevronRight, NotificationsActive } from "@mui/icons-material";
import moment from "moment";
import { useState } from "react";
import { LimitWords } from "../Utilities/LimitWords";

function NoticeList({ row }: any) {
  const [isExpand, setIsExpand] = useState(false);

  const badgeColor =
    row.priority === "MEDIUM"
      ? "#38BDF8"
      : row.priority === "LOW"
      ? "#34D399"
      : "#FB7185";

  return (
    <div
      onClick={() => row.m && row.m.length > 16 && setIsExpand(!isExpand)}
      style={{
        padding: "10px 12px",
        borderRadius: 12,
        background: "rgba(255, 255, 255, 0.035)",
        border: "1px solid rgba(255, 255, 255, 0.07)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        gap: 10,
        cursor: row.m && row.m.length > 16 ? "pointer" : "default",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flex: 1 }}>
        <span
          style={{
            width: 8,
            height: 8,
            borderRadius: "50%",
            background: badgeColor,
            boxShadow: `0 0 8px ${badgeColor}`,
            flexShrink: 0,
          }}
        />
        <div>
          <p style={{ margin: 0, fontSize: 12.5, color: "#E2E8F0", fontWeight: 500 }}>
            {isExpand ? row.m : LimitWords(row.m, 8)}
          </p>
          <p style={{ margin: "2px 0 0 0", fontSize: 10.5, color: "#64748B" }}>
            {moment(row.cd).format("DD MMM YYYY")}
          </p>
        </div>
      </div>
      {row.m && row.m.length > 16 && (
        <ChevronRight
          sx={{
            fontSize: 18,
            color: badgeColor,
            transform: isExpand ? "rotate(90deg)" : "rotate(0deg)",
            transition: "transform 0.2s ease",
          }}
        />
      )}
    </div>
  );
}

export default function DashboardNotification({ notifications }: any) {
  return (
    <div
      className="cosmic-glass cosmic-enter"
      style={{
        padding: "18px 20px",
        height: "100%",
        minHeight: 220,
        display: "flex",
        flexDirection: "column",
        animationDelay: "300ms",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              background: "rgba(16, 185, 129, 0.18)",
              border: "1px solid rgba(52, 211, 153, 0.35)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#34D399",
            }}
          >
            <NotificationsActive sx={{ fontSize: 16 }} />
          </span>
          <span style={{ fontSize: 14, fontWeight: 700, color: "#F8FAFC" }}>
            Recent Notices
          </span>
        </div>
        <span style={{ fontSize: 11, color: "#94A3B8" }}>
          {Array.isArray(notifications) ? notifications.length : 0} active
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, overflowY: "auto", maxHeight: 170 }}>
        {notifications && notifications.length > 0 ? (
          notifications.slice(0, 5).map((row: any) => (
            <NoticeList key={row?.id} row={row} />
          ))
        ) : (
          <div style={{ fontSize: 12.5, color: "#64748B", paddingTop: 14 }}>
            No unread school notices posted today.
          </div>
        )}
      </div>
    </div>
  );
}
