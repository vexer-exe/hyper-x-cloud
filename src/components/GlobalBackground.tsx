"use client";

import React from "react";
import GradientASCII from "@/components/reactbits/GradientASCII";
import GradualBlur from "@/components/reactbits/GradualBlur";

export function GlobalBackground() {
  return (
    <>
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden opacity-30 select-none">
        <GradientASCII
          colors={["#d81e1e", "#fff6f6", "#ffa5a5", "#f83838"]}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
          speed={0.85}
        />
      </div>

      {/* React Bits GradualBlur Viewport Scroll Transitions */}
      <GradualBlur
        target="page"
        position="top"
        height="5.5rem"
        strength={1.6}
        layers={8}
        tint="rgba(9, 2, 4, 0.45)"
        zIndex={35}
      />
      <GradualBlur
        target="page"
        position="bottom"
        height="6.5rem"
        strength={2}
        layers={8}
        tint="rgba(9, 2, 4, 0.65)"
        autoHide={true}
        zIndex={35}
      />
    </>
  );
}

export default GlobalBackground;
