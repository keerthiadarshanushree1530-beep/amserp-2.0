import { Alert, Button, Grid } from "@mui/material";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import {
  ArrowForward,
  ChecklistRtl,
  EscalatorWarning,
  Payment,
  School,
} from "@mui/icons-material";
import DashboardCard from "./DashboardCard";
import DashboardBarChart from "./DashboardBarChart";
import DashboardBirthdayCarousel from "./DashboardBirthdayCarousel";
import { useSession } from "next-auth/react";
import { useDispatch, useSelector } from "react-redux";
import { fetchDashboardView } from "@/redux/slice/dashboard/dashboardViewSlice";
import DashboardAcademic from "./DashboardAcademic";
import useIsTeacher from "../Utilities/isTeacher";
import { getEffectiveRole } from "@/lib/roles";
import { fetchDashboardTeacherView } from "@/redux/slice/dashboard/dashboardTeacherViewSlice";
import DashboardNotification from "./DashboardNotification";
import DashboardShimmer from "./DashboardShimmer";

export default function Dashboard() {
  const { data: session }: any = useSession();
  const router = useRouter();
  const isTeacher = useIsTeacher();
  const role = getEffectiveRole(session);
  const isSuperAdmin = role === "SUPER_ADMIN";
  const [outdatedSummary, setOutdatedSummary] = useState<{
    outdatedCount: number;
    safeUpdateCount: number;
    manualMigrationCount?: number;
  } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const cachedRaw = sessionStorage.getItem("amserp_stack_badge_v2");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && Date.now() - parsed.ts < 3 * 60 * 1000) {
          return {
            outdatedCount: parsed.outdatedCount ?? 0,
            safeUpdateCount: parsed.safeUpdateCount ?? 0,
            manualMigrationCount: parsed.manualMigrationCount ?? 0,
          };
        }
      }
    } catch {}
    return null;
  });
  const adminStatus = useSelector(
    (state: any) => state.dashboardStoreView.status
  );
  const teacherStatus = useSelector(
    (state: any) => state.dashboardTeacherStoreView.status
  );
  const adminDashboard = useSelector(
    (state: any) => state.dashboardStoreView.data
  );
  const teacherDashboard = useSelector(
    (state: any) => state.dashboardTeacherStoreView.data
  );
  const dashboard = isTeacher ? teacherDashboard : adminDashboard;
  const status = isTeacher ? teacherStatus : adminStatus;
  const dispatch = useDispatch<any>();

  useEffect(() => {
    if (isTeacher) {
      dispatch(fetchDashboardTeacherView({ session }));
    } else {
      dispatch(fetchDashboardView({ session }));
    }
  }, []);

  useEffect(() => {
    if (!isSuperAdmin || !session?.accessToken || !process.env.APIURL) return;
    let active = true;
    try {
      const cachedRaw = sessionStorage.getItem("amserp_stack_badge_v2");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && Date.now() - parsed.ts < 3 * 60 * 1000) {
          return;
        }
      }
    } catch {}
    fetch(`${process.env.APIURL.replace(/\/$/, "")}/user/cms/system-updates/check`, {
      cache: "no-store",
      headers: {
        "Content-Type": "application/json",
        authorization: session.accessToken,
      },
    })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.success) return;
        const sum = json?.data?.summary;
        const nextSummary = {
          outdatedCount: sum?.outdatedCount ?? 0,
          safeUpdateCount: sum?.safeUpdateCount ?? 0,
          manualMigrationCount: sum?.manualMigrationCount ?? 0,
        };
        try {
          sessionStorage.setItem(
            "amserp_stack_badge_v2",
            JSON.stringify({
              ts: Date.now(),
              ...nextSummary,
            })
          );
        } catch {}
        setOutdatedSummary(nextSummary);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [isSuperAdmin, session?.accessToken]);

  const studentTotal = Number(dashboard?.totalStudent ?? 0);
  const staffTotal = Number(dashboard?.totatStaff ?? 0);
  const classTotal = Number(dashboard?.totalClass ?? 0);
  const divTotal = Number(dashboard?.totalDivision ?? 0);
  const totalEntities = Math.max(1, studentTotal + staffTotal + classTotal + divTotal);

  const distributionRows = [
    {
      label: "Students Enrolled",
      value: studentTotal,
      pct: Math.round((studentTotal / totalEntities) * 100),
      gradient: "linear-gradient(90deg, #065F46, #059669)",
    },
    {
      label: "Faculty & Staff",
      value: staffTotal,
      pct: Math.round((staffTotal / totalEntities) * 100),
      gradient: "linear-gradient(90deg, #059669, #10B981)",
    },
    {
      label: "Active Classes",
      value: classTotal,
      pct: Math.round((classTotal / totalEntities) * 100),
      gradient: "linear-gradient(90deg, #10B981, #34D399)",
    },
    {
      label: "Class Divisions",
      value: divTotal,
      pct: Math.round((divTotal / totalEntities) * 100),
      gradient: "linear-gradient(90deg, #34D399, #6EE7B7)",
    },
  ];

  const quickActions = [
    {
      label: "Students Directory",
      sub: `${studentTotal} enrolled`,
      url: "/student",
      badge: "Manage",
      icon: <EscalatorWarning sx={{ fontSize: 16, color: "#059669" }} />,
    },
    {
      label: "Attendance Register",
      sub: "Daily roll call",
      url: "/attendance",
      badge: "Today",
      icon: <ChecklistRtl sx={{ fontSize: 16, color: "#047857" }} />,
    },
    {
      label: "Fee Collection",
      sub: "Invoices & dues",
      url: "/fee/collection",
      badge: "Finance",
      icon: <Payment sx={{ fontSize: 16, color: "#D97706" }} />,
    },
    ...(isSuperAdmin
      ? [
          {
            label: "Schools Network",
            sub: "Tenant branches",
            url: "/school",
            badge: "Active",
            icon: <School sx={{ fontSize: 16, color: "#065F46" }} />,
          },
        ]
      : []),
  ];

  return (
    <>
      {isSuperAdmin && outdatedSummary && outdatedSummary.outdatedCount > 0 && (
        <Alert
          severity="warning"
          sx={{
            mb: 2,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "flex-start", sm: "center" },
            background: "var(--alert-warn-bg)",
            border: "1px solid var(--alert-warn-border)",
            color: "var(--alert-warn-text)",
            fontWeight: 600,
            "& .MuiAlert-action": {
              pl: { xs: 0, sm: 2 },
              pt: { xs: 1, sm: 0 },
              ml: { xs: 0, sm: "auto" },
            },
          }}
          action={
            <Button
              size="small"
              variant="contained"
              onClick={() => router.push("/system-updates")}
              sx={{
                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                color: "#fff",
                whiteSpace: "nowrap",
              }}
            >
              Review &amp; Auto-Update
            </Button>
          }
        >
          <strong>Platform Stack Alert:</strong> {outdatedSummary.outdatedCount} outdated
          package(s) detected across your website stacks (
          {outdatedSummary.safeUpdateCount} safe updates ready).
        </Alert>
      )}

      {status !== "loading" ? (
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          {/* Row 1: 4 KPI Cards with micro-sparklines */}
          <DashboardCard
            studentCount={dashboard?.totalStudent ?? 0}
            staffCount={dashboard?.totatStaff ?? 0}
            classCount={dashboard?.totalClass ?? 0}
            divisionCount={dashboard?.totalDivision ?? 0}
            homeWorkCount={dashboard?.totalHomeWork ?? 0}
            classworkCount={dashboard?.totalClassWork ?? 0}
            notificationCount={dashboard?.totalNotification ?? 0}
          />

          {/* Row 2: 8-col Attendance Trend Curve + 4-col Today Radial Pulse */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} lg={8}>
              <DashboardBarChart attendance={dashboard?.attendance ?? []} />
            </Grid>
            <Grid item xs={12} lg={4}>
              <DashboardBirthdayCarousel
                birthday={dashboard?.birthday ?? 0}
                attendance={dashboard?.attendance ?? []}
              />
            </Grid>
          </Grid>

          {/* Row 3: 5-col Recent Activity/Notices + 4-col Campus Distribution + 3-col Academic Core */}
          <Grid container spacing={2.5}>
            <Grid item xs={12} sm={6} lg={5}>
              {isTeacher && dashboard?.notificationList?.length > 0 ? (
                <DashboardNotification notifications={dashboard?.notificationList} />
              ) : (
                <div
                  className="cosmic-glass cosmic-enter"
                  style={{
                    padding: "18px 20px",
                    height: "100%",
                    minHeight: 220,
                    display: "flex",
                    flexDirection: "column",
                    justifyContent: "space-between",
                    animationDelay: "300ms",
                    background: "var(--card-bg)",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "var(--app-text)" }}>
                        Quick Modules
                      </h3>
                      <p style={{ margin: "2px 0 0 0", fontSize: 12, color: "var(--app-text-muted)", fontWeight: 500 }}>
                        Direct operational shortcuts
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => router.push("/student")}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "var(--primary-color)",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      View all <ArrowForward sx={{ fontSize: 13 }} />
                    </button>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {quickActions.slice(0, 4).map((act) => (
                      <div
                        key={act.url}
                        onClick={() => router.push(act.url)}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "space-between",
                          padding: "8px 11px",
                          borderRadius: 11,
                          background: "var(--card-inner-bg)",
                          border: "1px solid var(--card-inner-border)",
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span
                            style={{
                              width: 30,
                              height: 30,
                              borderRadius: 8,
                              background: "var(--pill-bg)",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {act.icon}
                          </span>
                          <div>
                            <div style={{ fontSize: 12.5, fontWeight: 700, color: "var(--app-text)" }}>
                              {act.label}
                            </div>
                            <div style={{ fontSize: 11, color: "var(--app-text-subtle)", fontWeight: 500 }}>{act.sub}</div>
                          </div>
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
                          {act.badge}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Grid>

            <Grid item xs={12} sm={6} lg={4}>
              <div
                className="cosmic-glass cosmic-enter"
                style={{
                  padding: "18px 20px",
                  height: "100%",
                  minHeight: 220,
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  animationDelay: "330ms",
                  background: "var(--breakdown-bg)",
                }}
              >
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ margin: 0, fontSize: 15, fontWeight: 800, color: "var(--app-text)" }}>
                    Campus Breakdown
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: 12, color: "var(--app-text-muted)", fontWeight: 500 }}>
                    Active headcount &amp; structure share
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  {distributionRows.map((row) => (
                    <div key={row.label}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          fontSize: 12,
                          marginBottom: 5,
                        }}
                      >
                        <span style={{ color: "var(--app-text-muted)", fontWeight: 600 }}>
                          {row.label}
                        </span>
                        <span className="tabular-nums" style={{ color: "var(--app-text)", fontWeight: 700 }}>
                          {row.value} <span style={{ color: "var(--app-text-subtle)", fontWeight: 500 }}>({row.pct}%)</span>
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: 7,
                          borderRadius: 999,
                          background: "var(--ring-track)",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: `${Math.max(6, row.pct)}%`,
                            height: "100%",
                            borderRadius: 999,
                            background: row.gradient,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Grid>

            <Grid item xs={12} sm={12} lg={3}>
              <DashboardAcademic
                academic={dashboard?.academicYear ?? []}
                isSuperAdmin={isSuperAdmin}
                outdatedSummary={outdatedSummary}
              />
            </Grid>
          </Grid>
        </div>
      ) : (
        <DashboardShimmer />
      )}
    </>
  );
}
