import { createTheme } from "@mui/material/styles";

export const cosmicTheme = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#4F46E5",
      light: "#6366F1",
      dark: "#4338CA",
      contrastText: "#FFFFFF",
    },
    secondary: {
      main: "#9333EA",
      light: "#A855F7",
      dark: "#7E22CE",
      contrastText: "#FFFFFF",
    },
    info: {
      main: "#0284C7",
      light: "#0EA5E9",
      dark: "#0369A1",
      contrastText: "#FFFFFF",
    },
    success: {
      main: "#059669",
      light: "#10B981",
      dark: "#047857",
      contrastText: "#FFFFFF",
    },
    warning: {
      main: "#D97706",
      light: "#F59E0B",
      dark: "#B45309",
      contrastText: "#FFFFFF",
    },
    error: {
      main: "#E11D48",
      light: "#F43F5E",
      dark: "#BE123C",
      contrastText: "#FFFFFF",
    },
    background: {
      default: "#FFFFFF",
      paper: "#F8FAFF",
    },
    text: {
      primary: "#0F172A",
      secondary: "#334155",
      disabled: "#64748B",
    },
    divider: "rgba(99, 102, 241, 0.16)",
  },
  typography: {
    fontFamily:
      '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
    h1: { fontWeight: 700, letterSpacing: "-0.025em", color: "#0F172A" },
    h2: { fontWeight: 700, letterSpacing: "-0.025em", color: "#0F172A" },
    h3: { fontWeight: 700, letterSpacing: "-0.02em", color: "#0F172A" },
    h4: { fontWeight: 700, letterSpacing: "-0.02em", color: "#0F172A" },
    h5: { fontWeight: 700, letterSpacing: "-0.015em", color: "#0F172A" },
    h6: { fontWeight: 700, letterSpacing: "-0.01em", color: "#0F172A" },
    button: {
      textTransform: "none",
      fontWeight: 600,
    },
  },
  shape: {
    borderRadius: 16,
  },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          backgroundColor: "#FFFFFF",
          color: "#0F172A",
          colorScheme: "light",
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundColor: "#F8FAFF",
          backgroundImage:
            "linear-gradient(145deg, #FFFFFF 0%, #F5F7FF 55%, #FAF5FF 100%)",
          border: "1px solid rgba(99, 102, 241, 0.18)",
          boxShadow:
            "0 10px 28px -12px rgba(79, 70, 229, 0.14), 0 2px 8px rgba(15, 23, 42, 0.04)",
          color: "#0F172A",
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          backgroundColor: "#F8FAFF",
          backgroundImage:
            "linear-gradient(145deg, #FFFFFF 0%, #EEF2FF 55%, #FAF5FF 100%)",
          border: "1px solid rgba(99, 102, 241, 0.2)",
          boxShadow:
            "0 12px 30px -12px rgba(79, 70, 229, 0.16), 0 2px 8px rgba(15, 23, 42, 0.04)",
          color: "#0F172A",
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 600,
        },
        containedPrimary: {
          backgroundImage:
            "linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #C026D3 100%)",
          color: "#FFFFFF",
          boxShadow: "0 8px 20px -6px rgba(99, 102, 241, 0.55)",
          "&:hover": {
            backgroundImage:
              "linear-gradient(135deg, #4338CA 0%, #6D28D9 55%, #A21CAF 100%)",
            boxShadow: "0 10px 24px -4px rgba(99, 102, 241, 0.65)",
          },
        },
        outlined: {
          borderColor: "rgba(99, 102, 241, 0.34)",
          color: "#312E81",
          backgroundImage:
            "linear-gradient(135deg, rgba(238,242,255,0.7), rgba(250,245,255,0.7))",
          "&:hover": {
            borderColor: "#4F46E5",
            backgroundImage:
              "linear-gradient(135deg, rgba(224,231,255,0.95), rgba(243,232,255,0.95))",
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          background:
            "linear-gradient(90deg, #E0E7FF 0%, #EDE9FE 55%, #FCE7F3 100%)",
          color: "#1E1B4B",
          fontWeight: 700,
          borderBottom: "1px solid rgba(99, 102, 241, 0.24)",
        },
        root: {
          color: "#0F172A",
          borderBottom: "1px solid rgba(148, 163, 184, 0.22)",
        },
      },
    },
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          backgroundColor: "#FFFFFF",
          color: "#0F172A",
          "& .MuiOutlinedInput-notchedOutline": {
            borderColor: "rgba(99, 102, 241, 0.28)",
          },
          "&:hover .MuiOutlinedInput-notchedOutline": {
            borderColor: "#6366F1",
          },
          "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
            borderColor: "#4F46E5",
            borderWidth: "2px",
          },
        },
        input: {
          color: "#0F172A",
          "&::placeholder": {
            color: "#475569",
            opacity: 1,
          },
        },
      },
    },
    MuiInputLabel: {
      styleOverrides: {
        root: {
          color: "#334155",
          fontWeight: 600,
          "&.Mui-focused": {
            color: "#4338CA",
          },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          backgroundColor: "#FFFFFF",
          backgroundImage:
            "linear-gradient(155deg, #FFFFFF 0%, #F5F7FF 60%, #FAF5FF 100%)",
          border: "1px solid rgba(99, 102, 241, 0.25)",
          boxShadow: "0 24px 60px -15px rgba(79, 70, 229, 0.24)",
          color: "#0F172A",
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          fontWeight: 600,
        },
      },
    },
    MuiMenuItem: {
      styleOverrides: {
        root: {
          color: "#0F172A",
          "&:hover": {
            backgroundColor: "rgba(99, 102, 241, 0.08)",
          },
          "&.Mui-selected": {
            backgroundColor: "rgba(99, 102, 241, 0.14)",
            color: "#312E81",
            fontWeight: 600,
          },
        },
      },
    },
  },
});

export default cosmicTheme;
