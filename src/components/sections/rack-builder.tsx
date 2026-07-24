"use client";

/**
 * PRE-BUILT RACKS — the fastest possible route from landing to an MOQ-ready
 * cart. The wholesale minimum is 4 sets; each rack is a curated four-style
 * mix (composed server-side from the live catalog) that lands exactly 4 sets
 * in the cart with one tap. Where a calculator asks a buyer to think, a rack
 * lets them ACT — decision paralysis is the real enemy of a first order.
 *
 * Purely presentational + existing cart ops: adding a rack loops the same
 * addItem() the PDP uses. No commerce logic, no new dependencies.
 */

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Check, Plus } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { useCart } from "@/lib/cart-context";
import { B2B_CONFIG } from "@/lib/b2b/config";
import { getPerPiecePrice } from "@/lib/b2b/pricing";
import { getStyleCode } from "@/lib/b2b/style-code";
import { formatPrice, type MockProduct } from "@/lib/commerce/catalog";
import { VIEWPORT_EARLY, fadeUp, staggerContainer } from "@/lib/motion";

export type RackPlan = {
  /** e.g. "The Entry Rack" */
  name: string;
  /** one factual line about the mix */
  note: string;
  /** exactly four styles */
  items: MockProduct[];
};

export function RackBuilder({ racks }: { racks: RackPlan[] }) {
  const reduce = useReducedMotion();
  const { addItem } = useCart();
  const [addedRacks, setAddedRacks] = useState<Set<string>>(new Set());

  if (racks.length === 0) return null;

  const setSize = B2B_CONFIG.setSize;

  const addRack = (rack: RackPlan) => {
    for (const product of rack.items) {
      addItem(product, "Set", product.colors[0] ?? "assorted", 1);
    }
    setAddedRacks((prev) => {
      const next = new Set(prev);
      next.add(rack.name);
      return next;
    });
  };

  return (
    <section
      aria-labelledby="rack-builder-title"
      className="bg-surface-2 px-4 py-20 text-content sm:px-6 lg:px-10 lg:py-28"
    >
      <div className="mx-auto max-w-[1600px]">
        <motion.div
          initial={reduce ? false : "hidden"}
          whileInView="visible"
          viewport={VIEWPORT_EARLY}
          variants={staggerContainer(0.08, 0.1)}
        >
          {/* section head */}
          <motion.div
            variants={fadeUp}
            className="grid gap-6 border-b-2 border-line pb-6 lg:grid-cols-[1fr_auto] lg:items-end"
          >
            <div>
              <p className="text-[9px] font-bold uppercase tracking-[0.28em] text-accent-red">
                Pre-built racks / 04
              </p>
              <h2
                id="rack-builder-title"
                className="mt-4 font-sans text-[clamp(2.6rem,6.5vw,6rem)] font-black uppercase leading-[0.85] tracking-[-0.05em]"
              >
                Start with a full rack.
              </h2>
            </div>
            <p className="max-w-xs text-sm leading-6 text-content/60 lg:pb-2 lg:text-right">
              Four styles, one tap — every rack lands {B2B_CONFIG.minimumOrderSets}{" "}
              sets, the wholesale minimum, straight in your cart.
            </p>
          </motion.div>

          <p className="mt-5 text-[10px] font-bold uppercase tracking-[0.18em] text-content/45 md:hidden">
            Swipe to compare racks →
          </p>

          {/* rack plates */}
          <div
            role="region"
            aria-label="Pre-built wholesale racks"
            tabIndex={0}
            className="hide-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent-red sm:-mx-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 md:pb-0 lg:mt-14 lg:grid-cols-3 lg:gap-8"
          >
            {racks.map((rack, rackIndex) => {
              const orderValue = rack.items.reduce(
                (sum, p) => sum + (p.salePrice ?? p.price),
                0,
              );
              const totalPieces = rack.items.length * setSize;
              const isAdded = addedRacks.has(rack.name);

              return (
                <motion.article
                  key={rack.name}
                  variants={fadeUp}
                  className="flex w-[88vw] max-w-[420px] shrink-0 snap-start flex-col border border-line/25 bg-surface md:w-auto md:max-w-none"
                >
                  {/* 2×2 style mosaic */}
                  <div className="relative">
                    <div className="grid grid-cols-2 gap-px bg-line/15">
                      {rack.items.map((p) => (
                        <Link
                          key={p.id}
                          href={`/shop/${p.handle}`}
                          className="group relative aspect-square overflow-hidden bg-surface-hover focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent-lime"
                          aria-label={`${p.title} — view style`}
                        >
                          <Image
                            src={p.image}
                            alt={p.title}
                            fill
                            sizes="(max-width: 768px) 45vw, 220px"
                            className="object-contain p-2 transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.015]"
                          />
                        </Link>
                      ))}
                    </div>
                    <span className="absolute left-3 top-3 bg-accent-lime px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.14em] text-on-accent">
                      {String(rackIndex + 1).padStart(2, "0")} / rack
                    </span>
                  </div>

                  {/* rack body */}
                  <div className="flex flex-1 flex-col p-5 sm:p-6">
                    <h3 className="font-sans text-xl font-black uppercase leading-none tracking-[-0.03em]">
                      {rack.name}
                    </h3>
                    <p className="mt-1.5 text-xs leading-5 text-content/55">
                      {rack.note}
                    </p>

                    {/* contents ledger */}
                    <ul className="mt-5 divide-y divide-line/15 border-y border-line/20">
                      {rack.items.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-baseline gap-3 py-2 text-[10px] font-bold uppercase tracking-[0.08em]"
                        >
                          <span className="shrink-0 text-accent-red/80">
                            {getStyleCode(p)}
                          </span>
                          <span className="min-w-0 flex-1 truncate text-content/70">
                            {p.title}
                          </span>
                          <span className="shrink-0 tabular-nums text-content">
                            {formatPrice(p.salePrice ?? p.price)}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {/* totals */}
                    <div className="mt-4 flex items-end justify-between gap-4">
                      <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-content/45">
                        {rack.items.length} sets · {totalPieces} pcs
                        <span className="mt-0.5 flex items-center gap-1.5 text-content/70">
                          <span
                            className="h-1.5 w-1.5 shrink-0 bg-accent-lime"
                            aria-hidden="true"
                          />
                          Clears MOQ
                        </span>
                      </p>
                      <p className="text-2xl font-black tabular-nums tracking-[-0.03em]">
                        {formatPrice(orderValue)}
                        <span className="ml-1 text-[9px] font-bold uppercase tracking-[0.14em] text-content/40">
                          + GST at invoice
                        </span>
                      </p>
                    </div>

                    {/* action */}
                    <div className="mt-5">
                      {isAdded ? (
                        <div className="flex items-stretch gap-2">
                          <span className="flex flex-1 items-center justify-center gap-2 border border-accent-lime/60 bg-accent-lime/10 px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.18em] text-content">
                            <Check className="h-3.5 w-3.5" strokeWidth={2.5} />
                            Rack in cart
                          </span>
                          <Link
                            href="/cart"
                            className="flex items-center gap-2 border border-line/25 px-4 text-[10px] font-bold uppercase tracking-[0.18em] text-content transition-colors hover:border-line hover:bg-surface-inverse hover:text-content-inverse focus-visible:outline-none focus-visible:border-accent-lime"
                          >
                            Review <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => addRack(rack)}
                          aria-label={`Add rack — ${rack.name}, ${rack.items.length} styles, ${rack.items.length} sets`}
                          className="flex w-full items-center justify-center gap-2 bg-accent-lime px-4 py-3.5 text-[10px] font-bold uppercase tracking-[0.18em] text-on-accent transition-colors duration-300 hover:bg-surface-inverse hover:text-content-inverse focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-lime/70"
                        >
                          <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                          Add rack — 1 set each
                        </button>
                      )}
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>

          {/* quiet trailing note */}
          <motion.p
            variants={fadeUp}
            className="mt-8 text-[9px] font-bold uppercase tracking-[0.22em] text-content/40"
          >
            Adjust set counts or swap styles any time in the cart · avg{" "}
            {formatPrice(
              Math.round(
                racks
                  .flatMap((r) => r.items)
                  .reduce(
                    (sum, p) =>
                      sum + getPerPiecePrice(p.salePrice ?? p.price),
                    0,
                  ) / Math.max(1, racks.flatMap((r) => r.items).length),
              ),
            )}
            /pc across the racks
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
