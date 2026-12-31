import React from "react";
import { Grid } from "@mui/material";

export default function DashboardShimmer() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Grid container spacing={2}>
        {[0, 1, 2, 3].map((i) => (
          <Grid item xs={12} sm={6} md={3} key={i}>
            <div className="cosmic-bento-skeleton" style={{ height: 128 }} />
          </Grid>
        ))}

        <Grid item xs={12} md={8}>
          <div className="cosmic-bento-skeleton" style={{ height: 320 }} />
        </Grid>
        <Grid item xs={12} md={4}>
          <div className="cosmic-bento-skeleton" style={{ height: 320 }} />
        </Grid>

        <Grid item xs={12} md={5}>
          <div className="cosmic-bento-skeleton" style={{ height: 220 }} />
        </Grid>
        <Grid item xs={12} md={4}>
          <div className="cosmic-bento-skeleton" style={{ height: 220 }} />
        </Grid>
        <Grid item xs={12} md={3}>
          <div className="cosmic-bento-skeleton" style={{ height: 220 }} />
        </Grid>
      </Grid>
    </div>
  );
}
