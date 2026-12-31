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
    info: { main: "#06B6D4", light: "#22D3EE" },
    success: { main: "#10B981", light: "#34D399" },
    warning: { main: "#F59E0B", light: "#FBBF24" },
    error: { main: "#F43F5E", light: "#FB7185" },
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
  shape: { borderRadius: 14 },
  typography: {
    fontFamily: "'Plus Jakarta Sans', 'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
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
          color: "#F1F5F9",
        },
      },
    },
  },
});
