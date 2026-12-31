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
  } | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const cachedRaw = sessionStorage.getItem("amserp_stack_badge_v1");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && Date.now() - parsed.ts < 3 * 60 * 1000 && parsed.outdatedCount > 0) {
          return {
            outdatedCount: parsed.outdatedCount,
            safeUpdateCount: parsed.safeUpdateCount ?? 0,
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
      const cachedRaw = sessionStorage.getItem("amserp_stack_badge_v1");
      if (cachedRaw) {
        const parsed = JSON.parse(cachedRaw);
        if (parsed && Date.now() - parsed.ts < 3 * 60 * 1000) {
          return;
        }
      }
    } catch {}
    fetch(`${process.env.APIURL.replace(/\/$/, "")}/user/cms/system-updates/check`, {
      headers: {
        "Content-Type": "application/json",
        authorization: session.accessToken,
      },
    })
      .then((r) => r.json())
      .then((json) => {
        if (!active || !json?.success) return;
        const sum = json?.data?.summary;
        try {
          sessionStorage.setItem(
            "amserp_stack_badge_v1",
            JSON.stringify({
              ts: Date.now(),
              outdatedCount: sum?.outdatedCount ?? 0,
              safeUpdateCount: sum?.safeUpdateCount ?? 0,
            })
          );
        } catch {}
        if (sum?.outdatedCount > 0) {
          setOutdatedSummary({
            outdatedCount: sum.outdatedCount,
            safeUpdateCount: sum.safeUpdateCount ?? 0,
          });
        }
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
      gradient: "linear-gradient(90deg, #6366F1, #818CF8)",
    },
    {
      label: "Faculty & Staff",
      value: staffTotal,
      pct: Math.round((staffTotal / totalEntities) * 100),
      gradient: "linear-gradient(90deg, #8B5CF6, #C084FC)",
    },
    {
      label: "Active Classes",
      value: classTotal,
      pct: Math.round((classTotal / totalEntities) * 100),
      gradient: "linear-gradient(90deg, #EC4899, #F472B6)",
    },
    {
      label: "Class Divisions",
      value: divTotal,
      pct: Math.round((divTotal / totalEntities) * 100),
      gradient: "linear-gradient(90deg, #06B6D4, #22D3EE)",
    },
  ];

  const quickActions = [
    {
      label: "Students Directory",
      sub: `${studentTotal} enrolled`,
      url: "/student",
      badge: "Manage",
      icon: <EscalatorWarning sx={{ fontSize: 16, color: "#818CF8" }} />,
    },
    {
      label: "Attendance Register",
      sub: "Daily roll call",
      url: "/attendance",
      badge: "Today",
      icon: <ChecklistRtl sx={{ fontSize: 16, color: "#34D399" }} />,
    },
    {
      label: "Fee Collection",
      sub: "Invoices & dues",
      url: "/fee/collection",
      badge: "Finance",
      icon: <Payment sx={{ fontSize: 16, color: "#F472B6" }} />,
    },
    ...(isSuperAdmin
      ? [
          {
            label: "Schools Network",
            sub: "Tenant branches",
            url: "/school",
            badge: "Active",
            icon: <School sx={{ fontSize: 16, color: "#22D3EE" }} />,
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
            alignItems: "center",
            background:
              "linear-gradient(90deg, rgba(245, 158, 11, 0.14) 0%, rgba(99, 102, 241, 0.12) 100%)",
            border: "1px solid rgba(251, 191, 36, 0.35)",
            color: "#FDE68A",
          }}
          action={
            <Button
              size="small"
              variant="contained"
              onClick={() => router.push("/system-updates")}
              sx={{
                background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
                color: "#fff",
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
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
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
          <Grid container spacing={2}>
            <Grid item xs={12} md={8}>
              <DashboardBarChart attendance={dashboard?.attendance ?? []} />
            </Grid>
            <Grid item xs={12} md={4}>
              <DashboardBirthdayCarousel
                birthday={dashboard?.birthday ?? 0}
                attendance={dashboard?.attendance ?? []}
              />
            </Grid>
          </Grid>

          {/* Row 3: 5-col Recent Activity/Notices + 4-col Campus Distribution + 3-col Academic Core */}
          <Grid container spacing={2}>
            <Grid item xs={12} md={5}>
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
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
                    <div>
                      <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: "#F8FAFC" }}>
                        Quick Modules
                      </h3>
                      <p style={{ margin: "2px 0 0 0", fontSize: 11.5, color: "#94A3B8" }}>
                        Direct operational shortcuts
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => router.push("/student")}
                      style={{
                        background: "transparent",
                        border: "none",
                        color: "#A5B4FC",
                        fontSize: 12,
                        fontWeight: 600,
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
                          background: "rgba(255, 255, 255, 0.03)",
                          border: "1px solid rgba(255, 255, 255, 0.06)",
                          cursor: "pointer",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <span
                            style={{
                              width: 28,
                              height: 28,
                              borderRadius: 8,
                              background: "rgba(255,255,255,0.05)",
                              display: "inline-flex",
                              alignItems: "center",
                              justifyContent: "center",
                            }}
                          >
                            {act.icon}
                          </span>
                          <div>
                            <div style={{ fontSize: 12.5, fontWeight: 600, color: "#F1F5F9" }}>
                              {act.label}
                            </div>
                            <div style={{ fontSize: 11, color: "#64748B" }}>{act.sub}</div>
                          </div>
                        </div>
                        <span
                          style={{
                            fontSize: 10.5,
                            fontWeight: 600,
                            padding: "2px 9px",
                            borderRadius: 999,
                            background: "rgba(99, 102, 241, 0.16)",
                            color: "#A5B4FC",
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

            <Grid item xs={12} md={4}>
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
                }}
              >
                <div style={{ marginBottom: 12 }}>
                  <h3 style={{ margin: 0, fontSize: 14.5, fontWeight: 700, color: "#F8FAFC" }}>
                    Campus Breakdown
                  </h3>
                  <p style={{ margin: "2px 0 0 0", fontSize: 11.5, color: "#94A3B8" }}>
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
                        <span style={{ color: "#CBD5E1", fontWeight: 500 }}>
                          {row.label}
                        </span>
                        <span className="tabular-nums" style={{ color: "#F8FAFC", fontWeight: 600 }}>
                          {row.value} <span style={{ color: "#64748B", fontWeight: 400 }}>({row.pct}%)</span>
                        </span>
                      </div>
                      <div
                        style={{
                          width: "100%",
                          height: 6,
                          borderRadius: 999,
                          background: "rgba(255, 255, 255, 0.06)",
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

            <Grid item xs={12} md={3}>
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
