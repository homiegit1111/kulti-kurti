import Link from "next/link";
import {
  Boxes,
  MessageCircle,
  PackageCheck,
  Truck,
} from "lucide-react";
import { B2B_CONFIG, SIZE_RATIO_LABEL } from "@/lib/b2b/config";

const tradeSignals = [
  {
    Icon: Boxes,
    label: "Opening order",
    value: `${B2B_CONFIG.minimumOrderSets} mixed sets`,
  },
  {
    Icon: PackageCheck,
    label: "Pack format",
    value: `${SIZE_RATIO_LABEL} · ${B2B_CONFIG.setSize} pieces`,
  },
  {
    Icon: Truck,
    label: "Dispatch desk",
    value: "Pan-India support",
  },
] as const;

export function TradeValueStrip({
  catalogRequestUrl,
}: {
  catalogRequestUrl: string;
}) {
  return (
    <section
      aria-label="Wholesale buying terms"
      className="border-y border-line/15 bg-surface-2 px-4 text-content sm:px-6 lg:px-10"
    >
      <div className="mx-auto grid max-w-[1600px] grid-cols-2 gap-px bg-line/15 md:grid-cols-4">
        {tradeSignals.map(({ Icon, label, value }) => (
          <div
            key={label}
            className="flex min-h-24 items-center gap-3 bg-surface-2 px-3 py-5 md:min-h-28 md:px-5 lg:gap-4 lg:px-7"
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center border border-line/20 bg-surface text-accent-red lg:h-10 lg:w-10">
              <Icon className="h-4 w-4" strokeWidth={1.7} aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-content/65">
                {label}
              </span>
              <span className="mt-1 block text-sm font-bold tracking-[-0.015em] lg:text-base">
                {value}
              </span>
            </span>
          </div>
        ))}

        <Link
          href={catalogRequestUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="group flex min-h-24 items-center justify-between gap-4 bg-surface-inverse px-4 py-5 text-content-inverse transition-colors hover:bg-accent-red md:min-h-28 md:px-6"
        >
          <span>
            <span className="block text-[10px] font-bold uppercase tracking-[0.18em] text-content-inverse/55 group-hover:text-white/65">
              Buyer assistance
            </span>
            <span className="mt-1 block text-sm font-bold tracking-[-0.015em] lg:text-base">
              Check stock on WhatsApp
            </span>
          </span>
          <MessageCircle
            className="h-5 w-5 shrink-0 text-accent-lime transition-transform duration-300 group-hover:scale-110"
            strokeWidth={1.8}
            aria-hidden="true"
          />
        </Link>
      </div>
    </section>
  );
}
