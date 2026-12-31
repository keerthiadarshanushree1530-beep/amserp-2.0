import React from "react";

export default function UtlShimmer(props: any) {
  return (
    <div
      className={`cosmic-bento-skeleton h-10 w-full rounded-xl ${props?.className ?? ""}`}
    />
  );
}
