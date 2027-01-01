import { Cake } from "@mui/icons-material";
import CountUp from "react-countup";
import React from "react";
import moment from "moment";

export default function DashboardBirthdayCarousel({
  birthday,
  attendance = [],
}: {
  birthday: string | number;
  attendance?: Array<{ d?: string; p?: number; a?: number }>;
}) {
  const safeArr = Array.isArray(attendance) ? attendance : [];
  const totals = safeArr.reduce<{ p: number; a: number }>(
    (acc, cur) => {
      acc.p += Number(cur?.p || 0);
      acc.a += Number(cur?.a || 0);
      return acc;
    },
    { p: 0, a: 0 }
  );
  const sumAll = totals.p + totals.a;
  const rate = sumAll > 0 ? Math.round((totals.p / sumAll) * 100) : 100;

  const radius = 44;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (rate / 100) * circumference;

  const barHeights = safeArr.length > 0
    ? safeArr.slice(-10).map((item) => {
        const val = Number(item?.p || 0) + Number(item?.a || 0);
        return Math.min(100, Math.max(18, val * 14));
      })
    : [35, 52, 48, 70, 62, 85, 76, 92, 68, 88];

  return (
    <div
      className="cosmic-glass cosmic-enter"
      style={{
        padding: "18px 20px",
        height: "100%",
        minHeight: 318,
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animationDelay: "240ms",
        background: "var(--today-bg)",
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: "var(--app-text)" }}>
            Today
          </h3>
          <p style={{ margin: "2px 0 0 0", fontSize: 12, color: "var(--app-text-muted)", fontWeight: 500 }}>
            {moment().format("dddd, DD MMMM")}
          </p>
        </div>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            fontWeight: 700,
            padding: "3px 9px",
            borderRadius: 999,
            background: "var(--badge-live-bg)",
            border: "1px solid rgba(16, 185, 129, 0.38)",
            color: "var(--badge-live-text)",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#059669",
            }}
          />
          Live
        </span>
      </div>

      {/* Center Radial Ring + Breakdown */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 14,
          margin: "12px 0",
        }}
      >
        <div style={{ position: "relative", width: 112, height: 112, flexShrink: 0 }}>
          <svg width="112" height="112" viewBox="0 0 112 112">
            <defs>
              <linearGradient id="todayRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#059669" />
                <stop offset="55%" stopColor="#10B981" />
                <stop offset="100%" stopColor="#6EE7B7" />
              </linearGradient>
            </defs>
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="var(--ring-track)"
              strokeWidth="10"
            />
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="url(#todayRingGrad)"
              strokeWidth="10"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              transform="rotate(-90 56 56)"
              style={{
                transition: "stroke-dashoffset 0.8s ease",
              }}
            />
          </svg>
          <div
            style={{
              position: "absolute",
              inset: 0,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <span className="tabular-nums" style={{ fontSize: 22, fontWeight: 800, color: "var(--app-text)" }}>
              {rate}%
            </span>
            <span style={{ fontSize: 10.5, fontWeight: 600, color: "var(--app-text-muted)" }}>attendance</span>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5 }}>
            <span style={{ color: "var(--app-text-muted)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#059669" }} />
              Present
            </span>
            <strong className="tabular-nums" style={{ color: "var(--app-text)" }}>
              {totals.p}
            </strong>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5 }}>
            <span style={{ color: "var(--app-text-muted)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 7, height: 7, borderRadius: "50%", background: "#E11D48" }} />
              Absent
            </span>
            <strong className="tabular-nums" style={{ color: "var(--app-text)" }}>
              {totals.a}
            </strong>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              fontSize: 12.5,
              paddingTop: 6,
              borderTop: "1px solid var(--card-inner-border)",
            }}
          >
            <span style={{ color: "var(--app-text-muted)", fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              <Cake sx={{ fontSize: 16, color: "#F59E0B" }} />
              Birthdays
            </span>
            <strong className="tabular-nums" style={{ color: "#F59E0B" }}>
              <CountUp end={Number(birthday) || 0} duration={1.4} />
            </strong>
          </div>
        </div>
      </div>

      {/* Bottom Mini Activity Bars */}
      <div>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: 11,
            fontWeight: 600,
            color: "var(--app-text-muted)",
            marginBottom: 6,
          }}
        >
          <span>Weekly activity rhythm</span>
          <span style={{ color: "var(--primary-color)" }}>Live pulse</span>
        </div>
        <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 32 }}>
          {barHeights.map((h, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                height: `${h}%`,
                borderRadius: 4,
                background:
                  i === barHeights.length - 1
                    ? "linear-gradient(180deg, #34D399 0%, #059669 100%)"
                    : "linear-gradient(180deg, #6EE7B7 0%, #D1FAE5 100%)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
