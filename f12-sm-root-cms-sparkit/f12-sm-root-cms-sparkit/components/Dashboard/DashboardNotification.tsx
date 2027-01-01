import { ChevronRight, NotificationsActive } from "@mui/icons-material";
import moment from "moment";
import { useState } from "react";
import { LimitWords } from "../Utilities/LimitWords";

function NoticeList({ row }: any) {
  const [isExpand, setIsExpand] = useState(false);

  const badgeColor =
    row.priority === "MEDIUM"
      ? "#0284C7"
      : row.priority === "LOW"
      ? "#059669"
      : "#E11D48";

  return (
    <div
      onClick={() => row.m && row.m.length > 16 && setIsExpand(!isExpand)}
      style={{
        padding: "10px 12px",
        borderRadius: 12,
        background: "var(--card-inner-bg)",
        border: "1px solid var(--card-inner-border)",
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
            flexShrink: 0,
          }}
        />
        <div>
          <p style={{ margin: 0, fontSize: 12.5, color: "var(--app-text)", fontWeight: 600 }}>
            {isExpand ? row.m : LimitWords(row.m, 8)}
          </p>
          <p style={{ margin: "2px 0 0 0", fontSize: 11, color: "var(--app-text-subtle)", fontWeight: 500 }}>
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
        background: "var(--notices-bg)",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              background: "linear-gradient(135deg, #059669, #10B981)",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              color: "#FFFFFF",
            }}
          >
            <NotificationsActive sx={{ fontSize: 16 }} />
          </span>
          <span style={{ fontSize: 14.5, fontWeight: 800, color: "var(--app-text)" }}>
            Recent Notices
          </span>
        </div>
        <span style={{ fontSize: 11.5, color: "var(--app-text-muted)", fontWeight: 600 }}>
          {Array.isArray(notifications) ? notifications.length : 0} active
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 8, overflowY: "auto", maxHeight: 170 }}>
        {notifications && notifications.length > 0 ? (
          notifications.slice(0, 5).map((row: any) => (
            <NoticeList key={row?.id} row={row} />
          ))
        ) : (
          <div style={{ fontSize: 12.5, color: "var(--app-text-subtle)", paddingTop: 14, fontWeight: 500 }}>
            No unread school notices posted today.
          </div>
        )}
      </div>
    </div>
  );
}
