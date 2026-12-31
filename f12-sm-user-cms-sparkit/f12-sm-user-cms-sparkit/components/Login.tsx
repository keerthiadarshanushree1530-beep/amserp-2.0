import React, { useLayoutEffect, useState } from "react";
import "tailwindcss/tailwind.css";
import { Alert, Button, Grid, InputAdornment, TextField } from "@mui/material";
import { Controller, useForm } from "react-hook-form";
import { AutoAwesome, Visibility, VisibilityOff } from "@mui/icons-material";
import { getCsrfToken } from "next-auth/react";
import { GetServerSideProps } from "next";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import formatPhoneNumber from "./Utilities/FormatPhoneNumber";
import PhoneInput from "react-phone-input-2";
import "react-phone-input-2/lib/style.css";

type Maybe<T> = T | null | undefined;

type LoginForm = {
  phoneNumber: string;
  password: string;
  csrfToken?: Maybe<string>;
};

const schema = yup.object().shape({
  phoneNumber: yup.string().required(),
  password: yup.string().required(),
  csrfToken: yup.string().notRequired(),
});

export default function Login({
  shortCode,
  isAssociationLogin,
  signIn,
  session,
  router,
}: any) {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const { control, handleSubmit } = useForm<LoginForm>({
    resolver: yupResolver(schema),
    defaultValues: {
      phoneNumber: "",
      password: "",
    },
  });

  useLayoutEffect(() => {
    if (session?.accessToken) {
      router.replace("/");
    }
  }, [session]);

  const onSubmit = handleSubmit(async (data) => {
    try {
      setIsLoading(true);
      setError("");
      localStorage.setItem("shortCode", shortCode);

      const res = await signIn("credentials", {
        pn: data.phoneNumber,
        p: data.password,
        sc: shortCode,
        ial: isAssociationLogin,
        callbackUrl: "/",
        redirect: false,
      });

      if (res?.error != null) {
        setIsLoading(false);
        setError("User could not be validated");
      } else {
        router.replace("/");
      }
    } catch (err) {
      setIsLoading(false);
      setError("An unexpected error occurred");
      console.error("Sign-in error:", err);
    }
  });

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "24px 16px",
        backgroundColor: "var(--app-bg)",
        backgroundImage: "var(--app-bg-image)",
      }}
    >
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          width: "100%",
          maxWidth: 980,
          minHeight: 540,
          borderRadius: 22,
          overflow: "hidden",
          flexWrap: "wrap",
          background: "var(--login-card-bg)",
          border: "1px solid var(--card-border)",
          boxShadow:
            "0 28px 70px -18px rgba(79, 70, 229, 0.28), 0 6px 20px rgba(15, 23, 42, 0.08)",
        }}
      >
        {/* Mobile Brand Header Banner */}
        <div
          className="flex sm:hidden w-full items-center justify-between px-5 py-4"
          style={{
            background: "linear-gradient(135deg, #312E81 0%, #4F46E5 55%, #DB2777 100%)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                background: "rgba(255,255,255,0.22)",
                border: "1px solid rgba(255,255,255,0.38)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <AutoAwesome sx={{ fontSize: 18, color: "#fff" }} />
            </div>
            <div>
              <div style={{ color: "#FFFFFF", fontWeight: 700, fontSize: 16 }}>
                Spark-It SM
              </div>
              <div style={{ color: "#E0E7FF", fontSize: 11 }}>
                School Command Workspace
              </div>
            </div>
          </div>
          <span
            style={{
              fontSize: 10.5,
              fontWeight: 700,
              padding: "3px 8px",
              borderRadius: 999,
              background: "rgba(255,255,255,0.22)",
              color: "#FFFFFF",
            }}
          >
            2027 OS
          </span>
        </div>

        {/* Left Gradient Visual Panel */}
        <div
          className="hidden sm:flex"
          style={{
            width: "50%",
            position: "relative",
            flexDirection: "column",
            justifyContent: "space-between",
            padding: 36,
            background:
              "linear-gradient(160deg, #312E81 0%, #4F46E5 50%, #7C3AED 82%, #DB2777 100%)",
            borderRight: "1px solid rgba(99, 102, 241, 0.2)",
          }}
        >
          <img
            src={`${process.env.BASE_URL ?? ""}/images/LoginImage.jpeg`}
            alt="Campus"
            style={{
              position: "absolute",
              inset: 0,
              width: "100%",
              height: "100%",
              objectFit: "cover",
              opacity: 0.2,
              mixBlendMode: "luminosity",
            }}
          />
          <div style={{ position: "relative", zIndex: 1, display: "flex", alignItems: "center", gap: 10 }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 11,
                background: "linear-gradient(135deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0.14) 100%)",
                border: "1px solid rgba(255,255,255,0.4)",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                boxShadow: "0 8px 24px -4px rgba(15, 23, 42, 0.35)",
              }}
            >
              <AutoAwesome sx={{ fontSize: 20, color: "#fff" }} />
            </div>
            <span style={{ color: "#FFFFFF", fontWeight: 700, fontSize: 18, letterSpacing: "-0.02em" }}>
              Spark-It SM
            </span>
            <span
              style={{
                fontSize: 11,
                fontWeight: 700,
                padding: "2px 8px",
                borderRadius: 999,
                background: "rgba(255,255,255,0.2)",
                border: "1px solid rgba(255,255,255,0.34)",
                color: "#FFFFFF",
              }}
            >
              2027 OS
            </span>
          </div>

          <div
            style={{
              position: "relative",
              zIndex: 1,
              padding: 22,
              borderRadius: 18,
              background: "rgba(15, 23, 42, 0.42)",
              backdropFilter: "blur(12px)",
              border: "1px solid rgba(255, 255, 255, 0.28)",
            }}
          >
            <p style={{ margin: "0 0 6px 0", fontSize: 12, fontWeight: 700, color: "#E0E7FF", letterSpacing: "0.06em", textTransform: "uppercase" }}>
              School Command Workspace
            </p>
            <h2 style={{ margin: "0 0 8px 0", fontSize: 22, fontWeight: 700, color: "#FFFFFF", lineHeight: 1.3 }}>
              Unified Admissions, Attendance, Academics &amp; Fees
            </h2>
            <p style={{ margin: 0, fontSize: 13, color: "#F1F5F9", lineHeight: 1.55 }}>
              Real-time analytics for Super Admins, School Admins, and Faculty with automated cloud stack monitoring.
            </p>
          </div>
        </div>

        {/* Right Sign-In Form */}
        <div
          className="flex-1 flex flex-col justify-center px-5 py-7 sm:px-9 sm:py-10"
          style={{
            background: "var(--login-form-bg)",
          }}
        >
          <div style={{ maxWidth: 360, width: "100%", margin: "0 auto" }}>
            <div style={{ marginBottom: 28 }}>
              <span
                style={{
                  display: "inline-block",
                  fontSize: 12,
                  fontWeight: 700,
                  color: "#6366F1",
                  marginBottom: 8,
                  letterSpacing: "0.04em",
                }}
              >
                AMSERP 2.0 PORTAL
              </span>
              <h1 style={{ margin: "0 0 6px 0", fontSize: 26, fontWeight: 800, color: "var(--app-text)", letterSpacing: "-0.02em" }}>
                Welcome Back
              </h1>
              <p style={{ margin: 0, fontSize: 14, color: "var(--app-text-muted)", fontWeight: 500 }}>
                Please login to your account
              </p>
            </div>

            <form onSubmit={onSubmit}>
              <Grid container spacing={2.2}>
                <Grid xs={12} item>
                  <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "var(--app-text-muted)", marginBottom: 6 }}>
                    Mobile Number
                  </label>
                  <Controller
                    name="phoneNumber"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error: fieldErr } }) => (
                      <>
                        <PhoneInput
                          country={"in"}
                          value={field.value}
                          onChange={(value) =>
                            field.onChange(formatPhoneNumber(value))
                          }
                          containerStyle={{ width: "100%" }}
                          dropdownStyle={{
                            width: "min(300px, calc(100vw - 64px))",
                            padding: "8px",
                          }}
                          inputStyle={{
                            paddingLeft: "52px",
                          }}
                          inputProps={{
                            name: "mobileNumber",
                            required: true,
                            className: "phone-input-field",
                          }}
                          containerClass="phone-input-container"
                          specialLabel=""
                        />
                        {fieldErr && (
                          <span style={{ color: "#BE123C", fontSize: "12px", fontWeight: 600, marginTop: 4, display: "block" }}>
                            Phone Number is required
                          </span>
                        )}
                      </>
                    )}
                  />
                </Grid>

                <Grid xs={12} item>
                  <label style={{ display: "block", fontSize: 12.5, fontWeight: 700, color: "var(--app-text-muted)", marginBottom: 6 }}>
                    Password
                  </label>
                  <Controller
                    name="password"
                    control={control}
                    rules={{ required: true }}
                    render={({ field, fieldState: { error: fieldErr } }) => (
                      <TextField
                        name="password"
                        variant="outlined"
                        type={showPassword ? "text" : "password"}
                        placeholder="Enter password"
                        value={field.value}
                        onChange={field.onChange}
                        error={!!fieldErr}
                        fullWidth
                        helperText={fieldErr ? "Password is required" : null}
                        size="small"
                        sx={{
                          "& .MuiOutlinedInput-root": {
                            borderRadius: "10px",
                            backgroundColor: "var(--card-inner-bg)",
                            color: "var(--app-text)",
                            height: 44,
                            "& fieldset": { borderColor: "var(--card-border)" },
                            "&:hover fieldset": { borderColor: "#6366F1" },
                            "&.Mui-focused fieldset": { borderColor: "#6366F1", borderWidth: "1.5px" },
                          },
                          "& input::placeholder": {
                            color: "var(--app-text-subtle)",
                            opacity: 1,
                          },
                        }}
                        InputProps={{
                          endAdornment: (
                            <InputAdornment position="end">
                              {showPassword ? (
                                <VisibilityOff
                                  sx={{ color: "var(--app-text-subtle)", cursor: "pointer", fontSize: 19 }}
                                  onClick={() => setShowPassword(false)}
                                />
                              ) : (
                                <Visibility
                                  sx={{ color: "var(--app-text-subtle)", cursor: "pointer", fontSize: 19 }}
                                  onClick={() => setShowPassword(true)}
                                />
                              )}
                            </InputAdornment>
                          ),
                        }}
                      />
                    )}
                  />
                </Grid>
              </Grid>

              {error && (
                <Alert
                  severity="error"
                  sx={{
                    mt: 2,
                    borderRadius: "10px",
                    background: "var(--modal-cancel-bg)",
                    border: "1px solid var(--modal-cancel-border)",
                    color: "var(--modal-cancel-text)",
                    fontWeight: 600,
                  }}
                >
                  {error}
                </Alert>
              )}

              <p style={{ fontSize: 13, textAlign: "right", color: "#6366F1", fontWeight: 600, margin: "14px 0 18px 0" }}>
                Forgot Password?
              </p>

              <Button
                className="tw-login-button"
                type="submit"
                disabled={isLoading}
                sx={{
                  textTransform: "none",
                  py: 1.35,
                  borderRadius: "12px",
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "#FFFFFF",
                  background: "linear-gradient(135deg, #4F46E5 0%, #7C3AED 55%, #DB2777 100%)",
                  boxShadow: "0 10px 26px -6px rgba(79, 70, 229, 0.55)",
                  "&:hover": {
                    background: "linear-gradient(135deg, #4338CA 0%, #6D28D9 55%, #BE185D 100%)",
                  },
                }}
              >
                {isLoading ? "Signing in..." : "Login"}
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async (context) => {
  return {
    props: {
      csrfToken: await getCsrfToken(context),
    },
  };
};
