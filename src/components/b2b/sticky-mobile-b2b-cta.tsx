"use client";

import Link from "next/link";
import { MessageCircle, Table2 } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { buildCatalogRequestUrl } from "@/lib/b2b/whatsapp";
import { B2B_CONFIG } from "@/lib/b2b/config";

const hiddenPrefixes = ["/checkout", "/cart", "/bulk-order"];

export function StickyMobileB2BCta() {
  const pathname = usePathname();
  const { itemCount } = useCart();
  const progress = Math.min(
    100,
    (itemCount / B2B_CONFIG.minimumOrderSets) * 100,
  );
  const moqReady = itemCount >= B2B_CONFIG.minimumOrderSets;

  if (hiddenPrefixes.some((prefix) => pathname?.startsWith(prefix))) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line/20 bg-surface p-3 pt-4 shadow-[0_-18px_45px_-32px_rgba(18,19,16,0.55)] lg:hidden">
      <div className="absolute inset-x-0 top-0 h-[3px] bg-line/10" aria-hidden="true">
        <div
          className={`h-full transition-[width] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${moqReady ? "bg-accent-lime" : "bg-accent-red"}`}
          style={{ width: `${progress}%` }}
        />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <Link
          href="/bulk-order"
          aria-label={
            moqReady
              ? `Review MOQ-ready order with ${itemCount} sets`
              : itemCount
                ? `${itemCount} of ${B2B_CONFIG.minimumOrderSets} sets toward minimum order`
                : `Build a ${B2B_CONFIG.minimumOrderSets}-set wholesale order`
          }
          className="flex h-12 items-center justify-center gap-2 bg-surface-inverse text-[10px] font-bold uppercase tracking-[0.2em] text-content-inverse"
        >
          <Table2 aria-hidden="true" className="h-3.5 w-3.5" />
          {moqReady
            ? "Review order"
            : itemCount
              ? `${itemCount}/${B2B_CONFIG.minimumOrderSets} sets`
              : "Build 4-set order"}
        </Link>
        <a
          href={buildCatalogRequestUrl()}
          aria-label="Get the kurti catalog on WhatsApp"
          className="flex h-12 items-center justify-center gap-2 border border-line/20 text-[10px] font-bold uppercase tracking-[0.2em] text-content transition-colors hover:bg-surface-inverse hover:text-content-inverse"
        >
          <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
          WhatsApp
        </a>
      </div>
    </div>
  );
}
