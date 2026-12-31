import { createTheme } from "@mui/material/styles";

export type ThemeMode = "light" | "dark";

export function getCosmicTheme(mode: ThemeMode = "light") {
  const isDark = mode === "dark";

  return createTheme({
    palette: {
      mode,
      primary: {
        main: isDark ? "#818CF8" : "#4F46E5",
        light: isDark ? "#A5B4FC" : "#6366F1",
        dark: isDark ? "#6366F1" : "#4338CA",
        contrastText: "#FFFFFF",
      },
      secondary: {
        main: isDark ? "#A855F7" : "#9333EA",
        light: "#C084FC",
        dark: "#7E22CE",
        contrastText: "#FFFFFF",
      },
      info: {
        main: isDark ? "#38BDF8" : "#0284C7",
        light: "#38BDF8",
        dark: "#0369A1",
        contrastText: "#FFFFFF",
      },
      success: {
        main: isDark ? "#34D399" : "#059669",
        light: "#34D399",
        dark: "#047857",
        contrastText: "#FFFFFF",
      },
      warning: {
        main: isDark ? "#FBBF24" : "#D97706",
        light: "#FBBF24",
        dark: "#B45309",
        contrastText: "#FFFFFF",
      },
      error: {
        main: isDark ? "#FB7185" : "#E11D48",
        light: "#FB7185",
        dark: "#BE123C",
        contrastText: "#FFFFFF",
      },
      background: {
        default: isDark ? "#070913" : "#FFFFFF",
        paper: isDark ? "#0F1426" : "#F8FAFF",
      },
      text: {
        primary: isDark ? "#F8FAFC" : "#0F172A",
        secondary: isDark ? "#CBD5E1" : "#334155",
        disabled: isDark ? "#64748B" : "#64748B",
      },
      divider: isDark ? "rgba(129, 140, 248, 0.2)" : "rgba(99, 102, 241, 0.16)",
    },
    typography: {
      fontFamily:
        '"Plus Jakarta Sans", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
      h1: { fontWeight: 700, letterSpacing: "-0.025em" },
      h2: { fontWeight: 700, letterSpacing: "-0.025em" },
      h3: { fontWeight: 700, letterSpacing: "-0.02em" },
      h4: { fontWeight: 700, letterSpacing: "-0.02em" },
      h5: { fontWeight: 700, letterSpacing: "-0.015em" },
      h6: { fontWeight: 700, letterSpacing: "-0.01em" },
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
            backgroundColor: isDark ? "#070913" : "#FFFFFF",
            color: isDark ? "#F8FAFC" : "#0F172A",
            colorScheme: mode,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? "#0F1426" : "#F8FAFF",
            backgroundImage: isDark
              ? "linear-gradient(145deg, rgba(20, 26, 48, 0.94) 0%, rgba(11, 15, 29, 0.94) 100%)"
              : "linear-gradient(145deg, #FFFFFF 0%, #F5F7FF 55%, #FAF5FF 100%)",
            border: isDark
              ? "1px solid rgba(129, 140, 248, 0.2)"
              : "1px solid rgba(99, 102, 241, 0.18)",
            boxShadow: isDark
              ? "0 16px 36px -14px rgba(0, 0, 0, 0.72)"
              : "0 10px 28px -12px rgba(79, 70, 229, 0.14), 0 2px 8px rgba(15, 23, 42, 0.04)",
            color: isDark ? "#F8FAFC" : "#0F172A",
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            backgroundColor: isDark ? "#0F1426" : "#F8FAFF",
            backgroundImage: isDark
              ? "linear-gradient(145deg, rgba(20, 26, 48, 0.94) 0%, rgba(11, 15, 29, 0.94) 100%)"
              : "linear-gradient(145deg, #FFFFFF 0%, #EEF2FF 55%, #FAF5FF 100%)",
            border: isDark
              ? "1px solid rgba(129, 140, 248, 0.22)"
              : "1px solid rgba(99, 102, 241, 0.2)",
            boxShadow: isDark
              ? "0 16px 36px -14px rgba(0, 0, 0, 0.72)"
              : "0 12px 30px -12px rgba(79, 70, 229, 0.16), 0 2px 8px rgba(15, 23, 42, 0.04)",
            color: isDark ? "#F8FAFC" : "#0F172A",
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
            borderColor: isDark
              ? "rgba(129, 140, 248, 0.42)"
              : "rgba(99, 102, 241, 0.34)",
            color: isDark ? "#E0E7FF" : "#312E81",
            backgroundImage: isDark
              ? "linear-gradient(135deg, rgba(99, 102, 241, 0.16), rgba(139, 92, 246, 0.12))"
              : "linear-gradient(135deg, rgba(238,242,255,0.7), rgba(250,245,255,0.7))",
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            background: isDark
              ? "linear-gradient(90deg, rgba(49, 46, 129, 0.65) 0%, rgba(76, 29, 149, 0.55) 100%)"
              : "linear-gradient(90deg, #E0E7FF 0%, #EDE9FE 55%, #FCE7F3 100%)",
            color: isDark ? "#E0E7FF" : "#1E1B4B",
            fontWeight: 700,
            borderBottom: isDark
              ? "1px solid rgba(129, 140, 248, 0.25)"
              : "1px solid rgba(99, 102, 241, 0.24)",
          },
          root: {
            color: isDark ? "#F1F5F9" : "#0F172A",
            borderBottom: isDark
              ? "1px solid rgba(255, 255, 255, 0.08)"
              : "1px solid rgba(148, 163, 184, 0.22)",
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: isDark ? "rgba(255, 255, 255, 0.05)" : "#FFFFFF",
            color: isDark ? "#F8FAFC" : "#0F172A",
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: isDark
                ? "rgba(129, 140, 248, 0.28)"
                : "rgba(99, 102, 241, 0.28)",
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: isDark ? "#A5B4FC" : "#6366F1",
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: isDark ? "#818CF8" : "#4F46E5",
              borderWidth: "2px",
            },
          },
          input: {
            color: isDark ? "#F8FAFC" : "#0F172A",
            "&::placeholder": {
              color: isDark ? "#94A3B8" : "#475569",
              opacity: 1,
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: isDark ? "#CBD5E1" : "#334155",
            fontWeight: 600,
            "&.Mui-focused": {
              color: isDark ? "#A5B4FC" : "#4338CA",
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            backgroundColor: isDark ? "#0F1426" : "#FFFFFF",
            backgroundImage: isDark
              ? "linear-gradient(155deg, #13192E 0%, #0B0F1D 100%)"
              : "linear-gradient(155deg, #FFFFFF 0%, #F5F7FF 60%, #FAF5FF 100%)",
            border: isDark
              ? "1px solid rgba(129, 140, 248, 0.32)"
              : "1px solid rgba(99, 102, 241, 0.25)",
            boxShadow: isDark
              ? "0 24px 64px rgba(0, 0, 0, 0.85)"
              : "0 24px 60px -15px rgba(79, 70, 229, 0.24)",
            color: isDark ? "#F8FAFC" : "#0F172A",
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
            color: isDark ? "#F1F5F9" : "#0F172A",
            "&:hover": {
              backgroundColor: isDark
                ? "rgba(129, 140, 248, 0.16)"
                : "rgba(99, 102, 241, 0.08)",
            },
            "&.Mui-selected": {
              backgroundColor: isDark
                ? "rgba(129, 140, 248, 0.28)"
                : "rgba(99, 102, 241, 0.14)",
              color: isDark ? "#FFFFFF" : "#312E81",
              fontWeight: 600,
            },
          },
        },
      },
    },
  });
}

export const cosmicTheme = getCosmicTheme("light");
export default cosmicTheme;
