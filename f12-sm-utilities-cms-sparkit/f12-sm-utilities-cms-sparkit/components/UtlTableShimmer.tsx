import { UtlTableShimmerProps } from "@/interface/utl";
import { TableCell } from "@mui/material";
import React from "react";

export default function UtlTableShimmer(props: UtlTableShimmerProps) {
  const { count } = props;

  return (
    <TableCell colSpan={count} sx={{ py: 1.4, px: 2, borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
      <div className="cosmic-bento-skeleton h-9 w-full rounded-xl" />
    </TableCell>
  );
}
