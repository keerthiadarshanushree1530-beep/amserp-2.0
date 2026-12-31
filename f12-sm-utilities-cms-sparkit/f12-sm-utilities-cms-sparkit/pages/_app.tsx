import "@/styles/globals.css";
import type { AppProps } from "next/app";
import Head from "next/head";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { getCosmicTheme, ThemeMode } from "@/lib/cosmicTheme";
import { useEffect, useMemo, useState } from "react";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

export default function App({ Component, pageProps }: AppProps) {
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");

  useEffect(() => {
    const apply = (mode: ThemeMode) => {
      setThemeMode(mode);
      document.documentElement.classList.toggle("dark", mode === "dark");
    };
    const saved =
      localStorage.getItem("amserp_theme") === "dark" ? "dark" : "light";
    apply(saved);
    const onCustom = (e: any) =>
      apply(e?.detail === "dark" ? "dark" : "light");
    const onStorage = (e: StorageEvent) => {
      if (e.key === "amserp_theme") {
        apply(e.newValue === "dark" ? "dark" : "light");
      }
    };
    window.addEventListener("amserp-theme-change", onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener("amserp-theme-change", onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  const activeTheme = useMemo(() => getCosmicTheme(themeMode), [themeMode]);

  return (
    <ThemeProvider theme={activeTheme}>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
      </Head>
      <CssBaseline />
      <Component {...pageProps} />
      <ToastContainer
        position="bottom-center"
        theme={themeMode}
        autoClose={4000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        draggable
        pauseOnHover={false}
      />
    </ThemeProvider>
  );
}
