import * as React from "react";
import { styled, Theme, CSSObject, useTheme } from "@mui/material/styles";
import Box from "@mui/material/Box";
import MuiDrawer from "@mui/material/Drawer";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import { DrawerProps } from "@/interface/utl";
import {
  AutoAwesome,
  ChevronLeft,
  ChevronRight,
  Close,
  DateRange,
  Logout,
  Menu as MenuIcon,
  Refresh,
  Search,
  WbSunnyOutlined,
} from "@mui/icons-material";
import "tailwindcss/tailwind.css";
import { useRouter } from "next/router";
import { signOut } from "next-auth/react";
import UtlModal from "./UtlModal";
import {
  Dialog,
  IconButton,
  Menu,
  Tooltip,
  useMediaQuery,
} from "@mui/material";
import UtlGlobalSearch from "./UtlGlobalSearch";

const drawerWidth = 248;

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
  background:
    "linear-gradient(180deg, rgba(13, 17, 34, 0.92) 0%, rgba(9, 12, 24, 0.95) 100%)",
  backdropFilter: "blur(26px) saturate(140%)",
  borderRight: "1px solid rgba(255, 255, 255, 0.08)",
  boxShadow: "8px 0 32px rgba(0, 0, 0, 0.45)",
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: `calc(${theme.spacing(8)} + 4px)`,
  [theme.breakpoints.up("sm")]: {
    width: `calc(${theme.spacing(9)} + 2px)`,
  },
  background:
    "linear-gradient(180deg, rgba(13, 17, 34, 0.92) 0%, rgba(9, 12, 24, 0.95) 100%)",
  backdropFilter: "blur(26px) saturate(140%)",
  borderRight: "1px solid rgba(255, 255, 255, 0.08)",
});

const StyledDrawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open" && prop !== "drawerColor",
})<{ open?: boolean; drawerColor?: string }>(({ theme, open }) => ({
  width: drawerWidth,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": openedMixin(theme),
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": closedMixin(theme),
  }),
}));

const OVERVIEW_URLS = new Set([
  "/",
  "/school",
  "/role-management",
  "/system-updates",
  "/profile",
]);

function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatHeaderDate(): string {
  try {
    return new Date().toLocaleDateString("en-US", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });
  } catch {
    return "";
  }
}

export default function UtlDrawer({
  children,
  title,
  menuItem = [],
  image,
  sessionTitle,
  profileImage,
  color,
  isLoginPage,
  pathname,
  globalSearchProps,
  userName,
  userRole,
  academicLabel,
  badgeCounts,
}: DrawerProps) {
  const router: any = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));
  const [manualOpen, setManualOpen] = React.useState<boolean | null>(null);
  const open = manualOpen !== null ? manualOpen : !isMobile;
  const activeGroupText = React.useMemo(() => {
    const activeGroup = (menuItem || []).find((m: any) =>
      m?.multiMenu?.some((sub: any) => sub?.url === pathname)
    );
    return activeGroup?.text || null;
  }, [pathname, menuItem]);

  const [manualMenuKey, setManualMenuKey] = React.useState<{
    path: string;
    key: string | null;
  } | null>(null);
  const openMenuKey =
    manualMenuKey && manualMenuKey.path === pathname
      ? manualMenuKey.key
      : activeGroupText;
  const setOpenMenuKey = (nextKey: string | null) =>
    setManualMenuKey({ path: pathname, key: nextKey });
  const [cmdOpen, setCmdOpen] = React.useState(false);
  const [cmdQuery, setCmdQuery] = React.useState("");
  const [logoutModalState, setLogoutModalState] = React.useState<any>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  // Global Cmd+K / Ctrl+K shortcut
  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setCmdOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const logout = () => {
    setLogoutModalState({
      isOpenDelete: true,
      titleDelete: "Confirm Action",
      body: "Are you sure do you want to logout?",
      btnTxt: "Confirm!",
      cancelTxt: "Cancel",
      handleSubmit: () => handleLogout(),
    });
  };

  const handleLogout = async () => {
    try {
      await signOut();
      window.location.href = `/auth/login`;
      localStorage.setItem("shortCode", "");
    } catch (error) {
      console.error("Error signing out:", error);
    }
  };

  const handleDrawer = () => {
    setManualOpen(!open);
  };

  const changePage = (route: string) => {
    if (!route) return;
    router.push({ pathname: route }, undefined, { shallow: true });
  };

  const flatRoutes = React.useMemo(() => {
    const list: Array<{ label: string; group: string; url: string; icon: any }> = [];
    for (const item of menuItem || []) {
      if (item?.url) {
        list.push({ label: item.text, group: "Menu", url: item.url, icon: item.icon });
      }
      if (Array.isArray(item?.multiMenu)) {
        for (const sub of item.multiMenu) {
          list.push({
            label: `${item.text} / ${sub.text}`,
            group: item.text,
            url: sub.url,
            icon: sub.icon || item.icon,
          });
        }
      }
    }
    return list;
  }, [menuItem]);

  const activeRouteLabel = React.useMemo(() => {
    const match = flatRoutes.find((r) => r.url === pathname);
    return match ? match.label : title || "Workspace";
  }, [flatRoutes, pathname, title]);

  const overviewItems = (menuItem || []).filter(
    (item: any) => !item?.multiMenu && OVERVIEW_URLS.has(item?.url)
  );
  const workspaceItems = (menuItem || []).filter(
    (item: any) => item?.multiMenu || !OVERVIEW_URLS.has(item?.url)
  );

  const displayName = userName?.trim() || sessionTitle || "Administrator";
  const displayRole = userRole?.trim() || "Workspace";
  const initials = displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((s) => s[0]?.toUpperCase() || "")
    .join("") || "A";

  const filteredCmdRoutes = flatRoutes.filter((r) =>
    r.label.toLowerCase().includes(cmdQuery.trim().toLowerCase())
  );

  const renderMenuGroup = (items: any[]) =>
    items.map((item: any, index: number) => {
      const IconComponent = item.icon;
      const isDirectActive = !item?.multiMenu && pathname === item?.url;
      const hasActiveChild =
        Array.isArray(item?.multiMenu) &&
        item.multiMenu.some((sub: any) => sub?.url === pathname);
      const isActive = isDirectActive || hasActiveChild;
      const isExpanded = openMenuKey === item.text;
      const badge = item?.url && badgeCounts ? badgeCounts[item.url] : undefined;

      return (
        <ListItem key={`${item.text}-${index}`} disablePadding sx={{ display: "block", mb: 0.4 }}>
          <Tooltip title={!open ? item.text : ""} placement="right" arrow>
            <ListItemButton
              onClick={() => {
                if (item?.multiMenu) {
                  setOpenMenuKey(isExpanded ? null : item.text);
                  if (!hasActiveChild && item.multiMenu[0]?.url) {
                    changePage(item.multiMenu[0].url);
                  }
                } else {
                  changePage(item.url);
                }
              }}
              sx={{
                mx: open ? 1.25 : 1,
                px: open ? 1.5 : 0,
                py: 0.9,
                minHeight: 40,
                borderRadius: "12px",
                justifyContent: open ? "flex-start" : "center",
                position: "relative",
                background: isActive
                  ? "linear-gradient(90deg, rgba(99, 102, 241, 0.34) 0%, rgba(139, 92, 246, 0.16) 100%)"
                  : "transparent",
                border: isActive
                  ? "1px solid rgba(129, 140, 248, 0.38)"
                  : "1px solid transparent",
                boxShadow: isActive
                  ? "inset 0 1px 0 rgba(255,255,255,0.12), 0 6px 18px -6px rgba(99, 102, 241, 0.45)"
                  : "none",
                "&:hover": {
                  background: isActive
                    ? "linear-gradient(90deg, rgba(99, 102, 241, 0.42) 0%, rgba(139, 92, 246, 0.22) 100%)"
                    : "rgba(255, 255, 255, 0.05)",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: open ? 1.4 : 0,
                  justifyContent: "center",
                  color: isActive ? "#A5B4FC" : "#94A3B8",
                }}
              >
                {IconComponent && <IconComponent sx={{ fontSize: 19 }} />}
              </ListItemIcon>
              {open && (
                <span
                  style={{
                    fontSize: "13.5px",
                    fontWeight: isActive ? 600 : 500,
                    color: isActive ? "#F8FAFC" : "#CBD5E1",
                    flex: 1,
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.text}
                </span>
              )}
              {open && badge !== undefined && badge !== 0 && (
                <span
                  style={{
                    fontSize: "10.5px",
                    fontWeight: 700,
                    padding: "1px 7px",
                    borderRadius: "999px",
                    background: "linear-gradient(135deg, #EC4899, #F43F5E)",
                    color: "#FFFFFF",
                    boxShadow: "0 0 12px rgba(236, 72, 153, 0.55)",
                    marginLeft: 6,
                  }}
                >
                  {badge}
                </span>
              )}
              {open && item?.multiMenu && (
                <ChevronRight
                  sx={{
                    fontSize: 17,
                    color: isActive ? "#A5B4FC" : "#64748B",
                    transform: isExpanded ? "rotate(90deg)" : "rotate(0deg)",
                    transition: "transform 0.2s ease",
                  }}
                />
              )}
            </ListItemButton>
          </Tooltip>

          {open && item?.multiMenu && isExpanded && (
            <div
              style={{
                marginLeft: 26,
                marginRight: 12,
                marginTop: 4,
                marginBottom: 4,
                paddingLeft: 10,
                borderLeft: "1px solid rgba(129, 140, 248, 0.25)",
                display: "flex",
                flexDirection: "column",
                gap: 2,
              }}
            >
              {item.multiMenu.map((subItem: any, subIndex: number) => {
                const SubIcon = subItem.icon;
                const subActive = subItem?.url === pathname;
                return (
                  <ListItemButton
                    key={subIndex}
                    onClick={() => changePage(subItem.url)}
                    sx={{
                      px: 1.25,
                      py: 0.6,
                      borderRadius: "9px",
                      minHeight: 33,
                      background: subActive ? "rgba(99, 102, 241, 0.22)" : "transparent",
                      "&:hover": { background: "rgba(255, 255, 255, 0.05)" },
                    }}
                  >
                    {SubIcon && (
                      <SubIcon
                        sx={{
                          fontSize: 15,
                          mr: 1.1,
                          color: subActive ? "#A5B4FC" : "#64748B",
                        }}
                      />
                    )}
                    <span
                      style={{
                        fontSize: "12.5px",
                        fontWeight: subActive ? 600 : 400,
                        color: subActive ? "#F8FAFC" : "#94A3B8",
                      }}
                    >
                      {subItem.text}
                    </span>
                  </ListItemButton>
                );
              })}
            </div>
          )}

          {!open && item?.multiMenu && isExpanded && (
            <Menu
              open={Boolean(item?.multiMenu && isExpanded)}
              onClose={() => setOpenMenuKey(null)}
              anchorOrigin={{ vertical: "top", horizontal: "left" }}
              transformOrigin={{ vertical: "top", horizontal: "left" }}
              PaperProps={{
                style: {
                  marginTop: "90px",
                  marginLeft: "76px",
                  minWidth: 185,
                },
              }}
            >
              {item.multiMenu.map((subItem: any, subIndex: number) => {
                const SubIcon = subItem.icon;
                const subActive = subItem?.url === pathname;
                return (
                  <ListItemButton
                    key={subIndex}
                    onClick={() => {
                      changePage(subItem.url);
                      setOpenMenuKey(null);
                    }}
                    sx={{
                      px: 2,
                      py: 0.8,
                      background: subActive ? "rgba(99, 102, 241, 0.25)" : "transparent",
                    }}
                  >
                    {SubIcon && <SubIcon sx={{ fontSize: 16, mr: 1.2, color: "#A5B4FC" }} />}
                    <span style={{ fontSize: 13, color: subActive ? "#fff" : "#CBD5E1" }}>
                      {subItem.text}
                    </span>
                  </ListItemButton>
                );
              })}
            </Menu>
          )}
        </ListItem>
      );
    });

  return (
    <>
      {!isLoginPage ? (
        <Box sx={{ display: "flex", minHeight: "100vh", position: "relative" }}>
          <StyledDrawer variant="permanent" className="nav-menu" open={open} drawerColor={color}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                height: "100%",
                justifyContent: "space-between",
                paddingTop: 14,
                paddingBottom: 14,
              }}
            >
              {/* Top Brand + Quick Search */}
              <div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: open ? "space-between" : "center",
                    padding: open ? "0 14px 12px 16px" : "0 8px 12px 8px",
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 10,
                      cursor: "pointer",
                      overflow: "hidden",
                    }}
                    onClick={() => changePage("/")}
                  >
                    <div
                      style={{
                        width: 34,
                        height: 34,
                        borderRadius: 10,
                        background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 60%, #EC4899 100%)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        boxShadow: "0 6px 20px -4px rgba(99, 102, 241, 0.7)",
                        flexShrink: 0,
                      }}
                    >
                      <AutoAwesome sx={{ fontSize: 18, color: "#fff" }} />
                    </div>
                    {open && (
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <span
                          style={{
                            fontWeight: 700,
                            fontSize: 15,
                            letterSpacing: "-0.02em",
                            color: "#F8FAFC",
                          }}
                        >
                          Spark-It
                        </span>
                        <span
                          style={{
                            fontSize: 10,
                            fontWeight: 600,
                            padding: "2px 6px",
                            borderRadius: 6,
                            background: "rgba(255,255,255,0.08)",
                            border: "1px solid rgba(255,255,255,0.1)",
                            color: "#CBD5E1",
                          }}
                        >
                          2027
                        </span>
                      </div>
                    )}
                  </div>
                  <IconButton
                    size="small"
                    onClick={handleDrawer}
                    aria-label="toggle sidebar"
                    sx={{
                      color: "#94A3B8",
                      background: "rgba(255,255,255,0.04)",
                      border: "1px solid rgba(255,255,255,0.08)",
                      width: 28,
                      height: 28,
                      "&:hover": { color: "#fff", background: "rgba(99,102,241,0.25)" },
                    }}
                  >
                    {open ? <ChevronLeft sx={{ fontSize: 16 }} /> : <MenuIcon sx={{ fontSize: 16 }} />}
                  </IconButton>
                </div>

                {/* Quick Command Search Input */}
                <div style={{ padding: open ? "0 12px 14px 12px" : "0 10px 14px 10px" }}>
                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    style={{
                      width: "100%",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: open ? "space-between" : "center",
                      padding: open ? "8px 10px" : "8px 0",
                      borderRadius: 11,
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      color: "#94A3B8",
                      cursor: "pointer",
                      fontSize: 12.5,
                    }}
                  >
                    <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
                      <Search sx={{ fontSize: 16, color: "#64748B" }} />
                      {open && <span>Search</span>}
                    </span>
                    {open && (
                      <span
                        style={{
                          fontSize: 10,
                          fontWeight: 600,
                          padding: "1px 6px",
                          borderRadius: 5,
                          background: "rgba(255, 255, 255, 0.07)",
                          color: "#94A3B8",
                        }}
                      >
                        ⌘K
                      </span>
                    )}
                  </button>
                </div>

                {/* Grouped Navigation */}
                <div style={{ overflowY: "auto", maxHeight: "calc(100vh - 235px)" }}>
                  {overviewItems.length > 0 && (
                    <>
                      {open && (
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            color: "#64748B",
                            padding: "4px 20px 6px 20px",
                            textTransform: "uppercase",
                          }}
                        >
                          Overview
                        </div>
                      )}
                      <List disablePadding>{renderMenuGroup(overviewItems)}</List>
                    </>
                  )}

                  {workspaceItems.length > 0 && (
                    <>
                      {open && (
                        <div
                          style={{
                            fontSize: 10,
                            fontWeight: 700,
                            letterSpacing: "0.08em",
                            color: "#64748B",
                            padding: "12px 20px 6px 20px",
                            textTransform: "uppercase",
                          }}
                        >
                          Workspace
                        </div>
                      )}
                      <List disablePadding>{renderMenuGroup(workspaceItems)}</List>
                    </>
                  )}
                </div>
              </div>

              {/* Bottom Footer: Logout + User Profile Card */}
              <div style={{ padding: open ? "8px 12px 0 12px" : "8px 8px 0 8px" }}>
                <List disablePadding sx={{ mb: 1 }}>
                  <ListItem disablePadding sx={{ display: "block" }}>
                    <Tooltip title={!open ? "Logout" : ""} placement="right" arrow>
                      <ListItemButton
                        onClick={logout}
                        sx={{
                          px: open ? 1.5 : 0,
                          py: 0.8,
                          minHeight: 38,
                          borderRadius: "11px",
                          justifyContent: open ? "flex-start" : "center",
                          color: "#FDA4AF",
                          "&:hover": { background: "rgba(244, 63, 94, 0.14)" },
                        }}
                      >
                        <ListItemIcon
                          sx={{
                            minWidth: 0,
                            mr: open ? 1.3 : 0,
                            justifyContent: "center",
                            color: "#FB7185",
                          }}
                        >
                          <Logout sx={{ fontSize: 18 }} />
                        </ListItemIcon>
                        {open && (
                          <span style={{ fontSize: 13, fontWeight: 600 }}>Logout</span>
                        )}
                      </ListItemButton>
                    </Tooltip>
                  </ListItem>
                </List>

                <div
                  onClick={() => changePage("/profile")}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: open ? "space-between" : "center",
                    padding: open ? "9px 10px" : "8px 4px",
                    borderRadius: 13,
                    background: "rgba(255, 255, 255, 0.035)",
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    cursor: "pointer",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 9, overflow: "hidden" }}>
                    <div
                      style={{
                        width: 32,
                        height: 32,
                        borderRadius: "50%",
                        background: "linear-gradient(135deg, #4F46E5, #EC4899)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        fontSize: 12,
                        fontWeight: 700,
                        color: "#fff",
                        flexShrink: 0,
                        overflow: "hidden",
                      }}
                    >
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt={displayName}
                          style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        />
                      ) : (
                        initials
                      )}
                    </div>
                    {open && (
                      <div style={{ overflow: "hidden" }}>
                        <div
                          style={{
                            fontSize: 12.5,
                            fontWeight: 600,
                            color: "#F8FAFC",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            maxWidth: 135,
                          }}
                        >
                          {displayName}
                        </div>
                        <div
                          style={{
                            fontSize: 11,
                            color: "#94A3B8",
                            whiteSpace: "nowrap",
                            overflow: "hidden",
                            textOverflow: "ellipsis",
                            maxWidth: 135,
                          }}
                        >
                          {displayRole}
                        </div>
                      </div>
                    )}
                  </div>
                  {open && (
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: "50%",
                        background: "#10B981",
                        boxShadow: "0 0 8px #10B981",
                        flexShrink: 0,
                      }}
                    />
                  )}
                </div>
              </div>
            </div>
          </StyledDrawer>

          {/* Main Workspace Shell */}
          <Box
            component="main"
            className="cosmic-shell"
            sx={{
              flexGrow: 1,
              minWidth: 0,
              px: { xs: 1.5, sm: 3 },
              py: { xs: 1.5, sm: 2.2 },
              position: "relative",
              zIndex: 1,
            }}
          >
            {/* Top 2027 Command Header */}
            <header
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                marginBottom: 18,
                paddingBottom: 12,
                borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
              }}
            >
              <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                  <WbSunnyOutlined sx={{ fontSize: 20, color: "#818CF8" }} />
                  <h1
                    style={{
                      margin: 0,
                      fontSize: "21px",
                      fontWeight: 700,
                      letterSpacing: "-0.02em",
                      color: "#F8FAFC",
                    }}
                  >
                    {pathname === "/"
                      ? `${getTimeGreeting()}, ${displayName}`
                      : activeRouteLabel}
                  </h1>
                </div>
                <p style={{ margin: 0, fontSize: 12.5, color: "#94A3B8" }}>
                  {formatHeaderDate()} · {academicLabel || sessionTitle || "Spark-It School Workspace"}
                </p>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "6px 12px",
                    borderRadius: 10,
                    background: "rgba(255, 255, 255, 0.04)",
                    border: "1px solid rgba(255, 255, 255, 0.09)",
                    color: "#CBD5E1",
                    fontSize: 12,
                    fontWeight: 500,
                  }}
                >
                  <DateRange sx={{ fontSize: 15, color: "#818CF8" }} />
                  <span>{academicLabel || "Live Session"}</span>
                </div>

                {router.pathname !== "/student" && globalSearchProps?.handleSearch && (
                  <Tooltip title="Search Students">
                    <IconButton
                      size="small"
                      onClick={() => {
                        if (isMobile && open) setManualOpen(false);
                        globalSearchProps.handleSearch();
                      }}
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: "10px",
                        background: "rgba(255, 255, 255, 0.04)",
                        border: "1px solid rgba(255, 255, 255, 0.09)",
                        color: "#CBD5E1",
                        "&:hover": { borderColor: "#818CF8", color: "#fff" },
                      }}
                    >
                      <Search sx={{ fontSize: 17 }} />
                    </IconButton>
                  </Tooltip>
                )}

                <Tooltip title="Reload view">
                  <IconButton
                    size="small"
                    onClick={() => router.replace(router.asPath)}
                    sx={{
                      width: 34,
                      height: 34,
                      borderRadius: "10px",
                      background: "rgba(255, 255, 255, 0.04)",
                      border: "1px solid rgba(255, 255, 255, 0.09)",
                      color: "#CBD5E1",
                      "&:hover": { borderColor: "#818CF8", color: "#fff" },
                    }}
                  >
                    <Refresh sx={{ fontSize: 17 }} />
                  </IconButton>
                </Tooltip>

                <button
                  type="button"
                  onClick={() => setCmdOpen(true)}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 14px",
                    borderRadius: 10,
                    background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
                    border: "1px solid rgba(165, 180, 252, 0.35)",
                    boxShadow: "0 6px 20px -4px rgba(99, 102, 241, 0.65)",
                    color: "#FFFFFF",
                    fontSize: 12.5,
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  <AutoAwesome sx={{ fontSize: 15 }} />
                  <span>Quick Jump</span>
                </button>
              </div>
            </header>

            <div key={pathname} className="cosmic-enter">
              {children ?? <></>}
            </div>
          </Box>

          {router.pathname !== "/student" && (
            <UtlGlobalSearch
              filter={globalSearchProps?.state}
              className={`${globalSearchProps?.className} ${!open && "sm:!left-[99px]"}`}
              handleSearch={globalSearchProps?.handleSearch}
            >
              {globalSearchProps?.children}
            </UtlGlobalSearch>
          )}
        </Box>
      ) : (
        <div>{children ?? <></>}</div>
      )}

      {/* Command Palette (⌘K) Modal */}
      <Dialog
        open={cmdOpen}
        onClose={() => setCmdOpen(false)}
        fullWidth
        maxWidth="xs"
        PaperProps={{
          style: {
            borderRadius: 18,
            background: "linear-gradient(155deg, rgba(16, 22, 42, 0.96), rgba(9, 12, 25, 0.96))",
            border: "1px solid rgba(129, 140, 248, 0.3)",
            color: "#F1F5F9",
          },
        }}
      >
        <div style={{ padding: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "8px 12px",
              borderRadius: 12,
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.1)",
              marginBottom: 12,
            }}
          >
            <Search sx={{ fontSize: 18, color: "#818CF8" }} />
            <input
              autoFocus
              value={cmdQuery}
              onChange={(e) => setCmdQuery(e.target.value)}
              placeholder="Jump to page (Students, Fee, System Updates...)"
              style={{
                flex: 1,
                background: "transparent",
                border: "none",
                outline: "none",
                color: "#F8FAFC",
                fontSize: 13.5,
              }}
            />
            <IconButton size="small" onClick={() => setCmdOpen(false)} sx={{ color: "#94A3B8" }}>
              <Close sx={{ fontSize: 16 }} />
            </IconButton>
          </div>
          <div style={{ maxHeight: 310, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
            {filteredCmdRoutes.map((route, i) => {
              const RIcon = route.icon;
              return (
                <button
                  key={`${route.url}-${i}`}
                  type="button"
                  onClick={() => {
                    changePage(route.url);
                    setCmdOpen(false);
                    setCmdQuery("");
                  }}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    width: "100%",
                    padding: "9px 12px",
                    borderRadius: 10,
                    background:
                      route.url === pathname ? "rgba(99, 102, 241, 0.25)" : "transparent",
                    border: "none",
                    color: "#E2E8F0",
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 13,
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {RIcon && <RIcon sx={{ fontSize: 17, color: "#818CF8" }} />}
                    <span>{route.label}</span>
                  </span>
                  <span style={{ fontSize: 11, color: "#64748B", fontFamily: "monospace" }}>
                    {route.url}
                  </span>
                </button>
              );
            })}
            {filteredCmdRoutes.length === 0 && (
              <p style={{ textAlign: "center", color: "#64748B", fontSize: 13, padding: 16 }}>
                No matching pages found.
              </p>
            )}
          </div>
        </div>
      </Dialog>

      <UtlModal
        open={logoutModalState.isOpenDelete}
        modalTitle={logoutModalState.titleDelete}
        modalBody={logoutModalState.body}
        width={"xs"}
        okText={logoutModalState.btnTxt}
        closeText={logoutModalState.cancelTxt}
        handleClose={() =>
          setLogoutModalState({ ...logoutModalState, isOpenDelete: false })
        }
        handleOK={() => logoutModalState.handleSubmit()}
      />
    </>
  );
}
