import { AdminMenuItem, MenuItem, RestrictedMenuItem } from "@/components/MenuItem";
import RemoteDrawer from "@/components/RemoteService/RemoteDrawer";
import store from "@/redux/store";
import "@/styles/globals.css";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { getCosmicTheme, ThemeMode } from "@/lib/cosmicTheme";
import { SessionProvider, useSession } from "next-auth/react";
import type { AppProps } from "next/app";
import Head from "next/head";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { Provider } from "react-redux";
import { ToastContainer } from "react-toastify";

export default function App({
  Component,
  pageProps: { session, ...pageProps },
}: AppProps) {
  const pathname: any = usePathname();
  const isLoginPage: boolean =
    pathname &&
    (pathname === "/auth/login" || pathname.includes("school/login"));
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
      <Provider store={store}>
        <SessionProvider session={session}>
          <ComponentWrapper
            Component={Component}
            session={session}
            pathname={pathname}
            isLoginPage={isLoginPage}
            themeMode={themeMode}
            {...pageProps}
          />
        </SessionProvider>
      </Provider>
    </ThemeProvider>
  );
}

function ComponentWrapper({
  Component,
  pathname,
  isLoginPage,
  themeMode,
  ...pageProps
}: {
  Component: any;
  session: any;
  pathname: any;
  isLoginPage: boolean;
  themeMode: ThemeMode;
  pageProps: any;
}) {
  const { data: sessionData }: any = useSession();

  const roles: string[] = Array.isArray(sessionData?.roles)
    ? sessionData.roles.map((r: any) => String(r).toUpperCase())
    : [];
  const orgRoles: string[] = Array.isArray(sessionData?.teacher)
    ? sessionData.teacher.map((r: any) => String(r).toUpperCase())
    : sessionData?.teacher
    ? [String(sessionData.teacher).toUpperCase()]
    : [];

  const isSuperAdmin =
    roles.includes("SUPER_ADMIN") || orgRoles.includes("SUPER_ADMIN");
  const isSchoolAdmin = roles.includes("ADMIN") || orgRoles.includes("ADMIN");

  const drawerMenu = isSuperAdmin
    ? AdminMenuItem
    : isSchoolAdmin
    ? MenuItem
    : RestrictedMenuItem;

  return (
    <RemoteDrawer
      menuItem={drawerMenu}
      sessionTitle={"School Management"}
      title="School Management"
      isLoginPage={isLoginPage}
      image={process.env.BASE_URL + "/images/logo.png"}
      pathname={pathname}
    >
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
    </RemoteDrawer>
  );
}
