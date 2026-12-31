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
      }}
    >
      {/* Header */}
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700, color: "#F8FAFC" }}>
            Today
          </h3>
          <p style={{ margin: "2px 0 0 0", fontSize: 12, color: "#94A3B8" }}>
            {moment().format("dddd, DD MMMM")}
          </p>
        </div>
        <span
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: 5,
            fontSize: 11,
            fontWeight: 600,
            padding: "3px 9px",
            borderRadius: 999,
            background: "rgba(16, 185, 129, 0.14)",
            border: "1px solid rgba(16, 185, 129, 0.3)",
            color: "#34D399",
          }}
        >
          <span
            style={{
              width: 6,
              height: 6,
              borderRadius: "50%",
              background: "#10B981",
              boxShadow: "0 0 8px #10B981",
            }}
          />
          Live
        </span>
      </div>

      {/* Center Radial Ring + Breakdown */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 16,
          margin: "12px 0",
        }}
      >
        <div style={{ position: "relative", width: 112, height: 112, flexShrink: 0 }}>
          <svg width="112" height="112" viewBox="0 0 112 112">
            <defs>
              <linearGradient id="todayRingGrad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#06B6D4" />
                <stop offset="55%" stopColor="#6366F1" />
                <stop offset="100%" stopColor="#EC4899" />
              </linearGradient>
            </defs>
            <circle
              cx="56"
              cy="56"
              r={radius}
              fill="none"
              stroke="rgba(255, 255, 255, 0.08)"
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
                filter: "drop-shadow(0 0 8px rgba(6, 182, 212, 0.5))",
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
            <span className="tabular-nums" style={{ fontSize: 22, fontWeight: 700, color: "#F8FAFC" }}>
              {rate}%
            </span>
            <span style={{ fontSize: 10, color: "#94A3B8" }}>attendance</span>
          </div>
        </div>

        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5 }}>
            <span style={{ color: "#94A3B8", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#34D399" }} />
              Present
            </span>
            <strong className="tabular-nums" style={{ color: "#F8FAFC" }}>
              {totals.p}
            </strong>
          </div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 12.5 }}>
            <span style={{ color: "#94A3B8", display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ width: 6, height: 6, borderRadius: "50%", background: "#F472B6" }} />
              Absent
            </span>
            <strong className="tabular-nums" style={{ color: "#F8FAFC" }}>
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
              borderTop: "1px solid rgba(255,255,255,0.06)",
            }}
          >
            <span style={{ color: "#94A3B8", display: "flex", alignItems: "center", gap: 6 }}>
              <Cake sx={{ fontSize: 15, color: "#FBBF24" }} />
              Birthdays
            </span>
            <strong className="tabular-nums" style={{ color: "#FBBF24" }}>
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
            fontSize: 10.5,
            color: "#64748B",
            marginBottom: 6,
          }}
        >
          <span>Weekly activity rhythm</span>
          <span>Live pulse</span>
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
                    ? "linear-gradient(180deg, #22D3EE 0%, #6366F1 100%)"
                    : "linear-gradient(180deg, rgba(139, 92, 246, 0.72) 0%, rgba(99, 102, 241, 0.25) 100%)",
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
