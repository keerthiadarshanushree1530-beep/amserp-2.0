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
      className="cosmic-glass cosmic-enter"
      style={{
        padding: "16px 18px",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        animationDelay: `${index * 60}ms`,
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* Top Row: Icon Badge + Label + Trend Chip */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 9,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              background: `${item.accent}22`,
              border: `1px solid ${item.accent}44`,
              color: item.accent,
            }}
          >
            {item.icon}
          </span>
          <span style={{ fontSize: 12.5, fontWeight: 500, color: "#94A3B8" }}>
            {item.label}
          </span>
        </div>
        <span
          style={{
            fontSize: 11,
            fontWeight: 600,
            padding: "2px 8px",
            borderRadius: 999,
            background: "rgba(16, 185, 129, 0.14)",
            border: "1px solid rgba(16, 185, 129, 0.28)",
            color: "#34D399",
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
              fontSize: 28,
              fontWeight: 700,
              lineHeight: 1.1,
              letterSpacing: "-0.025em",
              color: "#F8FAFC",
            }}
          >
            <CountUp end={Number(item.value) || 0} duration={1.4} separator="," />
          </div>
          <div style={{ fontSize: 11, color: "#64748B", marginTop: 4 }}>
            {item.subtitle}
          </div>
        </div>

        <svg width="104" height="28" viewBox="0 0 104 28" style={{ flexShrink: 0, overflow: "visible" }}>
          <defs>
            <linearGradient id={`sparkGrad-${index}`} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor={item.accent} stopOpacity="0.45" />
              <stop offset="100%" stopColor={item.glow} stopOpacity="1" />
            </linearGradient>
          </defs>
          <path
            d={item.sparkPath}
            fill="none"
            stroke={`url(#sparkGrad-${index})`}
            strokeWidth="2.2"
            strokeLinecap="round"
            style={{ filter: `drop-shadow(0 0 6px ${item.glow}80)` }}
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
          accent: "#34D399",
          glow: "#10B981",
          sparkPath: SPARKLINES[0],
        },
        {
          label: "Homework",
          value: homeWorkCount,
          subtitle: "Published tasks",
          badge: "Diary",
          icon: <House sx={{ fontSize: 17 }} />,
          accent: "#818CF8",
          glow: "#6366F1",
          sparkPath: SPARKLINES[1],
        },
        {
          label: "Classwork",
          value: classworkCount,
          subtitle: "Session logs",
          badge: "Live",
          icon: <AutoStories sx={{ fontSize: 17 }} />,
          accent: "#FBBF24",
          glow: "#F59E0B",
          sparkPath: SPARKLINES[2],
        },
        {
          label: "Notices",
          value: notificationCount,
          subtitle: "Class updates",
          badge: "Sent",
          icon: <NotificationsActive sx={{ fontSize: 17 }} />,
          accent: "#F472B6",
          glow: "#EC4899",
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
          accent: "#34D399",
          glow: "#10B981",
          sparkPath: SPARKLINES[0],
        },
        {
          label: "Members",
          value: staffCount,
          subtitle: "Staff & faculty",
          badge: "Active",
          icon: <GroupOutlined sx={{ fontSize: 17 }} />,
          accent: "#818CF8",
          glow: "#6366F1",
          sparkPath: SPARKLINES[1],
        },
        {
          label: "Classes",
          value: classCount,
          subtitle: "Academic grades",
          badge: "Synced",
          icon: <MeetingRoomOutlined sx={{ fontSize: 17 }} />,
          accent: "#FBBF24",
          glow: "#F59E0B",
          sparkPath: SPARKLINES[2],
        },
        {
          label: "Divisions",
          value: divisionCount,
          subtitle: "Active sections",
          badge: "100%",
          icon: <RoomPreferencesOutlined sx={{ fontSize: 17 }} />,
          accent: "#22D3EE",
          glow: "#06B6D4",
          sparkPath: SPARKLINES[3],
        },
      ];

  return (
    <Grid container spacing={2}>
      {items.map((item, idx) => (
        <Grid item xs={12} sm={6} md={3} key={item.label}>
          <KpiCard item={item} index={idx} />
        </Grid>
      ))}
    </Grid>
  );
};

export default DashboardCard;
