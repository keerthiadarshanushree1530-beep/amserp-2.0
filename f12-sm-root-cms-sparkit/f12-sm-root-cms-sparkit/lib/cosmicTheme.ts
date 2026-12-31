import { createTheme } from "@mui/material/styles";

export const cosmicTheme = createTheme({
  palette: {
    mode: "dark",
    primary: {
      main: "#6366F1",
      light: "#818CF8",
      dark: "#4F46E5",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#EC4899",
      light: "#F472B6",
      dark: "#DB2777",
      contrastText: "#FFFFFF",
    },
    info: {
      main: "#06B6D4",
      light: "#22D3EE",
    },
    success: {
      main: "#10B981",
      light: "#34D399",
    },
    warning: {
      main: "#F59E0B",
      light: "#FBBF24",
    },
    error: {
      main: "#F43F5E",
      light: "#FB7185",
    },
    background: {
      default: "#070913",
      paper: "#0F1426",
    },
    text: {
      primary: "#F1F5F9",
      secondary: "#94A3B8",
    },
    divider: "rgba(255, 255, 255, 0.08)",
  },
  shape: {
    borderRadius: 14,
  },
  typography: {
    fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
    h4: { fontWeight: 700, letterSpacing: "-0.02em" },
    h5: { fontWeight: 700, letterSpacing: "-0.015em" },
    h6: { fontWeight: 600, letterSpacing: "-0.01em" },
    button: { textTransform: "none", fontWeight: 600 },
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage:
            "linear-gradient(145deg, rgba(20, 26, 48, 0.78) 0%, rgba(11, 15, 29, 0.72) 100%)",
          backdropFilter: "blur(20px) saturate(140%)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.06), 0 16px 40px -12px rgba(0,0,0,0.65)",
          color: "#F1F5F9",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage:
            "linear-gradient(145deg, rgba(20, 26, 48, 0.72) 0%, rgba(11, 15, 29, 0.62) 100%)",
          backdropFilter: "blur(22px) saturate(140%)",
          border: "1px solid rgba(255, 255, 255, 0.08)",
          boxShadow: "inset 0 1px 0 rgba(255,255,255,0.07), 0 18px 42px -14px rgba(0,0,0,0.65)",
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 18,
          background: "linear-gradient(155deg, rgba(18, 24, 44, 0.96) 0%, rgba(10, 14, 28, 0.96) 100%)",
          border: "1px solid rgba(129, 140, 248, 0.22)",
          backdropFilter: "blur(26px)",
          boxShadow: "0 24px 64px rgba(0, 0, 0, 0.8), 0 0 0 1px rgba(255,255,255,0.06)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          backgroundColor: "rgba(255, 255, 255, 0.035)",
          color: "#F1F5F9",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(255, 255, 255, 0.14)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(129, 140, 248, 0.55)",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#818CF8",
            borderWidth: 1.5,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#94A3B8",
          "&.Mui-focused": { color: "#A5B4FC" },
        },
      },
    },
    MuiTableContainer: {
      styleOverrides: {
        root: {
          background: "transparent",
          borderRadius: 16,
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: "1px solid rgba(255, 255, 255, 0.06)",
          color: "#E2E8F0",
        },
        head: {
          backgroundColor: "rgba(255, 255, 255, 0.04)",
          color: "#94A3B8",
          fontWeight: 600,
          fontSize: "0.78rem",
          textTransform: "uppercase",
          letterSpacing: "0.04em",
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: "#0F1426",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          backdropFilter: "blur(20px)",
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: "#E2E8F0",
          "&:hover": { backgroundColor: "rgba(99, 102, 241, 0.18)" },
          "&.Mui-selected": { backgroundColor: "rgba(99, 102, 241, 0.28)" },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        containedPrimary: {
          background: "linear-gradient(135deg, #6366F1 0%, #8B5CF6 100%)",
          boxShadow: "0 6px 20px -4px rgba(99, 102, 241, 0.55)",
          "&:hover": {
            background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 100%)",
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
          borderRadius: 999,
        },
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          color: "#94A3B8",
          "&.Mui-selected": { color: "#A5B4FC" },
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backdropFilter: "blur(16px)",
          border: "1px solid rgba(255, 255, 255, 0.1)",
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          backgroundColor: "#131A33",
          border: "1px solid rgba(255, 255, 255, 0.14)",
          color: "#F8FAFC",
          fontSize: "0.75rem",
        },
      },
    },
  },
});
