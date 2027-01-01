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
  DarkMode,
  DateRange,
  Home as HomeIcon,
  LightMode,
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

const paperSurfaceStyles = (open?: boolean): CSSObject => ({
  top: 0,
  bottom: 0,
  overflowX: "hidden",
  overflowY: "hidden",
  height: "100dvh",
  maxHeight: "100dvh",
  display: "flex",
  flexDirection: "column",
  background:
    "linear-gradient(175deg, rgba(2, 44, 34, 0.96) 0%, rgba(6, 78, 59, 0.95) 54%, rgba(6, 95, 70, 0.93) 100%)",
  backdropFilter: "blur(24px) saturate(160%)",
  borderRight: "1px solid rgba(167, 243, 208, 0.18)",
  ...(open ? { boxShadow: "6px 0 32px -8px rgba(2, 44, 34, 0.42)" } : {}),
});

const openedMixin = (theme: Theme): CSSObject => ({
  width: drawerWidth,
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.enteringScreen,
  }),
  overflowX: "hidden",
});

const closedMixin = (theme: Theme): CSSObject => ({
  transition: theme.transitions.create("width", {
    easing: theme.transitions.easing.sharp,
    duration: theme.transitions.duration.leavingScreen,
  }),
  overflowX: "hidden",
  width: 76,
});

const StyledDrawer = styled(MuiDrawer, {
  shouldForwardProp: (prop) => prop !== "open" && prop !== "drawerColor",
})<{ open?: boolean; drawerColor?: string }>(({ theme, open }) => ({
  width: open ? drawerWidth : 76,
  flexShrink: 0,
  whiteSpace: "nowrap",
  boxSizing: "border-box",
  // Keep backdropFilter only on .MuiDrawer-paper so the outer root never becomes a containing block for position: fixed.
  ...(open && {
    ...openedMixin(theme),
    "& .MuiDrawer-paper": {
      ...openedMixin(theme),
      ...paperSurfaceStyles(true),
    },
  }),
  ...(!open && {
    ...closedMixin(theme),
    "& .MuiDrawer-paper": {
      ...closedMixin(theme),
      ...paperSurfaceStyles(false),
    },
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
  const isCompactViewport = useMediaQuery(theme.breakpoints.down("md"));
  const isMobileNav = useMediaQuery("(max-width:767px)");
  const isNarrowPhone = useMediaQuery(theme.breakpoints.down("sm"));
  const [desktopOpen, setDesktopOpen] = React.useState<boolean>(true);
  const [mobileOpen, setMobileOpen] = React.useState<boolean>(false);
  const open = isCompactViewport ? true : desktopOpen;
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
  const [themeMode, setThemeMode] = React.useState<"light" | "dark">("light");
  const [logoutModalState, setLogoutModalState] = React.useState<any>({
    isOpenDelete: false,
    titleDelete: "",
    body: "",
    btnTxt: "",
    cancelTxt: "",
    handleSubmit: () => {},
  });

  // Initialize and keep Light/Dark mode synchronized across federated modules
  React.useEffect(() => {
    const syncFromDomOrStorage = () => {
      try {
        const stored = localStorage.getItem("amserp_theme");
        const mode: "light" | "dark" =
          stored === "dark" ||
          (!stored && document.documentElement.classList.contains("dark"))
            ? "dark"
            : "light";
        setThemeMode(mode);
        document.documentElement.classList.toggle("dark", mode === "dark");
      } catch {}
    };
    syncFromDomOrStorage();
    const onThemeEvent = (e: any) => {
      const next: "light" | "dark" = e?.detail === "dark" ? "dark" : "light";
      setThemeMode(next);
      document.documentElement.classList.toggle("dark", next === "dark");
    };
    window.addEventListener("amserp-theme-change", onThemeEvent);
    return () => window.removeEventListener("amserp-theme-change", onThemeEvent);
  }, []);

  const toggleThemeMode = () => {
    const next: "light" | "dark" = themeMode === "dark" ? "light" : "dark";
    setThemeMode(next);
    try {
      localStorage.setItem("amserp_theme", next);
    } catch {}
    document.documentElement.classList.toggle("dark", next === "dark");
    window.dispatchEvent(new CustomEvent("amserp-theme-change", { detail: next }));
  };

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
    if (isCompactViewport) {
      setMobileOpen((prev) => !prev);
    } else {
      setDesktopOpen((prev) => !prev);
    }
  };

  const changePage = (route: string) => {
    if (!route) return;
    if (isCompactViewport) {
      setMobileOpen(false);
    }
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
                borderRadius: "14px",
                justifyContent: open ? "flex-start" : "center",
                position: "relative",
                transition: "all 200ms ease",
                background: isActive
                  ? "linear-gradient(90deg, rgba(16, 185, 129, 0.34) 0%, rgba(110, 231, 183, 0.16) 100%)"
                  : "transparent",
                border: isActive
                  ? "1px solid rgba(110, 231, 183, 0.5)"
                  : "1px solid transparent",
                boxShadow: isActive
                  ? "0 8px 20px -6px rgba(2, 44, 34, 0.45), inset 0 1px 0 rgba(255, 255, 255, 0.2)"
                  : "none",
                "&:hover": {
                  background: isActive
                    ? "linear-gradient(90deg, rgba(16, 185, 129, 0.42) 0%, rgba(110, 231, 183, 0.22) 100%)"
                    : "rgba(167, 243, 208, 0.1)",
                },
              }}
            >
              <ListItemIcon
                sx={{
                  minWidth: 0,
                  mr: open ? 1.4 : 0,
                  justifyContent: "center",
                  color: isActive ? "#FFFFFF" : "#A7F3D0",
                }}
              >
                {IconComponent && <IconComponent sx={{ fontSize: 19 }} />}
              </ListItemIcon>
              {open && (
                <span
                  style={{
                    fontSize: "13.5px",
                    fontWeight: isActive ? 700 : 500,
                    color: isActive ? "#FFFFFF" : "#ECFDF5",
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
                    background: "linear-gradient(135deg, #10B981, #34D399)",
                    color: "#022C22",
                    boxShadow: "0 2px 10px rgba(52, 211, 153, 0.45)",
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
                    color: isActive ? "#FFFFFF" : "#A7F3D0",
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
                borderLeft: "1px solid rgba(167, 243, 208, 0.28)",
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
                      background: subActive ? "rgba(255, 255, 255, 0.22)" : "transparent",
                      "&:hover": { background: "rgba(255, 255, 255, 0.12)" },
                    }}
                  >
                    {SubIcon && (
                      <SubIcon
                        sx={{
                          fontSize: 15,
                          mr: 1.1,
                          color: subActive ? "#FFFFFF" : "#A7F3D0",
                        }}
                      />
                    )}
                    <span
                      style={{
                        fontSize: "12.5px",
                        fontWeight: subActive ? 700 : 500,
                        color: subActive ? "#FFFFFF" : "#D1FAE5",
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
                  backgroundColor: "var(--app-bg)",
                  backgroundImage: "var(--modal-bg)",
                  border: "1px solid var(--card-border)",
                  color: "var(--app-text)",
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
                      background: subActive ? "var(--pill-bg)" : "transparent",
                    }}
                  >
                    {SubIcon && <SubIcon sx={{ fontSize: 16, mr: 1.2, color: "var(--primary-color)" }} />}
                    <span
                      style={{
                        fontSize: 13,
                        fontWeight: subActive ? 700 : 500,
                        color: subActive ? "var(--pill-text)" : "var(--app-text)",
                      }}
                    >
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

  const drawerContent = (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        height: "100%",
        maxHeight: "100dvh",
        minHeight: 0,
        overflow: "hidden",
        paddingTop: 14,
        paddingBottom: 14,
      }}
    >
      {/* Top Brand + Quick Search + Scrollable Navigation */}
      <div style={{ flex: 1, minHeight: 0, display: "flex", flexDirection: "column", overflow: "hidden" }}>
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
                background: "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.14) 100%)",
                border: "1px solid rgba(255,255,255,0.38)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 6px 16px -4px rgba(15, 23, 42, 0.35)",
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
                    color: "#FFFFFF",
                  }}
                >
                  Spark-It
                </span>
                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: "2px 6px",
                    borderRadius: 6,
                    background: "rgba(255,255,255,0.2)",
                    border: "1px solid rgba(255,255,255,0.32)",
                    color: "#FFFFFF",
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
            aria-label={isCompactViewport ? "close sidebar" : "toggle sidebar"}
            sx={{
              color: "#FFFFFF",
              background: "rgba(255,255,255,0.16)",
              border: "1px solid rgba(255,255,255,0.28)",
              width: 32,
              height: 32,
              "&:hover": { color: "#fff", background: "rgba(255,255,255,0.28)" },
            }}
          >
            {isCompactViewport ? (
              <Close sx={{ fontSize: 16 }} />
            ) : open ? (
              <ChevronLeft sx={{ fontSize: 16 }} />
            ) : (
              <MenuIcon sx={{ fontSize: 16 }} />
            )}
          </IconButton>
        </div>

        {/* Quick Command Search Input */}
        <div style={{ padding: open ? "0 12px 14px 12px" : "0 10px 14px 10px" }}>
          <button
            type="button"
            onClick={() => {
              if (isCompactViewport) setMobileOpen(false);
              setCmdOpen(true);
            }}
            style={{
              width: "100%",
              display: "flex",
              alignItems: "center",
              justifyContent: open ? "space-between" : "center",
              padding: open ? "9px 11px" : "9px 0",
              borderRadius: 11,
              background: "rgba(255, 255, 255, 0.16)",
              border: "1px solid rgba(255, 255, 255, 0.28)",
              color: "#FFFFFF",
              cursor: "pointer",
              fontSize: 12.5,
              fontWeight: 500,
            }}
          >
            <span style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <Search sx={{ fontSize: 16, color: "#A7F3D0" }} />
              {open && <span>Search</span>}
            </span>
            {open && (
              <span
                style={{
                  fontSize: 10,
                  fontWeight: 700,
                  padding: "1px 6px",
                  borderRadius: 5,
                  background: "rgba(167, 243, 208, 0.22)",
                  color: "#ECFDF5",
                }}
              >
                ⌘K
              </span>
            )}
          </button>
        </div>

        {/* Grouped Navigation */}
        <div style={{ flex: 1, minHeight: 0, overflowY: "auto" }}>
          {overviewItems.length > 0 && (
            <>
              {open && (
                <div
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.08em",
                    color: "#6EE7B7",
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
                    color: "#6EE7B7",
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
      <div
        style={{
          padding: open ? "10px 12px 0 12px" : "10px 8px 0 8px",
          flexShrink: 0,
          borderTop: "1px solid rgba(167, 243, 208, 0.14)",
        }}
      >
        <List disablePadding sx={{ mb: 1 }}>
          <ListItem disablePadding sx={{ display: "block" }}>
            <Tooltip title={!open ? "Logout" : ""} placement="right" arrow>
              <ListItemButton
                onClick={() => {
                  if (isCompactViewport) setMobileOpen(false);
                  logout();
                }}
                sx={{
                  px: open ? 1.5 : 0,
                  py: 0.9,
                  minHeight: 40,
                  borderRadius: "11px",
                  justifyContent: open ? "flex-start" : "center",
                  background: "rgba(255, 255, 255, 0.1)",
                  border: "1px solid rgba(254, 205, 211, 0.28)",
                  color: "#FFE4E6",
                  "&:hover": { background: "rgba(244, 63, 94, 0.35)", color: "#FFFFFF" },
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: open ? 1.3 : 0,
                    justifyContent: "center",
                    color: "#FECDD3",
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
            background: "rgba(255, 255, 255, 0.16)",
            border: "1px solid rgba(255, 255, 255, 0.28)",
            cursor: "pointer",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 9, overflow: "hidden" }}>
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: "50%",
                background: "linear-gradient(135deg, #059669, #34D399)",
                border: "2px solid rgba(167, 243, 208, 0.7)",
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
                    fontWeight: 700,
                    color: "#FFFFFF",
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
                    color: "#A7F3D0",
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
                background: "#34D399",
                boxShadow: "0 0 8px #34D399",
                flexShrink: 0,
              }}
            />
          )}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {!isLoginPage ? (
        <Box
          sx={{
            display: "flex",
            minHeight: "100vh",
            position: "relative",
            backgroundColor: "var(--app-bg)",
            backgroundImage: "var(--app-bg-image)",
            maxWidth: "100vw",
            overflowX: "hidden",
          }}
        >
          {isCompactViewport ? (
            <MuiDrawer
              variant="temporary"
              open={mobileOpen}
              onClose={() => setMobileOpen(false)}
              transitionDuration={{ enter: 180, exit: 150 }}
              ModalProps={{ keepMounted: true }}
              className="nav-menu"
              PaperProps={{
                sx: {
                  width: 268,
                  height: "100dvh",
                  maxHeight: "100dvh",
                  boxSizing: "border-box",
                  overflowX: "hidden",
                  overflowY: "hidden",
                  display: "flex",
                  flexDirection: "column",
                  background:
                    "linear-gradient(175deg, rgba(2, 44, 34, 0.97) 0%, rgba(6, 78, 59, 0.95) 55%, rgba(6, 95, 70, 0.94) 100%)",
                  backdropFilter: "blur(24px) saturate(160%)",
                  borderRight: "1px solid rgba(167, 243, 208, 0.2)",
                  boxShadow: "12px 0 40px -8px rgba(2, 44, 34, 0.55)",
                },
              }}
            >
              {drawerContent}
            </MuiDrawer>
          ) : (
            <StyledDrawer variant="permanent" className="nav-menu" open={desktopOpen} drawerColor={color}>
              {drawerContent}
            </StyledDrawer>
          )}

          {/* Main Workspace Shell (Emerald Liquid Glass Canvas) */}
          <Box
            component="main"
            className="cosmic-shell"
            sx={{
              flexGrow: 1,
              width: "100%",
              minWidth: 0,
              maxWidth: "100%",
              px: { xs: 1.5, sm: 2.5, lg: "28px" },
              pt: { xs: 1.5, sm: 2.5, lg: "28px" },
              pb: isMobileNav ? "96px" : "28px",
              position: "relative",
              zIndex: 1,
              backgroundColor: "var(--app-bg)",
              backgroundImage: "var(--app-bg-image)",
              color: "var(--app-text)",
            }}
          >
            <div style={{ maxWidth: 1600, margin: "0 auto", width: "100%" }}>
            {/* Top Floating Liquid Glass Header */}
            <header
              style={{
                display: "flex",
                flexWrap: "wrap",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 12,
                minHeight: 72,
                marginBottom: 20,
                padding: isNarrowPhone ? "12px 14px" : "14px 22px",
                borderRadius: 20,
                background: "var(--header-bg)",
                backdropFilter: "blur(24px) saturate(160%)",
                WebkitBackdropFilter: "blur(24px) saturate(160%)",
                border: "1px solid var(--header-border)",
                boxShadow: "var(--glass-shadow), var(--glass-highlight)",
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0, flex: "1 1 220px" }}>
                {isCompactViewport && (
                  <IconButton
                    onClick={() => setMobileOpen(true)}
                    aria-label="open menu"
                    sx={{
                      width: 40,
                      height: 40,
                      borderRadius: "12px",
                      flexShrink: 0,
                      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      color: "#FFFFFF",
                      boxShadow: "0 6px 16px -4px rgba(5, 150, 105, 0.45)",
                      "&:hover": { background: "linear-gradient(135deg, #047857 0%, #065F46 100%)" },
                    }}
                  >
                    <MenuIcon sx={{ fontSize: 21 }} />
                  </IconButton>
                )}
                <div style={{ display: "flex", flexDirection: "column", gap: 2, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 600, color: "var(--primary-color)" }}>
                    <span>Spark-It ERP</span>
                    <span style={{ opacity: 0.6 }}>/</span>
                    <span style={{ color: "var(--app-text-muted)" }}>
                      {pathname === "/" ? "Dashboard Overview" : activeRouteLabel}
                    </span>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <WbSunnyOutlined sx={{ fontSize: 19, color: "var(--primary-color)", flexShrink: 0 }} />
                    <h1
                      style={{
                        margin: 0,
                        fontSize: isNarrowPhone ? "17px" : isCompactViewport ? "19px" : "21px",
                        fontWeight: 800,
                        letterSpacing: "-0.02em",
                        color: "var(--app-text)",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: isCompactViewport ? "normal" : "nowrap",
                      }}
                    >
                      {pathname === "/"
                        ? `${getTimeGreeting()}, ${displayName}`
                        : activeRouteLabel}
                    </h1>
                  </div>
                  <p style={{ margin: 0, fontSize: isNarrowPhone ? 11.5 : 12.5, fontWeight: 500, color: "var(--app-text-muted)" }}>
                    {formatHeaderDate()} · {academicLabel || sessionTitle || "Spark-It School Workspace"}
                  </p>
                </div>
              </div>

              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  alignItems: "center",
                  justifyContent: isNarrowPhone ? "space-between" : "flex-end",
                  gap: 8,
                  width: isNarrowPhone ? "100%" : "auto",
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    padding: "7px 12px",
                    borderRadius: 12,
                    background: "var(--control-bg)",
                    border: "1px solid var(--card-border)",
                    color: "var(--control-text)",
                    fontSize: 12,
                    fontWeight: 600,
                  }}
                >
                  <DateRange sx={{ fontSize: 15, color: "var(--primary-color)" }} />
                  <span>{academicLabel || "Live Session"}</span>
                </div>

                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  {router.pathname !== "/student" && globalSearchProps?.handleSearch && (
                    <Tooltip title="Search Students">
                      <button
                        type="button"
                        aria-label="Search Students"
                        onClick={() => {
                          if (isCompactViewport && mobileOpen) setMobileOpen(false);
                          globalSearchProps.handleSearch();
                        }}
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          width: 40,
                          height: 40,
                          borderRadius: 12,
                          background: "var(--control-bg)",
                          border: "1px solid var(--card-border)",
                          color: "var(--control-text)",
                          cursor: "pointer",
                        }}
                      >
                        <Search sx={{ fontSize: 18 }} />
                      </button>
                    </Tooltip>
                  )}

                  <Tooltip title="Reload view">
                    <button
                      type="button"
                      aria-label="Reload view"
                      onClick={() => router.replace(router.asPath)}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                        width: 40,
                        height: 40,
                        borderRadius: 12,
                        background: "var(--control-bg)",
                        border: "1px solid var(--card-border)",
                        color: "var(--control-text)",
                        cursor: "pointer",
                      }}
                    >
                      <Refresh sx={{ fontSize: 18 }} />
                    </button>
                  </Tooltip>

                  <Tooltip title={themeMode === "dark" ? "Switch to Light Emerald" : "Switch to Dark Emerald"}>
                    <button
                      type="button"
                      data-testid="theme-toggle-btn"
                      aria-label={themeMode === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode"}
                      onClick={toggleThemeMode}
                      style={{
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                        height: 40,
                        padding: isNarrowPhone ? "0 10px" : "0 13px",
                        borderRadius: 12,
                        background: "var(--control-bg)",
                        border: "1px solid var(--card-border)",
                        color: "var(--control-text)",
                        fontSize: 12,
                        fontWeight: 700,
                        cursor: "pointer",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {themeMode === "dark" ? (
                        <LightMode sx={{ fontSize: 17, color: "#6EE7B7" }} />
                      ) : (
                        <DarkMode sx={{ fontSize: 17, color: "#059669" }} />
                      )}
                      <span className="hidden sm:inline">
                        {themeMode === "dark" ? "Light" : "Dark"}
                      </span>
                    </button>
                  </Tooltip>

                  <button
                    type="button"
                    onClick={() => setCmdOpen(true)}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 6,
                      minHeight: 40,
                      padding: isNarrowPhone ? "7px 12px" : "8px 15px",
                      borderRadius: 12,
                      background: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                      border: "1px solid rgba(110, 231, 183, 0.35)",
                      boxShadow: "0 8px 22px -5px rgba(5, 150, 105, 0.45)",
                      color: "#FFFFFF",
                      fontSize: 12.5,
                      fontWeight: 700,
                      cursor: "pointer",
                      whiteSpace: "nowrap",
                    }}
                  >
                    <AutoAwesome sx={{ fontSize: 15 }} />
                    <span>Quick Jump</span>
                  </button>
                </div>
              </div>
            </header>

            <div key={pathname} className="cosmic-enter">
              {children ?? <></>}
            </div>
            </div>
          </Box>

          {/* Floating Liquid Glass Mobile Bottom Navigation (<768px) */}
          {isMobileNav && (
            <nav
              aria-label="Mobile quick navigation"
              style={{
                position: "fixed",
                left: 12,
                right: 12,
                bottom: 12,
                zIndex: 1100,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-around",
                padding: "8px 10px",
                borderRadius: 20,
                background: "var(--header-bg)",
                backdropFilter: "blur(24px) saturate(160%)",
                WebkitBackdropFilter: "blur(24px) saturate(160%)",
                border: "1px solid var(--header-border)",
                boxShadow: "var(--glass-shadow), var(--glass-highlight)",
              }}
            >
              {[
                { label: "Home", url: "/", icon: HomeIcon },
                ...flatRoutes.filter((r) => r.url !== "/").slice(0, 2).map((r) => ({
                  label: r.label.split("/").pop()?.trim() || r.label,
                  url: r.url,
                  icon: r.icon || HomeIcon,
                })),
              ].map((navItem) => {
                const NavIcon = navItem.icon;
                const active = pathname === navItem.url;
                return (
                  <button
                    key={navItem.url}
                    type="button"
                    onClick={() => changePage(navItem.url)}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: 2,
                      padding: "6px 10px",
                      borderRadius: 12,
                      border: "none",
                      background: active ? "var(--pill-bg)" : "transparent",
                      color: active ? "var(--primary-color)" : "var(--app-text-muted)",
                      fontSize: 10.5,
                      fontWeight: active ? 700 : 500,
                      cursor: "pointer",
                      minWidth: 56,
                      maxWidth: 84,
                    }}
                  >
                    <NavIcon sx={{ fontSize: 19 }} />
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: "100%" }}>
                      {navItem.label}
                    </span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setCmdOpen(true)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  padding: "6px 10px",
                  borderRadius: 12,
                  border: "none",
                  background: "transparent",
                  color: "var(--app-text-muted)",
                  fontSize: 10.5,
                  fontWeight: 500,
                  cursor: "pointer",
                  minWidth: 56,
                }}
              >
                <Search sx={{ fontSize: 19 }} />
                <span>Jump</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: 2,
                  padding: "6px 10px",
                  borderRadius: 12,
                  border: "none",
                  background: "transparent",
                  color: "var(--app-text-muted)",
                  fontSize: 10.5,
                  fontWeight: 500,
                  cursor: "pointer",
                  minWidth: 56,
                }}
              >
                <MenuIcon sx={{ fontSize: 19 }} />
                <span>Menu</span>
              </button>
            </nav>
          )}

          {router.pathname !== "/student" && (
            <UtlGlobalSearch
              filter={globalSearchProps?.state}
              className={`${globalSearchProps?.className ?? ""} ${
                !isCompactViewport && !desktopOpen ? "sm:!left-[99px]" : ""
              }`}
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
        slotProps={{
          backdrop: {
            sx: {
              backgroundColor: "rgba(2, 44, 34, 0.72)",
              backdropFilter: "blur(14px)",
            },
          },
        }}
        PaperProps={{
          style: {
            borderRadius: 24,
            backgroundColor: "var(--surface-solid)",
            backgroundImage: "none",
            border: "1px solid var(--card-border)",
            boxShadow: "0 28px 70px rgba(2, 44, 34, 0.55)",
            color: "var(--app-text)",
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
              background: "var(--card-inner-bg)",
              border: "1px solid var(--card-border)",
              marginBottom: 12,
            }}
          >
            <Search sx={{ fontSize: 18, color: "var(--primary-color)" }} />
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
                color: "var(--app-text)",
                fontWeight: 500,
                fontSize: 13.5,
              }}
            />
            <IconButton size="small" onClick={() => setCmdOpen(false)} sx={{ color: "var(--app-text-subtle)" }}>
              <Close sx={{ fontSize: 16 }} />
            </IconButton>
          </div>
          <div style={{ maxHeight: 310, overflowY: "auto", display: "flex", flexDirection: "column", gap: 4 }}>
            {filteredCmdRoutes.map((route, i) => {
              const RIcon = route.icon;
              const isCurrent = route.url === pathname;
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
                    borderRadius: 12,
                    background: isCurrent ? "var(--pill-bg)" : "transparent",
                    border: "none",
                    color: isCurrent ? "var(--pill-text)" : "var(--app-text)",
                    fontWeight: isCurrent ? 700 : 500,
                    cursor: "pointer",
                    textAlign: "left",
                    fontSize: 13,
                  }}
                >
                  <span style={{ display: "flex", alignItems: "center", gap: 10 }}>
                    {RIcon && <RIcon sx={{ fontSize: 17, color: "var(--primary-color)" }} />}
                    <span>{route.label}</span>
                  </span>
                  <span style={{ fontSize: 11, color: "var(--app-text-subtle)", fontFamily: "monospace" }}>
                    {route.url}
                  </span>
                </button>
              );
            })}
            {filteredCmdRoutes.length === 0 && (
              <p style={{ textAlign: "center", color: "var(--app-text-subtle)", fontSize: 13, padding: 16 }}>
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
