import React, { useEffect, useRef, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  Radio,
  RadioGroup,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import {
  CheckCircleOutline,
  LockOutlined,
  OpenInNew,
  Refresh,
  Security,
  SystemUpdateAlt,
  Visibility,
  VisibilityOff,
  WarningAmber,
} from "@mui/icons-material";
import { useSession } from "next-auth/react";
import { toast } from "react-toastify";

interface StackItem {
  name: string;
  current: string;
  latest: string;
  status: "up-to-date" | "patch" | "minor" | "major" | "unknown";
  outdated: boolean;
  autoUpdatable: boolean;
  migrationRequired?: boolean;
  pinReason?: string;
  registryUrl?: string;
}

interface StackProject {
  id: string;
  name: string;
  path?: string;
  ecosystem: string;
  autoUpdatable: boolean;
  items: StackItem[];
}

interface CheckPayload {
  checkedAt: string;
  manifestSource: string;
  autoUpdateCapability: {
    supported: boolean;
    mode: string;
    label: string;
    description: string;
  };
  summary: {
    totalChecked: number;
    outdatedCount: number;
    actionableCount?: number;
    safeUpdateCount: number;
    majorUpdateCount: number;
    autoUpdatableCount?: number;
    manualMigrationCount?: number;
    rawNewerReleaseCount?: number;
    upToDateCount: number;
    compliantCount?: number;
  };
  stacks: StackProject[];
  recentLogs: Array<{
    action?: string;
    status?: string;
    mode?: string;
    targets?: string[];
    triggeredByEmail?: string;
    message?: string;
    workflowUrl?: string;
    runId?: number;
    createdAt?: string;
  }>;
}

const API_BASE = (process.env.APIURL || "").replace(/\/$/, "");

function statusChipProps(status: StackItem["status"]) {
  switch (status) {
    case "up-to-date":
      return { label: "Up to Date", color: "success" as const };
    case "patch":
      return { label: "Patch Update", color: "info" as const };
    case "minor":
      return { label: "Minor Update", color: "warning" as const };
    case "major":
      return { label: "Major Update", color: "error" as const };
    default:
      return { label: "Check Failed", color: "default" as const };
  }
}

export default function SystemUpdates() {
  const { data: session }: any = useSession();
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<CheckPayload | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const [onlyOutdated, setOnlyOutdated] = useState(false);
  const [search, setSearch] = useState("");

  // Auto-update configuration & password confirmation modal state
  const [updateMode, setUpdateMode] = useState<"safe" | "all">("safe");
  const [selectedTargets, setSelectedTargets] = useState<string[]>([
    "backend",
    "rootCms",
    "userCms",
    "utlCms",
    "mobile",
  ]);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [modalError, setModalError] = useState("");
  const [applying, setApplying] = useState(false);
  const [githubRuns, setGithubRuns] = useState<any[]>([]);
  const [liveTracking, setLiveTracking] = useState(false);
  const lastHandledCompletedRunRef = useRef<number | null>(null);
  const dispatchedAtRef = useRef<number | null>(null);
  const sawInFlightRef = useRef(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const accessToken = session?.accessToken as string | undefined;

  const fetchStackSnapshot = async (token: string, forceRefresh = false) => {
    const checkUrl = forceRefresh
      ? `${API_BASE}/user/cms/system-updates/check?refresh=1`
      : `${API_BASE}/user/cms/system-updates/check`;
    const [res, statusRes] = await Promise.all([
      fetch(checkUrl, {
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          authorization: token,
        },
      }),
      fetch(`${API_BASE}/user/cms/system-updates/status`, {
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
          authorization: token,
        },
      }),
    ]);
    const [json, statusJson] = await Promise.all([
      res.json().catch(() => ({})),
      statusRes.json().catch(() => ({})),
    ]);
    if (!res.ok || !json?.success) {
      throw new Error(json?.meta?.message || `Request failed (${res.status})`);
    }
    const runs =
      statusRes.ok && statusJson?.success
        ? statusJson.data?.githubRuns || []
        : [];
    return { checkData: json.data as CheckPayload, runs };
  };

  const refreshStatus = async () => {
    if (!accessToken) return;
    setLoading(true);
    setErrorMsg("");
    try {
      const { checkData, runs } = await fetchStackSnapshot(accessToken, true);
      setData(checkData);
      setGithubRuns(runs);
    } catch (err: any) {
      setErrorMsg(err?.message || "Could not load stack update status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!accessToken) return;
    let active = true;
    fetchStackSnapshot(accessToken, false)
      .then(({ checkData, runs }) => {
        if (!active) return;
        setData(checkData);
        setGithubRuns(runs);
        setErrorMsg("");
      })
      .catch((err: any) => {
        if (active) {
          setErrorMsg(err?.message || "Could not load stack update status.");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [accessToken]);

  const toggleTarget = (id: string) => {
    setSelectedTargets((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleOpenConfirm = () => {
    if (selectedTargets.length === 0) {
      toast.warning("Select at least one website application to update.");
      return;
    }
    setPassword("");
    setShowPassword(false);
    setModalError("");
    setConfirmOpen(true);
  };

  const handleApplyUpdates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      setModalError("Please enter your Super Admin password.");
      return;
    }
    setApplying(true);
    setModalError("");
    try {
      const res = await fetch(`${API_BASE}/user/cms/system-updates/apply`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          authorization: session?.accessToken || "",
        },
        body: JSON.stringify({
          password,
          mode: updateMode,
          targets: selectedTargets,
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json?.success) {
        setModalError(
          json?.meta?.message || `Update rejected (HTTP ${res.status}).`
        );
        await refreshStatus();
        return;
      }
      setConfirmOpen(false);
      setPassword("");
      dispatchedAtRef.current = Date.now();
      sawInFlightRef.current = false;
      setLiveTracking(true);
      toast.success(
        json?.data?.message ||
          "Super Admin password verified. Website stack update started."
      );
      await refreshStatus();
    } catch (err: any) {
      setModalError(err?.message || "Failed to trigger website auto-update.");
    } finally {
      setApplying(false);
    }
  };

  const activeRun = githubRuns.find(
    (run) => run.status === "queued" || run.status === "in_progress" || run.status === "waiting"
  );
  const hasActiveRun = Boolean(activeRun);
  const shouldPoll = liveTracking || hasActiveRun;

  useEffect(() => {
    if (hasActiveRun) {
      sawInFlightRef.current = true;
    }
  }, [hasActiveRun]);

  useEffect(() => {
    if (!shouldPoll || !accessToken) return;

    const pollOnce = async () => {
      try {
        const statusRes = await fetch(`${API_BASE}/user/cms/system-updates/status`, {
          cache: "no-store",
          headers: {
            "Content-Type": "application/json",
            authorization: accessToken,
          },
        });
        const statusJson = await statusRes.json().catch(() => ({}));
        if (!mountedRef.current || !statusRes.ok || !statusJson?.success) return;

        const runs: any[] = statusJson.data?.githubRuns || [];
        const logs = statusJson.data?.recentLogs;
        setGithubRuns(runs);
        if (Array.isArray(logs)) {
          setData((prev) => (prev ? { ...prev, recentLogs: logs } : prev));
        }

        const dispatchedAt = dispatchedAtRef.current;
        const targetRun =
          (dispatchedAt
            ? runs.find((r) => new Date(r.createdAt).getTime() >= dispatchedAt - 30000)
            : null) || runs[0];
        if (!targetRun) return;

        if (
          targetRun.status === "queued" ||
          targetRun.status === "in_progress" ||
          targetRun.status === "waiting"
        ) {
          sawInFlightRef.current = true;
          return;
        }

        const isCompletedForThisDispatch =
          targetRun.status === "completed" &&
          (sawInFlightRef.current ||
            (dispatchedAt !== null && new Date(targetRun.createdAt).getTime() >= dispatchedAt - 30000));

        if (isCompletedForThisDispatch && lastHandledCompletedRunRef.current !== targetRun.id) {
          lastHandledCompletedRunRef.current = targetRun.id;
          dispatchedAtRef.current = null;
          sawInFlightRef.current = false;

          // Bypass server 5-minute lambda cache after a workflow finishes
          const checkRes = await fetch(`${API_BASE}/user/cms/system-updates/check?refresh=1`, {
            cache: "no-store",
            headers: {
              "Content-Type": "application/json",
              authorization: accessToken,
            },
          });
          const checkJson = await checkRes.json().catch(() => ({}));
          if (!mountedRef.current) return;
          if (checkRes.ok && checkJson?.success) {
            setData(checkJson.data);
          }
          setLiveTracking(false);
          if (targetRun.conclusion === "success") {
            toast.success("Auto-update & builds completed! Live counts refreshed.");
          } else {
            toast.error(`Auto-update finished with status: ${targetRun.conclusion || "failed"}. Check build log.`);
          }
        }
      } catch (_) {}
    };

    const pollTimer = setInterval(pollOnce, 5000);

    return () => {
      clearInterval(pollTimer);
    };
  }, [shouldPoll, accessToken]);

  const term = search.trim().toLowerCase();
  const filteredStacks = (data?.stacks || [])
    .map((proj) => ({
      ...proj,
      items: proj.items.filter((item) => {
        if (onlyOutdated && !item.outdated) return false;
        if (term && !item.name.toLowerCase().includes(term) && !proj.name.toLowerCase().includes(term)) {
          return false;
        }
        return true;
      }),
    }))
    .filter((proj) => proj.items.length > 0);

  return (
    <Box sx={{ pb: 4 }}>
      <Stack
        direction={{ xs: "column", md: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", md: "center" }}
        spacing={2}
        sx={{ mb: 2.5 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "text.primary" }}>
            Platform Stack Monitor &amp; Auto-Updater
          </Typography>
          <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
            Super Admin security console to inspect outdated technologies across
            Backend, Web CMS modules, and Mobile App (Android APK &amp; iOS), and authorize verified full-system updates.
          </Typography>
        </Box>
        <Stack
          direction="row"
          spacing={1.2}
          flexWrap="wrap"
          useFlexGap
          sx={{ flexShrink: 0, width: { xs: "100%", md: "auto" } }}
        >
          <Button
            variant="outlined"
            startIcon={loading ? <CircularProgress size={16} /> : <Refresh />}
            onClick={refreshStatus}
            disabled={loading}
            sx={{
              borderColor: "var(--card-border)",
              color: "var(--control-text)",
              background: "var(--control-bg)",
              fontWeight: 700,
              whiteSpace: "nowrap",
              flex: { xs: "1 1 140px", sm: "0 0 auto" },
            }}
          >
            Re-Scan Stacks
          </Button>
          <Button
            variant="contained"
            startIcon={<SystemUpdateAlt />}
            onClick={handleOpenConfirm}
            disabled={loading || !data}
            sx={{
              background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
              color: "#FFFFFF",
              fontWeight: 700,
              "&:hover": { background: "linear-gradient(135deg, #047857 0%, #065F46 100%)" },
              whiteSpace: "nowrap",
              flex: { xs: "1 1 220px", sm: "0 0 auto" },
            }}
          >
            Auto-Update Entire Website &amp; App
          </Button>
        </Stack>
      </Stack>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {errorMsg}
        </Alert>
      )}

      {loading && !data ? (
        <Card sx={{ p: 6, textAlign: "center" }}>
          <CircularProgress sx={{ color: "var(--primary-color)", mb: 2 }} />
          <Typography variant="body1" sx={{ color: "text.primary", fontWeight: 600 }}>
            Checking live npm, pub.dev, and Node.js LTS registries across all stacks...
          </Typography>
        </Card>
      ) : (
        data && (
          <>
            {(liveTracking || activeRun) && (
              <Card
                sx={{
                  mb: 2.5,
                  border: "1px solid var(--header-border)",
                  background: "var(--header-bg)",
                }}
              >
                <CardContent>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={1.5}
                    sx={{ mb: 1 }}
                  >
                    <Box>
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "text.primary" }}>
                        Real-Time Cloud Auto-Update Running...
                      </Typography>
                      <Typography variant="body2" sx={{ color: "text.secondary", fontWeight: 500 }}>
                        {activeRun
                          ? `GitHub Actions Run #${activeRun.id} (${activeRun.status})${
                              activeRun.currentJob ? ` · ${activeRun.currentJob}` : ""
                            }${activeRun.currentStep ? ` — ${activeRun.currentStep}` : ""}. Auto-refreshing every 5s.`
                          : "Dispatching workflow to GitHub Actions... Auto-refreshing every 5s."}
                      </Typography>
                    </Box>
                    {activeRun?.url && (
                      <Button
                        size="small"
                        variant="outlined"
                        href={activeRun.url}
                        target="_blank"
                        rel="noreferrer"
                        endIcon={<OpenInNew fontSize="small" />}
                        sx={{ borderColor: "var(--card-border)", color: "var(--control-text)", fontWeight: 700 }}
                      >
                        Live Build Log
                      </Button>
                    )}
                  </Stack>
                  <LinearProgress
                    sx={{
                      borderRadius: 2,
                      backgroundColor: "rgba(16, 185, 129, 0.18)",
                      "& .MuiLinearProgress-bar": {
                        background: "linear-gradient(90deg, #059669, #34D399)",
                      },
                    }}
                  />
                </CardContent>
              </Card>
            )}
            {(data.summary.autoUpdatableCount ?? data.summary.outdatedCount) === 0 ? (
              <Alert
                severity="success"
                icon={<CheckCircleOutline />}
                sx={{ mb: 2.5, alignItems: "center" }}
              >
                <strong>All {data.summary.totalChecked} tracked stacks are up to date!</strong>{" "}
                {(data.summary.manualMigrationCount ?? 0) > 0
                  ? `${data.summary.upToDateCount} on latest release · ${data.summary.manualMigrationCount} major framework release(s) (Node 24, Express 4, Tailwind 3, MUI 6, etc.) intentionally pinned for compatibility. Running Password & Update System will verify builds and rebuild Android APK & iOS IPA.`
                  : "All dependencies are on their latest compatible releases."}
              </Alert>
            ) : (
              <Alert
                severity="warning"
                icon={<WarningAmber />}
                sx={{ mb: 2.5, alignItems: "center" }}
              >
                <strong>
                  {data.summary.outdatedCount} outdated package(s) ready to update
                </strong>{" "}
                across your platform ({data.summary.safeUpdateCount} safe
                patch/minor updates, {data.summary.majorUpdateCount} compatible major
                releases
                {(data.summary.manualMigrationCount ?? 0) > 0
                  ? `; ${data.summary.manualMigrationCount} pinned for manual review`
                  : ""}
                ).
              </Alert>
            )}

            {/* Summary KPI Cards */}
            <Grid container spacing={2} sx={{ mb: 2.5 }}>
              <Grid item xs={6} md={3}>
                <Card sx={{ background: "var(--kpi-amber-bg) !important", borderColor: "var(--kpi-amber-border) !important" }}>
                  <CardContent>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700 }}>
                      Outdated Packages
                    </Typography>
                    <Typography
                      variant="h4"
                      className="tabular-nums"
                      sx={{ fontWeight: 800, color: data.summary.outdatedCount > 0 ? "#F59E0B" : "#10B981" }}
                    >
                      {data.summary.outdatedCount}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
                      {data.summary.outdatedCount === 0
                        ? `0 pending out of ${data.summary.totalChecked}`
                        : `out of ${data.summary.totalChecked} tracked`}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card sx={{ background: "var(--kpi-cyan-bg) !important", borderColor: "var(--kpi-cyan-border) !important" }}>
                  <CardContent>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700 }}>
                      Safe Auto-Updates
                    </Typography>
                    <Typography variant="h4" className="tabular-nums" sx={{ fontWeight: 800, color: "#06B6D4" }}>
                      {data.summary.safeUpdateCount}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
                      Patch &amp; minor releases
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card sx={{ background: "var(--kpi-pink-bg) !important", borderColor: "var(--kpi-pink-border) !important" }}>
                  <CardContent>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700 }}>
                      Major Pinned (LTS)
                    </Typography>
                    <Typography
                      variant="h4"
                      className="tabular-nums"
                      sx={{
                        fontWeight: 800,
                        color: data.summary.majorUpdateCount > 0 ? "#F43F5E" : "#0EA5E9",
                      }}
                    >
                      {data.summary.manualMigrationCount ?? data.summary.majorUpdateCount}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
                      Held for compatibility stability
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
              <Grid item xs={6} md={3}>
                <Card sx={{ background: "var(--kpi-green-bg) !important", borderColor: "var(--kpi-green-border) !important" }}>
                  <CardContent>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 700 }}>
                      Up to Date
                    </Typography>
                    <Typography variant="h4" className="tabular-nums" sx={{ fontWeight: 800, color: "#10B981" }}>
                      {data.summary.outdatedCount === 0
                        ? data.summary.compliantCount ?? data.summary.totalChecked
                        : data.summary.upToDateCount}
                    </Typography>
                    <Typography variant="caption" sx={{ color: "text.secondary", fontWeight: 500 }}>
                      Checked {new Date(data.checkedAt).toLocaleTimeString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Latest Cloud Build & Mobile Artifacts Summary */}
            {githubRuns[0] && (
              <Card sx={{ mb: 2.5 }}>
                <CardContent sx={{ py: 1.75, "&:last-child": { pb: 1.75 } }}>
                  <Stack
                    direction={{ xs: "column", md: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", md: "center" }}
                    spacing={1.5}
                  >
                    <Stack direction="row" spacing={1.2} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="subtitle2" sx={{ fontWeight: 800, color: "text.primary" }}>
                        Latest Cloud Build #{githubRuns[0].id}
                      </Typography>
                      <Chip
                        size="small"
                        label={
                          githubRuns[0].status === "completed"
                            ? (githubRuns[0].conclusion || "completed").toUpperCase()
                            : githubRuns[0].status.toUpperCase()
                        }
                        color={
                          githubRuns[0].conclusion === "success"
                            ? "success"
                            : githubRuns[0].conclusion === "failure"
                              ? "error"
                              : "info"
                        }
                      />
                      <Typography variant="caption" color="text.secondary">
                        {new Date(githubRuns[0].updatedAt || githubRuns[0].createdAt).toLocaleString()}
                      </Typography>
                    </Stack>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      {Array.isArray(githubRuns[0].artifacts) &&
                        githubRuns[0].artifacts.map((art: any) => (
                          <Chip
                            key={art.id || art.name}
                            size="small"
                            color="success"
                            variant="outlined"
                            label={`${art.name}${art.sizeInBytes ? ` (${(art.sizeInBytes / (1024 * 1024)).toFixed(1)} MB)` : ""}`}
                            component="a"
                            href={`${githubRuns[0].url}#artifacts`}
                            target="_blank"
                            rel="noreferrer"
                            clickable
                          />
                        ))}
                      <Button
                        size="small"
                        variant="outlined"
                        href={githubRuns[0].url}
                        target="_blank"
                        rel="noreferrer"
                        endIcon={<OpenInNew fontSize="small" />}
                        sx={{ borderColor: "var(--card-border)", color: "var(--control-text)", fontWeight: 700 }}
                      >
                        Build Log
                      </Button>
                    </Stack>
                  </Stack>
                </CardContent>
              </Card>
            )}

            {/* Auto-Update Controls */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Stack
                  direction={{ xs: "column", md: "row" }}
                  justifyContent="space-between"
                  alignItems={{ xs: "flex-start", md: "center" }}
                  spacing={2}
                >
                  <Box sx={{ flex: 1, minWidth: 0, width: "100%" }}>
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 0.5 }}>
                      <Security sx={{ color: "var(--primary-color)", fontSize: 20 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 800, color: "text.primary" }}>
                        Website &amp; Mobile Auto-Update Configuration
                      </Typography>
                      <Chip
                        size="small"
                        label={data.autoUpdateCapability.label}
                        color={data.autoUpdateCapability.supported ? "success" : "warning"}
                      />
                    </Stack>
                    <Typography variant="body2" sx={{ mb: 1.5, color: "text.secondary", fontWeight: 500, wordBreak: "break-word" }}>
                      {data.autoUpdateCapability.description}
                    </Typography>

                    <RadioGroup
                      value={updateMode}
                      onChange={(e) => setUpdateMode(e.target.value as "safe" | "all")}
                      sx={{
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        gap: { xs: 0.5, sm: 2 },
                      }}
                    >
                      <FormControlLabel
                        value="safe"
                        control={<Radio size="small" />}
                        label="Safe Updates Only (Patch & Minor — Recommended)"
                        sx={{ color: "text.primary", mr: 0 }}
                      />
                      <FormControlLabel
                        value="all"
                        control={<Radio size="small" />}
                        label="Full Upgrade (Includes Major Versions)"
                        sx={{ color: "text.primary", mr: 0 }}
                      />
                    </RadioGroup>

                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        gap: { xs: 0.5, sm: 1.5 },
                        mt: 1,
                      }}
                    >
                      {[
                        { id: "backend", label: "Backend API (f12-sm)" },
                        { id: "rootCms", label: "Main CMS Host" },
                        { id: "userCms", label: "User CMS Remote" },
                        { id: "utlCms", label: "Utilities CMS Remote" },
                        { id: "mobile", label: "Mobile App (Android APK & iOS IPA)" },
                      ].map((target) => (
                        <FormControlLabel
                          key={target.id}
                          control={
                            <Checkbox
                              size="small"
                              checked={selectedTargets.includes(target.id)}
                              onChange={() => toggleTarget(target.id)}
                            />
                          }
                          label={target.label}
                          sx={{ color: "text.primary", mr: 0, width: { xs: "100%", sm: "auto" } }}
                        />
                      ))}
                    </Box>
                  </Box>

                  <Button
                    variant="contained"
                    size="large"
                    startIcon={<LockOutlined />}
                    onClick={handleOpenConfirm}
                    sx={{
                      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      color: "#FFFFFF",
                      fontWeight: 700,
                      "&:hover": { background: "linear-gradient(135deg, #047857 0%, #065F46 100%)" },
                      whiteSpace: "nowrap",
                    }}
                  >
                    Password &amp; Update System
                  </Button>
                </Stack>
              </CardContent>
            </Card>

            {/* Filters */}
            <Stack
              direction={{ xs: "column", sm: "row" }}
              spacing={2}
              alignItems={{ xs: "stretch", sm: "center" }}
              sx={{ mb: 2 }}
            >
              <TextField
                size="small"
                placeholder="Filter package or project..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                sx={{ width: { xs: "100%", sm: 260 }, minWidth: 0, backgroundColor: "var(--card-inner-bg)", borderRadius: 2 }}
              />
              <FormControlLabel
                control={
                  <Checkbox
                    checked={onlyOutdated}
                    onChange={(e) => setOnlyOutdated(e.target.checked)}
                  />
                }
                label="Show outdated packages only"
                sx={{ color: "text.primary", fontWeight: 600 }}
              />
            </Stack>

            {/* Grouped Stacks */}
            <Stack spacing={2.5} sx={{ mb: 3 }}>
              {filteredStacks.length === 0 ? (
                <Card sx={{ p: 3, textAlign: "center" }}>
                  <Typography color="text.secondary">
                    No packages match the current filter.
                  </Typography>
                </Card>
              ) : (
                filteredStacks.map((proj) => {
                  const actionableInProj = proj.items.filter(
                    (i) => i.outdated && i.autoUpdatable
                  ).length;
                  const heldInProj = proj.items.filter(
                    (i) => i.outdated && !i.autoUpdatable
                  ).length;
                  return (
                    <Card key={proj.id}>
                      <CardContent>
                        <Stack
                          direction="row"
                          justifyContent="space-between"
                          alignItems="center"
                          sx={{ mb: 1.5 }}
                        >
                          <Box>
                            <Typography variant="subtitle1" sx={{ fontWeight: 700 }}>
                              {proj.name}
                            </Typography>
                            {proj.path && (
                              <Typography variant="caption" color="text.secondary">
                                {proj.path} ({proj.ecosystem})
                              </Typography>
                            )}
                          </Box>
                          <Stack direction="row" spacing={1}>
                            <Chip
                              size="small"
                              label={
                                actionableInProj > 0
                                  ? `${actionableInProj} Outdated`
                                  : "Up to Date"
                              }
                              color={actionableInProj > 0 ? "warning" : "success"}
                            />
                            {heldInProj > 0 && (
                              <Chip
                                size="small"
                                variant="outlined"
                                label={`${heldInProj} Major Pinned`}
                              />
                            )}
                            {proj.id === "mobile" ? (
                              <Chip size="small" color="info" variant="outlined" label="APK & iOS Cloud Build" />
                            ) : !proj.autoUpdatable ? (
                              <Chip size="small" variant="outlined" label="Manual SDK Update" />
                            ) : null}
                          </Stack>
                        </Stack>

                        <TableContainer>
                          <Table size="small">
                            <TableHead>
                              <TableRow>
                                <TableCell sx={{ fontWeight: 700 }}>Stack / Package</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Current Version</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Latest Stable</TableCell>
                                <TableCell sx={{ fontWeight: 700 }}>Status</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700 }}>
                                  Registry
                                </TableCell>
                              </TableRow>
                            </TableHead>
                            <TableBody>
                              {proj.items.map((item) => {
                                const chip = statusChipProps(item.status);
                                return (
                                  <TableRow key={`${proj.id}-${item.name}`}>
                                    <TableCell sx={{ fontFamily: "monospace", fontWeight: 700, color: "text.primary" }}>
                                      {item.name}
                                    </TableCell>
                                    <TableCell sx={{ fontFamily: "monospace", color: "text.secondary" }}>
                                      {item.current}
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        fontFamily: "monospace",
                                        fontWeight: item.outdated ? 700 : 500,
                                        color: item.outdated ? "#F59E0B" : "#10B981",
                                      }}
                                    >
                                      {item.latest}
                                    </TableCell>
                                    <TableCell>
                                      {item.outdated && !item.autoUpdatable ? (
                                        <Tooltip
                                          title={
                                            item.pinReason ||
                                            "Major framework version requires manual code migration."
                                          }
                                          arrow
                                        >
                                          <Chip
                                            size="small"
                                            label="Manual Migration"
                                            color="warning"
                                            variant="outlined"
                                          />
                                        </Tooltip>
                                      ) : (
                                        <Chip size="small" label={chip.label} color={chip.color} />
                                      )}
                                    </TableCell>
                                    <TableCell align="right">
                                      {item.registryUrl && (
                                        <IconButton
                                          size="small"
                                          href={item.registryUrl}
                                          target="_blank"
                                          rel="noreferrer"
                                        >
                                          <OpenInNew fontSize="inherit" />
                                        </IconButton>
                                      )}
                                    </TableCell>
                                  </TableRow>
                                );
                              })}
                            </TableBody>
                          </Table>
                        </TableContainer>
                      </CardContent>
                    </Card>
                  );
                })
              )}
            </Stack>

            {/* GitHub Workflow Runs (if linked) & Audit Logs */}
            {githubRuns.length > 0 && (
              <Card sx={{ mb: 2.5 }}>
                <CardContent>
                  <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                    Recent Cloud Auto-Update Workflow Runs
                  </Typography>
                  <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Run ID</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Conclusion</TableCell>
                        <TableCell>APK / iOS Builds</TableCell>
                        <TableCell>Started</TableCell>
                        <TableCell align="right">Build Log</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {githubRuns.map((run) => (
                        <TableRow key={run.id}>
                          <TableCell>{run.id}</TableCell>
                          <TableCell>{run.status}</TableCell>
                          <TableCell
                            sx={{
                              fontWeight: 600,
                              color:
                                run.conclusion === "success"
                                  ? "#10B981"
                                  : run.conclusion === "failure"
                                    ? "#F43F5E"
                                    : "inherit",
                            }}
                          >
                            {run.conclusion || "in progress"}
                          </TableCell>
                          <TableCell>
                            {Array.isArray(run.artifacts) && run.artifacts.length > 0 ? (
                              <Stack direction="row" spacing={0.5} flexWrap="wrap">
                                {run.artifacts.map((art: any) => (
                                  <Chip
                                    key={art.id || art.name}
                                    size="small"
                                    color="success"
                                    label={`${art.name}${art.sizeInBytes ? ` (${(art.sizeInBytes / (1024 * 1024)).toFixed(1)} MB)` : ""}`}
                                    component="a"
                                    href={`${run.url}#artifacts`}
                                    target="_blank"
                                    rel="noreferrer"
                                    clickable
                                  />
                                ))}
                              </Stack>
                            ) : (
                              <Typography variant="caption" color="text.secondary">
                                {run.status === "completed"
                                  ? run.conclusion === "failure"
                                    ? "Build failed (see View Run)"
                                    : "Web/Backend only"
                                  : "Building..."}
                              </Typography>
                            )}
                          </TableCell>
                          <TableCell>{new Date(run.createdAt).toLocaleString()}</TableCell>
                          <TableCell align="right">
                            <Button
                              size="small"
                              href={run.url}
                              target="_blank"
                              rel="noreferrer"
                              endIcon={<OpenInNew fontSize="small" />}
                            >
                              View Run
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  </TableContainer>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, mb: 1 }}>
                  Super Admin Update Audit Trail
                </Typography>
                {data.recentLogs.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No update attempts recorded yet.
                  </Typography>
                ) : (
                  <TableContainer>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>Timestamp</TableCell>
                        <TableCell>Status</TableCell>
                        <TableCell>Mode</TableCell>
                        <TableCell>Authorized By</TableCell>
                        <TableCell>Details</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.recentLogs.map((log, idx) => (
                        <TableRow key={idx}>
                          <TableCell>
                            {log.createdAt ? new Date(log.createdAt).toLocaleString() : "-"}
                          </TableCell>
                          <TableCell>
                            <Chip
                              size="small"
                              label={log.status || "LOG"}
                              color={
                                log.status === "DISPATCHED" || log.status === "COMPLETED"
                                  ? "success"
                                  : log.status?.includes("REJECTED") || log.status?.includes("FAILED")
                                  ? "error"
                                  : "warning"
                              }
                            />
                          </TableCell>
                          <TableCell>{log.mode || "-"}</TableCell>
                          <TableCell>{log.triggeredByEmail || "-"}</TableCell>
                          <TableCell>
                            <Stack direction="row" spacing={1} alignItems="center">
                              <span>{log.message || "-"}</span>
                              {log.workflowUrl && (
                                <IconButton
                                  size="small"
                                  href={log.workflowUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  aria-label="Open workflow run"
                                >
                                  <OpenInNew fontSize="inherit" />
                                </IconButton>
                              )}
                            </Stack>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                  </TableContainer>
                )}
              </CardContent>
            </Card>
          </>
        )
      )}

      {/* Super Admin Password Verification Modal */}
      <Dialog
        open={confirmOpen}
        onClose={() => !applying && setConfirmOpen(false)}
        maxWidth="sm"
        fullWidth
      >
        <form onSubmit={handleApplyUpdates}>
          <DialogTitle sx={{ fontWeight: 700 }}>
            Authorize Full System Auto-Update
          </DialogTitle>
          <DialogContent>
            <Alert severity="info" sx={{ mb: 2 }}>
              This will run a <strong>{updateMode === "all" ? "Full Upgrade (including Major)" : "Safe Patch & Minor"}</strong> update
              for: <strong>{selectedTargets.join(", ")}</strong>, verify builds (plus rebuild Android APK & iOS IPA if Mobile is selected), and deploy live services.
            </Alert>
            <Typography variant="body2" sx={{ mb: 2 }}>
              For security, enter your <strong>Super Admin password</strong> to
              confirm and trigger this update:
            </Typography>
            <TextField
              fullWidth
              autoFocus
              required
              type={showPassword ? "text" : "password"}
              label="Super Admin Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={applying}
              InputProps={{
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword((prev) => !prev)}
                      edge="end"
                    >
                      {showPassword ? <VisibilityOff /> : <Visibility />}
                    </IconButton>
                  </InputAdornment>
                ),
              }}
            />
            {modalError && (
              <Alert severity="error" sx={{ mt: 2 }}>
                {modalError}
              </Alert>
            )}
          </DialogContent>
          <DialogActions sx={{ px: 3, pb: 2 }}>
            <Button onClick={() => setConfirmOpen(false)} disabled={applying}>
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={applying}
              startIcon={applying ? <CircularProgress size={16} color="inherit" /> : <LockOutlined />}
              sx={{
                background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                color: "#FFFFFF",
                fontWeight: 700,
                "&:hover": { background: "linear-gradient(135deg, #047857 0%, #065F46 100%)" },
              }}
            >
              {applying ? "Verifying & Updating..." : "Verify Password & Start Update"}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
}
