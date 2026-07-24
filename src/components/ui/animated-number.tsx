"use client";

/**
 * Desk-calculator numbers — shared odometer primitives.
 *
 * AnimatedNumber rolls to its new value with the house ease (extracted from
 * the PDP's AnimatedRupees so cart, checkout, drawer and bulk desk all feel
 * like the same machine). Snaps instantly under prefers-reduced-motion.
 */

import { useEffect, useState } from "react";
import { animate, useMotionValue, useReducedMotion } from "framer-motion";
import { formatPrice } from "@/lib/commerce/catalog";

const EASE = [0.16, 1, 0.3, 1] as const;

export function AnimatedNumber({
  value,
  format = (v: number) => String(v),
}: {
  value: number;
  /** stable formatter, e.g. formatPrice or toLocaleString */
  format?: (v: number) => string;
}) {
  const reduce = useReducedMotion();
  const mv = useMotionValue(value);
  const [display, setDisplay] = useState(value);

  useEffect(() => {
    // Reduced motion: skip the roll entirely — the render below uses `value`
    // directly, so this effect never sets state synchronously.
    if (reduce) return;
    const controls = animate(mv, value, {
      duration: 0.5,
      ease: EASE,
      onUpdate: (v) => setDisplay(Math.round(v)),
    });
    return () => controls.stop();
  }, [value, reduce, mv]);

  return <>{format(reduce ? value : display)}</>;
}

/** ₹-formatted odometer — the common case. */
export function AnimatedPrice({ value }: { value: number }) {
  return <AnimatedNumber value={value} format={formatPrice} />;
}
