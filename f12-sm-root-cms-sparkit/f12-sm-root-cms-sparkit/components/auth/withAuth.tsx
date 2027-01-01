import React, { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { signOut, useSession } from "next-auth/react";
import { Box, Button, Paper, Typography } from "@mui/material";
import { getEffectiveRole, isRouteAllowedForRole } from "@/lib/roles";

export default function withAuth(
  InnerComponent: any,
  authorisationRequired?: boolean,
  allowedRoles?: string[]
) {
  function Auth(props: any) {
    const router = useRouter();
    const { data: session, status }: any = useSession();
    const [shortCode, setShortCode] = useState<string | null>(null);

    useEffect(() => {
      const storedShortCode = localStorage.getItem("shortCode");
      if (storedShortCode) {
        setShortCode(storedShortCode);
      }
    }, []);

    useEffect(() => {
      if (
        status !== "loading" &&
        authorisationRequired &&
        (!session || !session.accessToken)
      ) {
        router.replace("/auth/login");
      }
    }, [status, session, router]);

    if (authorisationRequired && status === "loading") {
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 14, background: "var(--app-bg)", padding: 12 }}>
          <div className="cosmic-bento-skeleton" style={{ height: 120 }} />
          <div className="cosmic-bento-skeleton" style={{ height: 280 }} />
        </div>
      );
    }

    if (authorisationRequired && (!session || !session.accessToken)) {
      return null;
    }

    const effectiveRole = getEffectiveRole(session);
    const routeAllowed = isRouteAllowedForRole(router.pathname, effectiveRole);
    const explicitRoleAllowed =
      !allowedRoles ||
      allowedRoles.map((r) => r.toUpperCase()).includes(effectiveRole);

    if (authorisationRequired && (!routeAllowed || !explicitRoleAllowed)) {
      return (
        <Box
          sx={{
            minHeight: "65vh",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            p: 3,
          }}
        >
          <Paper elevation={2} sx={{ maxWidth: 480, width: "100%", p: 4, borderRadius: 3 }}>
            <Typography variant="h5" fontWeight={700} color="#be123c" gutterBottom>
              Access Restricted
            </Typography>
            <Typography variant="body2" sx={{ mb: 3, color: "#334155", fontWeight: 500 }}>
              Your account role (<strong>{effectiveRole}</strong>) does not have permission to access{" "}
              <code>{router.pathname}</code>.
              {effectiveRole === "PARENT"
                ? " Guardians use the AMSERP Mobile App for student attendance, diary, homework, notices, and fees."
                : ""}
            </Typography>
            <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
              <Button
                variant="contained"
                onClick={() => router.push("/")}
                sx={{
                  backgroundImage: "linear-gradient(135deg, #059669 0%, #047857 100%)",
                  textTransform: "none",
                }}
              >
                Go to Home
              </Button>
              <Button
                variant="outlined"
                color="error"
                onClick={() => signOut({ callbackUrl: "/auth/login" })}
                sx={{ textTransform: "none" }}
              >
                Logout
              </Button>
            </Box>
          </Paper>
        </Box>
      );
    }

    return <InnerComponent {...props} shortCode={shortCode} />;
  }

  return Auth;
}
