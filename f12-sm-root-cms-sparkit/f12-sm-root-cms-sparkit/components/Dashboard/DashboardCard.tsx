import {
  AutoStories,
  GroupOutlined,
  House,
  MeetingRoomOutlined,
  NotificationsActive,
  RoomPreferencesOutlined,
  SchoolOutlined,
} from "@mui/icons-material";
import { Grid } from "@mui/material";
import CountUp from "react-countup";
import React from "react";
import useIsTeacher from "../Utilities/isTeacher";

interface KpiItem {
  label: string;
  value: number;
  subtitle: string;
  badge: string;
  icon: React.ReactNode;
  accent: string;
  glow: string;
  cardGradient: string;
  cardBorder: string;
  sparkPath: string;
}

const SPARKLINES = [
  "M 0 22 C 14 22, 18 14, 32 16 C 46 18, 52 9, 68 11 C 82 13, 88 5, 104 4",
  "M 0 20 C 18 18, 22 10, 38 14 C 54 18, 60 6, 76 9 C 90 11, 96 6, 104 3",
  "M 0 24 C 15 21, 24 20, 38 14 C 52 8, 66 15, 80 8 C 90 4, 98 6, 104 5",
  "M 0 22 C 16 19, 26 16, 40 12 C 56 8, 68 12, 82 6 C 92 3, 98 4, 104 2",
];

function KpiCard({ item, index }: { item: KpiItem; index: number }) {
  return (
    <div
      className="cosmic-enter"
      style={{
        padding: "14px 14px",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animationDelay: `${index * 60}ms`,
        position: "relative",
        overflow: "hidden",
        borderRadius: 16,
        background: item.cardGradient,
        border: `1px solid ${item.cardBorder}`,
        boxShadow:
          "0 10px 26px -12px rgba(79, 70, 229, 0.16), 0 2px 8px rgba(15, 23, 42, 0.04)",
      }}
    >
      {/* Top Row: Icon Badge + Label + Trend Chip */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 4, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, minWidth: 0 }}>
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: 8,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              flexShrink: 0,
              background: "var(--card-inner-bg)",
              border: `1px solid ${item.cardBorder}`,
              color: item.accent,
              boxShadow: "0 2px 8px rgba(15, 23, 42, 0.08)",
            }}
          >
            {item.icon}
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: "var(--app-text-muted)" }}>
            {item.label}
          </span>
        </div>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: "2px 7px",
            borderRadius: 999,
            background: "var(--badge-live-bg)",
            border: "1px solid rgba(16, 185, 129, 0.35)",
            color: "var(--badge-live-text)",
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          {item.badge}
        </span>
      </div>

      {/* Bottom Row: Big Number + Subtitle & Micro Sparkline */}
      <div
        style={{
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "space-between",
          gap: 10,
          marginTop: 14,
        }}
      >
        <div>
        <div
          className="tabular-nums"
          style={{
            fontSize: "clamp(22px, 3vw, 28px)",
            fontWeight: 800,
            lineHeight: 1.1,
            letterSpacing: "-0.025em",
            color: "var(--app-text)",
          }}
        >
          <CountUp end={Number(item.value) || 0} duration={1.4} separator="," />
        </div>
        <div style={{ fontSize: 11.5, color: "var(--app-text-muted)", fontWeight: 500, marginTop: 4 }}>
          {item.subtitle}
        </div>
      </div>

      <svg
        width="104"
        height="28"
        viewBox="0 0 104 28"
        style={{ width: "clamp(54px, 7.5vw, 104px)", height: 24, flexShrink: 0, overflow: "visible" }}
      >
          <defs>
            <linearGradient id={`sparkGrad-${index}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={item.accent} stopOpacity="0.65" />
              <stop offset="100%" stopColor={item.glow} stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d={item.sparkPath}
            fill="none"
            stroke={`url(#sparkGrad-${index})`}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </div>
  );
}

const DashboardCard = ({
  studentCount,
  staffCount,
  classCount,
  divisionCount,
  homeWorkCount,
  classworkCount,
  notificationCount,
}: {
  studentCount: number;
  staffCount: number;
  classCount: number;
  divisionCount: number;
  homeWorkCount: number;
  classworkCount: number;
  notificationCount: number;
}) => {
  const isTeacher = useIsTeacher();

  const items: KpiItem[] = isTeacher
    ? [
        {
          label: "Students",
          value: studentCount,
          subtitle: "Assigned roster",
          badge: "Active",
          icon: <SchoolOutlined sx={{ fontSize: 17 }} />,
          accent: "#10B981",
          glow: "#34D399",
          cardGradient: "var(--kpi-green-bg)",
          cardBorder: "var(--kpi-green-border)",
          sparkPath: SPARKLINES[0],
        },
        {
          label: "Homework",
          value: homeWorkCount,
          subtitle: "Published tasks",
          badge: "Diary",
          icon: <House sx={{ fontSize: 17 }} />,
          accent: "#6366F1",
          glow: "#818CF8",
          cardGradient: "var(--kpi-indigo-bg)",
          cardBorder: "var(--kpi-indigo-border)",
          sparkPath: SPARKLINES[1],
        },
        {
          label: "Classwork",
          value: classworkCount,
          subtitle: "Session logs",
          badge: "Live",
          icon: <AutoStories sx={{ fontSize: 17 }} />,
          accent: "#F59E0B",
          glow: "#FBBF24",
          cardGradient: "var(--kpi-amber-bg)",
          cardBorder: "var(--kpi-amber-border)",
          sparkPath: SPARKLINES[2],
        },
        {
          label: "Notices",
          value: notificationCount,
          subtitle: "Class updates",
          badge: "Sent",
          icon: <NotificationsActive sx={{ fontSize: 17 }} />,
          accent: "#EC4899",
          glow: "#F472B6",
          cardGradient: "var(--kpi-pink-bg)",
          cardBorder: "var(--kpi-pink-border)",
          sparkPath: SPARKLINES[3],
        },
      ]
    : [
        {
          label: "Students",
          value: studentCount,
          subtitle: "Active enrollments",
          badge: "+Live",
          icon: <SchoolOutlined sx={{ fontSize: 17 }} />,
          accent: "#10B981",
          glow: "#34D399",
          cardGradient: "var(--kpi-green-bg)",
          cardBorder: "var(--kpi-green-border)",
          sparkPath: SPARKLINES[0],
        },
        {
          label: "Members",
          value: staffCount,
          subtitle: "Staff & faculty",
          badge: "Active",
          icon: <GroupOutlined sx={{ fontSize: 17 }} />,
          accent: "#6366F1",
          glow: "#818CF8",
          cardGradient: "var(--kpi-indigo-bg)",
          cardBorder: "var(--kpi-indigo-border)",
          sparkPath: SPARKLINES[1],
        },
        {
          label: "Classes",
          value: classCount,
          subtitle: "Academic grades",
          badge: "Synced",
          icon: <MeetingRoomOutlined sx={{ fontSize: 17 }} />,
          accent: "#F59E0B",
          glow: "#FBBF24",
          cardGradient: "var(--kpi-amber-bg)",
          cardBorder: "var(--kpi-amber-border)",
          sparkPath: SPARKLINES[2],
        },
        {
          label: "Divisions",
          value: divisionCount,
          subtitle: "Active sections",
          badge: "100%",
          icon: <RoomPreferencesOutlined sx={{ fontSize: 17 }} />,
          accent: "#06B6D4",
          glow: "#22D3EE",
          cardGradient: "var(--kpi-cyan-bg)",
          cardBorder: "var(--kpi-cyan-border)",
          sparkPath: SPARKLINES[3],
        },
      ];

  return (
    <Grid container spacing={2}>
      {items.map((item, idx) => (
        <Grid item xs={6} sm={6} lg={3} key={item.label}>
          <KpiCard item={item} index={idx} />
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardCard;
