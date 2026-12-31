import React, { useMemo, useState } from "react";
import moment from "moment";

interface Attendance {
  d: string;
  p: number;
  a: number;
}

function buildSmoothPath(points: Array<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  if (points.length === 1) return `M ${points[0].x} ${points[0].y}`;
  let path = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i];
    const p1 = points[i + 1];
    const cx = (p0.x + p1.x) / 2;
    path += ` C ${cx} ${p0.y}, ${cx} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return path;
}

export default function DashboardBarChart({ attendance }: { attendance: any }) {
  const [chartMode, setChartMode] = useState<"area" | "bar">("area");
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const weekData = useMemo(() => {
    const startOfWeekDate = moment().startOf("isoWeek");
    const dataMap = new Map<string, Attendance>();
    (Array.isArray(attendance) ? attendance : []).forEach((item: Attendance) => {
      const date = moment(item.d).format("YYYY-MM-DD");
      dataMap.set(date, item);
    });

    const daysOfWeek = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const result = [];
    for (let i = 0; i < 7; i++) {
      const formattedDate = startOfWeekDate.clone().add(i, "days").format("YYYY-MM-DD");
      const dayData = dataMap.get(formattedDate) || { d: formattedDate, p: 0, a: 0 };
      result.push({
        label: daysOfWeek[i],
        dateLabel: startOfWeekDate.clone().add(i, "days").format("DD MMM"),
        p: Number(dayData.p) || 0,
        a: Number(dayData.a) || 0,
      });
    }
    return result;
  }, [attendance]);

  const maxVal = Math.max(
    4,
    ...weekData.map((d) => Math.max(d.p, d.a))
  );

  const width = 620;
  const height = 220;
  const padL = 34;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const presentPts = weekData.map((d, i) => ({
    x: padL + (i / (weekData.length - 1)) * plotW,
    y: padT + plotH - (d.p / maxVal) * plotH,
  }));

  const absentPts = weekData.map((d, i) => ({
    x: padL + (i / (weekData.length - 1)) * plotW,
    y: padT + plotH - (d.a / maxVal) * plotH,
  }));

  const presentPath = buildSmoothPath(presentPts);
  const absentPath = buildSmoothPath(absentPts);
  const presentArea =
    presentPath +
    ` L ${presentPts[presentPts.length - 1].x} ${padT + plotH} L ${presentPts[0].x} ${padT + plotH} Z`;

  const totalPresent = weekData.reduce((acc, d) => acc + d.p, 0);
  const totalAbsent = weekData.reduce((acc, d) => acc + d.a, 0);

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
        animationDelay: "180ms",
        background: "var(--chart-bg)",
      }}
    >
      {/* Card Header */}
      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
          marginBottom: 12,
        }}
      >
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <h3 style={{ margin: 0, fontSize: 15.5, fontWeight: 800, color: "var(--app-text)" }}>
              Attendance Analytics
            </h3>
            <span
              className="tabular-nums"
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 9px",
                borderRadius: 999,
                background: "var(--pill-bg)",
                border: "1px solid var(--card-border)",
                color: "var(--pill-text)",
              }}
            >
              {totalPresent} Present · {totalAbsent} Absent
            </span>
          </div>
          <p style={{ margin: "2px 0 0 0", fontSize: 12, color: "var(--app-text-muted)", fontWeight: 500 }}>
            This week ({weekData[0].dateLabel} – {weekData[6].dateLabel}) · by day
          </p>
        </div>

        {/* Chart Mode Toggle Pill */}
        <div
          style={{
            display: "inline-flex",
            padding: 3,
            borderRadius: 10,
            background: "var(--card-inner-bg)",
            border: "1px solid var(--card-border)",
          }}
        >
          {(["area", "bar"] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setChartMode(m)}
              style={{
                padding: "4px 12px",
                borderRadius: 7,
                border: "none",
                cursor: "pointer",
                fontSize: 11.5,
                fontWeight: 700,
                background:
                  chartMode === m
                    ? "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)"
                    : "transparent",
                color: chartMode === m ? "#FFFFFF" : "var(--app-text-muted)",
              }}
            >
              {m === "area" ? "Curve" : "Bars"}
            </button>
          ))}
        </div>
      </div>

      {/* Interactive Chart Canvas */}
      <div style={{ position: "relative", width: "100%", flex: 1 }}>
        <svg
          viewBox={`0 0 ${width} ${height}`}
          style={{ width: "100%", height: "auto", maxHeight: 235, display: "block", overflow: "visible" }}
        >
          <defs>
            <linearGradient id="attStrokeGrad" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#6366F1" />
              <stop offset="55%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
            <linearGradient id="attFillGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.01" />
            </linearGradient>
            <linearGradient id="barPresentGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#22D3EE" />
              <stop offset="100%" stopColor="#6366F1" />
            </linearGradient>
            <linearGradient id="barAbsentGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F472B6" />
              <stop offset="100%" stopColor="#9333EA" />
            </linearGradient>
          </defs>

          {/* Horizontal Dashed Gridlines */}
          {[0, 0.25, 0.5, 0.75, 1].map((frac, idx) => {
            const y = padT + plotH * (1 - frac);
            const labelVal = Math.round(maxVal * frac);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  y1={y}
                  x2={width - padR}
                  y2={y}
                  stroke="var(--chart-grid)"
                  strokeDasharray="3 4"
                />
                <text
                  x={padL - 8}
                  y={y + 3}
                  textAnchor="end"
                  fill="var(--app-text-muted)"
                  fontSize="10.5"
                  fontWeight="600"
                >
                  {labelVal}
                </text>
              </g>
            );
          })}

          {chartMode === "area" ? (
            <>
              <path d={presentArea} fill="url(#attFillGrad)" />
              <path
                d={presentPath}
                fill="none"
                stroke="url(#attStrokeGrad)"
                strokeWidth="2.8"
                strokeLinecap="round"
                style={{ filter: "drop-shadow(0 0 10px rgba(139, 92, 246, 0.55))" }}
              />
              <path
                d={absentPath}
                fill="none"
                stroke="#06B6D4"
                strokeWidth="2"
                strokeDasharray="4 4"
                strokeLinecap="round"
                opacity="0.85"
              />
              {presentPts.map((pt, i) => (
                <g
                  key={i}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                  style={{ cursor: "pointer" }}
                >
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={hoverIdx === i ? 6 : 3.5}
                    fill={hoverIdx === i ? "#4F46E5" : "#FFFFFF"}
                    stroke="#4F46E5"
                    strokeWidth="2.4"
                  />
                  <rect
                    x={pt.x - 22}
                    y={padT}
                    width={44}
                    height={plotH}
                    fill="transparent"
                  />
                </g>
              ))}
            </>
          ) : (
            weekData.map((d, i) => {
              const groupW = plotW / weekData.length;
              const cx = padL + groupW * i + groupW / 2;
              const pH = Math.max(3, (d.p / maxVal) * plotH);
              const aH = Math.max(3, (d.a / maxVal) * plotH);
              return (
                <g
                  key={i}
                  onMouseEnter={() => setHoverIdx(i)}
                  onMouseLeave={() => setHoverIdx(null)}
                  style={{ cursor: "pointer" }}
                >
                  <rect
                    x={cx - 13}
                    y={padT + plotH - pH}
                    width={11}
                    height={pH}
                    rx={4}
                    fill="url(#barPresentGrad)"
                  />
                  <rect
                    x={cx + 2}
                    y={padT + plotH - aH}
                    width={11}
                    height={aH}
                    rx={4}
                    fill="url(#barAbsentGrad)"
                  />
                </g>
              );
            })
          )}

          {/* X Axis Labels */}
          {weekData.map((d, i) => {
            const x =
              chartMode === "area"
                ? presentPts[i].x
                : padL + (plotW / weekData.length) * i + plotW / weekData.length / 2;
            return (
              <text
                key={d.label}
                x={x}
                y={height - 6}
                textAnchor="middle"
                fill={hoverIdx === i ? "var(--app-text)" : "var(--app-text-muted)"}
                fontSize="11.5"
                fontWeight={hoverIdx === i ? "700" : "600"}
              >
                {d.label}
              </text>
            );
          })}
        </svg>

        {hoverIdx !== null && (
          <div
            style={{
              position: "absolute",
              top: 6,
              right: 10,
              padding: "6px 12px",
              borderRadius: 10,
              background: "linear-gradient(135deg, #1E1B4B, #312E81)",
              border: "1px solid rgba(99, 102, 241, 0.4)",
              fontSize: 12,
              color: "#FFFFFF",
              boxShadow: "0 8px 20px rgba(49, 46, 129, 0.35)",
              maxWidth: "calc(100% - 16px)",
              pointerEvents: "none",
            }}
          >
            <strong>{weekData[hoverIdx].label}</strong> ({weekData[hoverIdx].dateLabel}):{" "}
            <span style={{ color: "#6EE7B7", fontWeight: 700 }}>{weekData[hoverIdx].p} Present</span> ·{" "}
            <span style={{ color: "#F9A8D4", fontWeight: 700 }}>{weekData[hoverIdx].a} Absent</span>
          </div>
        )}
      </div>

      {/* Legend Footer */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 4 }}>
        <div style={{ display: "flex", gap: 16, fontSize: 12, color: "var(--app-text-muted)", fontWeight: 600 }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#6366F1" }} />
            Present
          </span>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>
            <span style={{ width: 8, height: 8, borderRadius: "50%", background: "#0891B2" }} />
            Absent
          </span>
        </div>
        <span style={{ fontSize: 11.5, color: "var(--app-text-subtle)", fontWeight: 600 }}>
          {moment().format("DD MMM YYYY")}
        </span>
      </div>
    </div>
  );
}
