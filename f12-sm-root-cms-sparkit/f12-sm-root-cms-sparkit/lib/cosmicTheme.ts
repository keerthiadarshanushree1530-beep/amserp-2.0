import { createTheme } from "@mui/material/styles";

export type ThemeMode = "light" | "dark";

export const EMERALD_GLASS_TOKENS = {
  palette: {
    forest950: "#022C22",
    forest900: "#064E3B",
    forest800: "#065F46",
    emerald700: "#047857",
    emerald600: "#059669",
    emerald500: "#10B981",
    emerald400: "#34D399",
    mint300: "#6EE7B7",
    mint200: "#A7F3D0",
    mint100: "#D1FAE5",
    mint50: "#ECFDF5",
  },
  light: {
    background: "#F7FBF8",
    backgroundSecondary: "#EFF8F2",
    surface: "#FFFFFF",
    surfaceSecondary: "#F0FDF4",
    surfaceElevated: "#FFFFFF",
    primary: "#059669",
    primaryHover: "#047857",
    primaryActive: "#065F46",
    accent: "#6EE7B7",
    textPrimary: "#102A20",
    textSecondary: "#64796D",
    textMuted: "#94A99B",
    border: "#DCEBE1",
    divider: "#E7F1E9",
    glassBackground: "rgba(255, 255, 255, 0.68)",
    glassBorder: "rgba(255, 255, 255, 0.85)",
    glassShadow: "0 12px 40px rgba(6, 95, 70, 0.09)",
    success: "#059669",
    warning: "#D97706",
    danger: "#E11D48",
    info: "#0284C7",
  },
  dark: {
    background: "#071B14",
    backgroundSecondary: "#0B261B",
    surface: "#102D20",
    surfaceSecondary: "#153827",
    surfaceElevated: "#1A4230",
    primary: "#34D399",
    primaryHover: "#6EE7B7",
    primaryActive: "#10B981",
    accent: "#6EE7B7",
    textPrimary: "#F0FDF4",
    textSecondary: "#B4D1BF",
    textMuted: "#829F8C",
    border: "#28513A",
    divider: "#234532",
    glassBackground: "rgba(16, 45, 32, 0.78)",
    glassBorder: "rgba(167, 243, 208, 0.16)",
    glassShadow: "0 12px 40px rgba(2, 44, 34, 0.52)",
    success: "#34D399",
    warning: "#FBBF24",
    danger: "#FB7185",
    info: "#38BDF8",
  },
};

export function getCosmicTheme(mode: ThemeMode = "light") {
  const isDark = mode === "dark";
  const t = isDark ? EMERALD_GLASS_TOKENS.dark : EMERALD_GLASS_TOKENS.light;

  return createTheme({
    palette: {
      mode,
      primary: {
        main: t.primary,
        light: isDark ? "#6EE7B7" : "#10B981",
        dark: isDark ? "#10B981" : "#047857",
        contrastText: isDark ? "#022C22" : "#FFFFFF",
      },
      secondary: {
        main: isDark ? "#6EE7B7" : "#065F46",
        light: "#A7F3D0",
        dark: "#022C22",
        contrastText: isDark ? "#022C22" : "#FFFFFF",
      },
      info: {
        main: t.info,
        light: "#38BDF8",
        dark: "#0369A1",
        contrastText: "#FFFFFF",
      },
      success: {
        main: t.success,
        light: "#34D399",
        dark: "#047857",
        contrastText: "#FFFFFF",
      },
      warning: {
        main: t.warning,
        light: "#FBBF24",
        dark: "#B45309",
        contrastText: "#FFFFFF",
      },
      error: {
        main: t.danger,
        light: "#FB7185",
        dark: "#BE123C",
        contrastText: "#FFFFFF",
      },
      background: {
        default: t.background,
        paper: t.surface,
      },
      text: {
        primary: t.textPrimary,
        secondary: t.textSecondary,
        disabled: t.textMuted,
      },
      divider: t.divider,
    },
    typography: {
      fontFamily: '"Inter", "Noto Sans Malayalam", system-ui, sans-serif',
      h1: {
        fontFamily: '"Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.025em",
      },
      h2: {
        fontFamily: '"Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.025em",
      },
      h3: {
        fontFamily: '"Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.02em",
      },
      h4: {
        fontFamily: '"Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.02em",
      },
      h5: {
        fontFamily: '"Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.015em",
      },
      h6: {
        fontFamily: '"Plus Jakarta Sans", "Noto Sans Malayalam", system-ui, sans-serif',
        fontWeight: 700,
        letterSpacing: "-0.01em",
      },
      button: {
        fontFamily: '"Inter", "Noto Sans Malayalam", system-ui, sans-serif',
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
            backgroundColor: t.background,
            color: t.textPrimary,
            colorScheme: mode,
          },
        },
      },
      MuiPaper: {
        styleOverrides: {
          root: {
            backgroundColor: t.surface,
            backgroundImage: isDark
              ? "linear-gradient(155deg, rgba(16, 45, 32, 0.84) 0%, rgba(11, 38, 27, 0.88) 100%)"
              : "linear-gradient(155deg, rgba(255, 255, 255, 0.78) 0%, rgba(240, 253, 244, 0.72) 100%)",
            backdropFilter: "blur(20px) saturate(150%)",
            border: isDark
              ? "1px solid rgba(167, 243, 208, 0.16)"
              : `1px solid ${t.border}`,
            boxShadow: isDark
              ? "0 12px 40px rgba(2, 44, 34, 0.5), inset 0 1px 0 rgba(167, 243, 208, 0.1)"
              : "0 12px 40px rgba(6, 95, 70, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.9)",
            color: t.textPrimary,
          },
        },
      },
      MuiCard: {
        styleOverrides: {
          root: {
            borderRadius: 22,
            backgroundColor: t.surface,
            backgroundImage: isDark
              ? "linear-gradient(155deg, rgba(16, 45, 32, 0.82) 0%, rgba(11, 38, 27, 0.84) 100%)"
              : "linear-gradient(155deg, rgba(255, 255, 255, 0.72) 0%, rgba(240, 253, 244, 0.78) 100%)",
            backdropFilter: "blur(24px) saturate(160%)",
            border: isDark
              ? "1px solid rgba(167, 243, 208, 0.16)"
              : `1px solid ${t.border}`,
            boxShadow: isDark
              ? "0 12px 40px rgba(2, 44, 34, 0.5), inset 0 1px 0 rgba(167, 243, 208, 0.12)"
              : "0 12px 40px rgba(6, 95, 70, 0.09), inset 0 1px 0 rgba(255, 255, 255, 0.95)",
            color: t.textPrimary,
          },
        },
      },
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            minHeight: 40,
            fontWeight: 600,
            transition: "transform 180ms ease, box-shadow 180ms ease, filter 180ms ease",
          },
          containedPrimary: {
            backgroundImage: isDark
              ? "linear-gradient(135deg, #10B981 0%, #059669 100%)"
              : "linear-gradient(135deg, #059669 0%, #047857 100%)",
            color: "#FFFFFF",
            boxShadow: "0 8px 20px -6px rgba(5, 150, 105, 0.45)",
            "&:hover": {
              backgroundImage: isDark
                ? "linear-gradient(135deg, #34D399 0%, #10B981 100%)"
                : "linear-gradient(135deg, #047857 0%, #065F46 100%)",
              color: isDark ? "#022C22" : "#FFFFFF",
              boxShadow: "0 10px 26px -5px rgba(5, 150, 105, 0.55)",
            },
          },
          outlined: {
            borderColor: t.border,
            color: isDark ? "#F0FDF4" : "#065F46",
            backgroundColor: t.glassBackground,
            backdropFilter: "blur(12px)",
            "&:hover": {
              borderColor: t.primary,
              backgroundColor: t.surfaceSecondary,
            },
          },
        },
      },
      MuiTableContainer: {
        styleOverrides: {
          root: {
            borderRadius: 16,
            backgroundColor: t.surface,
            border: `1px solid ${t.border}`,
          },
        },
      },
      MuiTableCell: {
        styleOverrides: {
          head: {
            backgroundColor: isDark ? "#153827" : "#F0FDF4",
            backgroundImage: isDark
              ? "linear-gradient(90deg, #153827 0%, #102D20 100%)"
              : "linear-gradient(90deg, #ECFDF5 0%, #F0FDF4 100%)",
            color: isDark ? "#A7F3D0" : "#065F46",
            fontWeight: 700,
            borderBottom: `1px solid ${t.divider}`,
          },
          root: {
            color: t.textPrimary,
            borderBottom: `1px solid ${t.divider}`,
          },
        },
      },
      MuiOutlinedInput: {
        styleOverrides: {
          root: {
            borderRadius: 12,
            backgroundColor: isDark ? "#153827" : "#FFFFFF",
            color: t.textPrimary,
            "& .MuiOutlinedInput-notchedOutline": {
              borderColor: t.border,
            },
            "&:hover .MuiOutlinedInput-notchedOutline": {
              borderColor: t.primary,
            },
            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
              borderColor: t.primary,
              borderWidth: "2px",
            },
          },
          input: {
            color: t.textPrimary,
            "&::placeholder": {
              color: t.textSecondary,
              opacity: 1,
            },
          },
        },
      },
      MuiInputLabel: {
        styleOverrides: {
          root: {
            color: t.textSecondary,
            fontWeight: 600,
            "&.Mui-focused": {
              color: t.primary,
            },
          },
        },
      },
      MuiDialog: {
        styleOverrides: {
          paper: {
            borderRadius: 24,
            backgroundColor: t.surface,
            backgroundImage: isDark
              ? "linear-gradient(155deg, rgba(16, 45, 32, 0.94) 0%, rgba(11, 38, 27, 0.96) 100%)"
              : "linear-gradient(155deg, rgba(255, 255, 255, 0.94) 0%, rgba(240, 253, 244, 0.92) 100%)",
            backdropFilter: "blur(20px) saturate(160%)",
            border: `1px solid ${isDark ? "rgba(167, 243, 208, 0.2)" : t.border}`,
            boxShadow: isDark
              ? "0 24px 64px rgba(2, 44, 34, 0.78)"
              : "0 24px 60px -12px rgba(6, 95, 70, 0.18)",
            color: t.textPrimary,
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
      MuiMenuItem: {
        styleOverrides: {
          root: {
            color: t.textPrimary,
            borderRadius: 8,
            "&:hover": {
              backgroundColor: isDark ? "#1A4230" : "#ECFDF5",
            },
            "&.Mui-selected": {
              backgroundColor: isDark
                ? "rgba(52, 211, 153, 0.2)"
                : "#D1FAE5",
              color: isDark ? "#6EE7B7" : "#065F46",
              fontWeight: 600,
            },
          },
        },
      },
      MuiCheckbox: {
        styleOverrides: {
          root: {
            color: t.textSecondary,
            "&.Mui-checked": {
              color: t.primary,
            },
          },
        },
      },
      MuiRadio: {
        styleOverrides: {
          root: {
            color: t.textSecondary,
            "&.Mui-checked": {
              color: t.primary,
            },
          },
        },
      },
      MuiTab: {
        styleOverrides: {
          root: {
            color: t.textSecondary,
            fontWeight: 600,
            textTransform: "none",
            "&.Mui-selected": {
              color: t.primary,
              fontWeight: 700,
            },
          },
        },
      },
      MuiTabs: {
        styleOverrides: {
          indicator: {
            backgroundColor: t.primary,
          },
        },
      },
    },
  });
}

export const emeraldTheme = getCosmicTheme("light");
export const cosmicTheme = emeraldTheme;
export default emeraldTheme;
