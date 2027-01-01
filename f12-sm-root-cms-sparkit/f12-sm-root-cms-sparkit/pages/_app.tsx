import {
  AdminMenuItem,
  GuardianMenuItem,
  MenuItem,
  TeacherMenuItem,
} from "@/components/Utilities/MenuItem";
import { getEffectiveRole } from "@/lib/roles";
import { getCosmicTheme, ThemeMode } from "@/lib/cosmicTheme";
import RemoteDrawer from "@/components/RemoteService/RemoteDrawer";
import store from "@/redux/store";
import "react-image-gallery/styles/css/image-gallery.css";
import "@/styles/globals.css";
import "react-toastify/dist/ReactToastify.css";
import { ThemeProvider } from "@mui/material/styles";
import CssBaseline from "@mui/material/CssBaseline";
import { SessionProvider, useSession } from "next-auth/react";
import type { AppProps } from "next/app";
import Head from "next/head";
import { usePathname } from "next/navigation";
import { Provider, useDispatch, useSelector } from "react-redux";
import { ToastContainer } from "react-toastify";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/router";
import { getMfInstance } from "@/lib/mfRuntime";
import ProgressBar from "@/components/Utilities/ProgressBar";
import { Autocomplete, TextField, styled, autocompleteClasses } from "@mui/material";
import {
  fetchStudentList,
  searchforlist,
} from "@/redux/slice/student/studentListSlice";
import { EscalatorWarning } from "@mui/icons-material";

interface PopperComponentProps {
  anchorEl?: any;
  disablePortal?: boolean;
  open: boolean;
}

const StyledAutocompletePopper = styled("div")(() => ({
  [`& .${autocompleteClasses.paper}`]: {
    backgroundColor: "var(--app-bg)",
    backgroundImage: "var(--modal-bg)",
    backdropFilter: "blur(24px) saturate(160%)",
    border: "1px solid var(--card-border)",
    color: "var(--app-text)",
    fontSize: 13,
    borderRadius: 16,
    padding: 8,
    marginTop: 8,
    boxShadow: "var(--glass-shadow)",
  },
}));

function PopperComponent(props: PopperComponentProps) {
  const { disablePortal, anchorEl, open, ...other } = props;
  return open ? <StyledAutocompletePopper {...other} /> : null;
}

const ROLE_LABELS: Record<string, string> = {
  SUPER_ADMIN: "Super Admin",
  ADMIN: "School Admin",
  TEACHER: "Teacher",
  PARENT: "Guardian",
  GUARDIAN: "Guardian",
  USER: "Member",
};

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
  const router = useRouter();
  const role = getEffectiveRole(sessionData);
  const canSearchStudents =
    role === "SUPER_ADMIN" || role === "ADMIN" || role === "TEACHER";
  const drawerMenu =
    role === "SUPER_ADMIN"
      ? AdminMenuItem
      : role === "ADMIN"
      ? MenuItem
      : role === "TEACHER"
      ? TeacherMenuItem
      : GuardianMenuItem;
  const [loading, setLoading] = useState(false);
  const students = useSelector((state: any) => state.studentStoreList.data);
  const dashboardAdmin = useSelector((state: any) => state.dashboardStoreView.data);
  const [studentId, setStudentId] = useState<any>([]);
  const search = useSelector((state: any) => state.studentStoreList.search);
  const [open, setOpen] = useState(false);
  const [globalSearchState, setGlobalSearchState] = useState<boolean>(false);

  const userName =
    sessionData?.user?.name ||
    [sessionData?.user?.fn, sessionData?.user?.ln].filter(Boolean).join(" ") ||
    ROLE_LABELS[role] ||
    "Admin";
  const userRole = ROLE_LABELS[role] || "Workspace";
  const academicLabel = dashboardAdmin?.academicYear?.n || "Academic Workspace";

  useEffect(() => {
    const handleRouteChangeStart = () => setLoading(true);
    const handleRouteChangeComplete = () => setLoading(false);
    const handleRouteChangeError = () => setLoading(false);

    router.events.on("routeChangeStart", handleRouteChangeStart);
    router.events.on("routeChangeComplete", handleRouteChangeComplete);
    router.events.on("routeChangeError", handleRouteChangeError);

    return () => {
      router.events.off("routeChangeStart", handleRouteChangeStart);
      router.events.off("routeChangeComplete", handleRouteChangeComplete);
      router.events.off("routeChangeError", handleRouteChangeError);
    };
  }, [router.events]);

  const dispatch = useDispatch<any>();

  const getAllStudentList = () => {
    dispatch(
      fetchStudentList({
        session: sessionData,
        orgId: "",
        classId: "",
        divisionId: "",
        guardianId: "",
        limit: 20,
        isMain: true,
      })
    );
  };

  useEffect(() => {
    getMfInstance();
  }, []);

  useEffect(() => {
    if (sessionData && canSearchStudents && (open || globalSearchState)) {
      getAllStudentList();
    }
  }, [search, canSearchStudents, open, globalSearchState]);

  const changePage = (route: string) => {
    router.push({ pathname: route }, undefined, { shallow: true });
  };

  const handleGlobalSearch = () => {
    setGlobalSearchState(!globalSearchState);
  };

  return (
    <>
      {globalSearchState && pathname !== "/student" && (
        <div
          className="w-full h-full fixed inset-0 z-[9] opacity-60 bg-black backdrop-blur-sm"
          onClick={handleGlobalSearch}
        ></div>
      )}
      <RemoteDrawer
        menuItem={drawerMenu}
        sessionTitle={role === "SUPER_ADMIN" ? "Spark-It (Super Admin)" : "Spark-It"}
        title="Spark-It"
        userName={userName}
        userRole={userRole}
        academicLabel={academicLabel}
        isLoginPage={isLoginPage}
        pathname={pathname}
        image={process.env.BASE_URL + "images/logo.png"}
        globalSearchProps={{
          state: globalSearchState,
          handleSearch: handleGlobalSearch,
          className: `z-10`,
          children: (
            <>
              <EscalatorWarning
                sx={{
                  color: "var(--primary-color)",
                  position: "absolute",
                  zIndex: "10",
                  top: "9px",
                  left: "14px",
                }}
              />
              <Autocomplete
                fullWidth
                className="w-full sm:!w-[520px] cursor-pointer"
                id="student"
                options={students || []}
                getOptionLabel={(option) => option.name || ""}
                onChange={(_event, newValue) => {
                  handleGlobalSearch();
                  if (newValue?.id) {
                    changePage(`/student/${newValue?.id}`);
                  }
                }}
                value={studentId || null}
                onInputChange={(_event, value) => {
                  dispatch(searchforlist(value));
                }}
                filterOptions={(options, { inputValue }) =>
                  options.filter((option) =>
                    option.name.toLowerCase().includes(inputValue.toLowerCase())
                  )
                }
                onOpen={() => {
                  setStudentId([]);
                  setOpen(true);
                  getAllStudentList();
                  dispatch(searchforlist(""));
                }}
                open={open}
                onClose={() => {
                  setOpen(false);
                }}
                renderOption={(props, option) => (
                  <li {...props}>
                    <div
                      className="cursor-pointer py-1"
                      onClick={() => {
                        handleGlobalSearch();
                      }}
                    >
                      <strong style={{ color: "var(--app-text)" }}>{option.name}</strong>
                      <div className="text-xs font-medium" style={{ color: "var(--app-text-subtle)" }}>
                        Adm. No: {option.admission} · Class: {option.class} · Div:{" "}
                        {option.batch ?? "--"}
                      </div>
                    </div>
                  </li>
                )}
                PopperComponent={PopperComponent}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    name="student"
                    variant="outlined"
                    placeholder="Search Student..."
                    fullWidth
                    size="small"
                    sx={{
                      "& .MuiOutlinedInput-root": {
                        borderRadius: "14px",
                        backgroundColor: "var(--control-bg)",
                        color: "var(--app-text)",
                        padding: "6px 10px",
                        "& fieldset": { borderColor: "var(--card-border)" },
                        "&.Mui-focused fieldset": { borderColor: "var(--primary-color)", borderWidth: 2 },
                      },
                      "& .MuiInputBase-input": {
                        marginLeft: "28px",
                        color: "var(--app-text)",
                      },
                    }}
                  />
                )}
              />
            </>
          ),
        }}
      >
        {loading && <ProgressBar />}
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
    </>
  );
}
