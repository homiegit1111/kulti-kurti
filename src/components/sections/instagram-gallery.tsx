"use client";

/**
 * THE CONTACT SHEET — Instagram as a photographer's proof sheet.
 *
 * The signature move: satellites sit as moody monochrome proofs while ONE
 * frame — the studio's pick — stays developed in full colour with a
 * hand-drawn lime grease-pencil ring. On pointer devices the cursor becomes
 * the developer light: proofs develop to colour as it sweeps near them and
 * settle back to monochrome as it leaves (per-tile springs, GPU filters).
 * Statically the composition still reads deliberate — one colour frame
 * circled among b/w proofs. Mobile ships fully developed (a snap rail).
 *
 * Data paths preserved exactly: curated fallback posts, silent live-feed
 * fetch, expired-media onError plates, reduced-motion (fully developed,
 * no tracking).
 */

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";

/** Map a develop value through a fn — thin alias so the template reads clean. */
function useSpringMap(mv: MotionValue<number>, fn: (v: number) => number) {
  return useTransform(mv, fn);
}
import {
  CURATED_REAL_POSTS,
  INSTAGRAM_HANDLE,
  INSTAGRAM_PROFILE,
  type InstagramFeedItem,
} from "@/lib/instagram/posts";
import { VIEWPORT_EARLY, fadeUp, staggerContainer } from "@/lib/motion";

/* ─── helpers (unchanged data logic) ─────────────────────────────────────── */

function uniquePosts(posts: InstagramFeedItem[]): InstagramFeedItem[] {
  const seen = new Set<string>();
  return posts.filter((p) => {
    if (seen.has(p.permalink)) return false;
    seen.add(p.permalink);
    return true;
  });
}

function isReel(post: InstagramFeedItem): boolean {
  return (
    /video|reel/i.test(post.mediaType ?? "") || /\/reel\//i.test(post.permalink)
  );
}

function InstagramMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      className={className}
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5.5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5h.01" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

/* ─── a collage plate ────────────────────────────────────────────────────── */

function WallPlate({
  post,
  index,
  reduceMotion,
  feature = false,
  className = "",
  develop,
}: {
  post: InstagramFeedItem;
  index: number;
  reduceMotion: boolean;
  feature?: boolean;
  className?: string;
  /** 0 = monochrome proof, 1 = fully developed. Absent = always developed. */
  develop?: MotionValue<number>;
}) {
  // Instagram media URLs are signed and expire; degrade to a branded plate.
  const [imgFailed, setImgFailed] = useState(false);
  const reel = isReel(post);
  const alt = post.caption
    ? `${post.caption} — @${INSTAGRAM_HANDLE}`
    : `Post from @${INSTAGRAM_HANDLE}`;

  // Developer-light chemistry: grayscale + exposure ride one spring.
  const fallback = useMotionValue(1);
  const d = develop ?? fallback;
  const filter = useMotionTemplate`grayscale(${useSpringMap(d, (v) => (1 - v) * 0.92)}) brightness(${useSpringMap(d, (v) => 0.78 + v * 0.22)}) contrast(${useSpringMap(d, (v) => 1.06 - v * 0.06)})`;

  return (
    <motion.a
      variants={fadeUp}
      initial={reduceMotion ? false : "hidden"}
      whileInView="visible"
      viewport={VIEWPORT_EARLY}
      href={post.permalink}
      target="_blank"
      rel="noopener noreferrer"
      data-ig-tile
      aria-label={`${post.caption ?? "Instagram post"}, opens on Instagram`}
      className={[
        "group relative block overflow-hidden bg-[#1c1d18] ring-1 ring-[#292a24]",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-lime",
        className,
      ].join(" ")}
    >
      {imgFailed ? (
        /* branded fallback — same footprint, never an empty well */
        <div className="absolute inset-0 flex flex-col items-start justify-between p-4">
          <InstagramMark className="h-5 w-5 text-content-inverse/25" />
          <div>
            {post.caption && (
              <p className="line-clamp-3 text-[9px] font-bold uppercase leading-snug tracking-[0.18em] text-content-inverse/55">
                {post.caption}
              </p>
            )}
            <span className="mt-2 inline-flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.22em] text-accent-lime/80">
              View on Instagram
              <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      ) : (
        <>
          <motion.div
            className="absolute inset-0 will-change-[filter]"
            style={{ filter }}
          >
            <Image
              src={post.mediaUrl}
              alt={alt}
              fill
              unoptimized
              priority={index < 2}
              sizes={feature ? "(max-width: 1024px) 72vw, 34rem" : "(max-width: 1024px) 60vw, 20rem"}
              className={[
                "object-cover",
                reduceMotion
                  ? ""
                  : "transition-transform duration-[900ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.045]",
              ].join(" ")}
              onError={() => setImgFailed(true)}
            />
          </motion.div>
          {/* permanent bottom scrim so chrome stays legible */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#0e0f0c]/75 via-[#0e0f0c]/20 to-transparent"
          />
        </>
      )}

      {/* index chip */}
      <span className="absolute left-3 top-3 bg-[#0e0f0c]/70 px-1.5 py-0.5 font-mono text-[8px] font-bold tabular-nums tracking-[0.12em] text-content-inverse/70 backdrop-blur-[2px]">
        {String(index + 1).padStart(2, "0")}
      </span>

      {/* reel chip */}
      {reel && (
        <span
          aria-label="Reel"
          className="absolute right-3 top-3 flex items-center gap-1.5 bg-[#0e0f0c]/70 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.2em] text-content-inverse backdrop-blur-[2px]"
        >
          <Play className="h-2 w-2 fill-content-inverse" aria-hidden="true" />
          Film
        </span>
      )}

      {/* caption + lime rule — always visible on feature, hover elsewhere */}
      {!imgFailed && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col justify-end"
        >
          <div
            className={[
              feature ? "p-5" : "p-3.5",
              feature || reduceMotion
                ? ""
                : "translate-y-2 opacity-0 transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-y-0 group-hover:opacity-100",
            ].join(" ")}
          >
            {post.caption && (
              <p
                className={[
                  "font-bold uppercase leading-snug tracking-[0.16em] text-content-inverse",
                  feature ? "line-clamp-2 text-[11px]" : "line-clamp-1 text-[9px]",
                ].join(" ")}
              >
                {post.caption}
              </p>
            )}
            <span
              className={[
                "mt-1.5 inline-flex items-center gap-1 font-bold uppercase tracking-[0.22em] text-accent-lime",
                feature ? "text-[9px]" : "text-[8px]",
              ].join(" ")}
            >
              View post
              <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
            </span>
          </div>
          <span
            className={[
              "block h-[2px] bg-accent-lime",
              reduceMotion
                ? "opacity-0 group-hover:opacity-100"
                : "origin-left scale-x-0 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100",
            ].join(" ")}
          />
        </div>
      )}
    </motion.a>
  );
}

/* ─── see-all plate ──────────────────────────────────────────────────────── */

function SeeAllPlate({ className = "" }: { className?: string }) {
  return (
    <motion.a
      variants={fadeUp}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT_EARLY}
      href={INSTAGRAM_PROFILE}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`See all posts from @${INSTAGRAM_HANDLE} on Instagram`}
      className={[
        "group relative flex flex-col items-start justify-between border border-[#292a24] bg-[#16170f] p-5",
        "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-lime",
        className,
      ].join(" ")}
    >
      <InstagramMark className="h-6 w-6 text-content-inverse/30 transition-colors duration-300 group-hover:text-accent-lime" />
      <div>
        <p className="font-sans text-2xl font-black uppercase leading-[0.9] tracking-[-0.03em] text-content-inverse/75 transition-colors duration-300 group-hover:text-accent-lime">
          See the
          <br />
          full wall
        </p>
        <span className="mt-2.5 inline-flex items-center gap-1 text-[8px] font-bold uppercase tracking-[0.22em] text-content-inverse/40 transition-colors duration-300 group-hover:text-accent-lime/70">
          @{INSTAGRAM_HANDLE}
          <ArrowUpRight
            className="h-2.5 w-2.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
      <span
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-accent-lime transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-x-100"
      />
    </motion.a>
  );
}

/* ─── main export ────────────────────────────────────────────────────────── */

const DEVELOP_SPRING = { stiffness: 170, damping: 26, mass: 0.4 };
/** Radius of the developer light, px. */
const LIGHT_RADIUS = 330;

export function InstagramGallery() {
  const reduceMotion = useReducedMotion() ?? false;

  const [posts, setPosts] = useState<InstagramFeedItem[]>(() =>
    uniquePosts(CURATED_REAL_POSTS).slice(0, 8),
  );

  // One develop spring per satellite proof (the pick is always in colour).
  const dev1 = useSpring(0, DEVELOP_SPRING);
  const dev2 = useSpring(0, DEVELOP_SPRING);
  const dev3 = useSpring(0, DEVELOP_SPRING);
  const dev4 = useSpring(0, DEVELOP_SPRING);
  const dev5 = useSpring(0, DEVELOP_SPRING);
  const devs = [dev1, dev2, dev3, dev4, dev5];
  const tileRefs = useRef<(HTMLDivElement | null)[]>([]);

  // The cursor is the developer light: proximity develops each proof.
  const handleLight = (e: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion) return;
    for (let i = 0; i < devs.length; i++) {
      const el = tileRefs.current[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      devs[i].set(Math.max(0, 1 - dist / LIGHT_RADIUS));
    }
  };
  const dimAll = () => {
    if (reduceMotion) return;
    for (const d of devs) d.set(0);
  };

  // Reduced motion (or touch): everything ships developed.
  useEffect(() => {
    if (reduceMotion) for (const d of devs) d.jump(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [reduceMotion]);

  // fetch live feed; keep curated fallback silently on any error
  useEffect(() => {
    let cancelled = false;
    fetch("/api/instagram/feed")
      .then((res) => (res.ok ? (res.json() as Promise<{ items?: InstagramFeedItem[] }>) : null))
      .then((data) => {
        if (cancelled || !data) return;
        const next = uniquePosts(data.items ?? []).slice(0, 8);
        if (next.length) setPosts(next);
      })
      .catch(() => {
        /* silent — curated fallback stays */
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const container = staggerContainer(0.07, 0.08);
  const wall = posts.slice(0, 6);

  return (
    <section
      aria-labelledby="ig-gallery-title"
      className="overflow-hidden bg-surface-inverse py-16 text-content-inverse md:py-24"
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10">
        <motion.div
          initial={reduceMotion ? false : "hidden"}
          whileInView="visible"
          viewport={VIEWPORT_EARLY}
          variants={container}
        >
          {/* ── masthead: the handle IS the headline ── */}
          <motion.div
            variants={fadeUp}
            className="grid gap-6 border-b-2 border-content-inverse/25 pb-6 lg:grid-cols-[1fr_auto] lg:items-end"
          >
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.28em] text-accent-lime">
                <InstagramMark className="h-3.5 w-3.5" />
                The contact sheet / 05
              </p>
              <h2
                id="ig-gallery-title"
                className="mt-4 break-all font-sans text-[clamp(1.9rem,5.6vw,5.2rem)] font-black uppercase leading-[0.85] tracking-[-0.05em]"
              >
                @{INSTAGRAM_HANDLE}
              </h2>
            </div>
            <div className="flex shrink-0 items-center gap-4 lg:pb-2">
              <span className="hidden text-[9px] font-bold uppercase tracking-[0.2em] text-content-inverse/45 sm:block">
                {posts.length.toString().padStart(2, "0")} posts · live feed
              </span>
              <a
                href={INSTAGRAM_PROFILE}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-9 items-center gap-1.5 bg-accent-lime px-5 text-[9px] font-black uppercase tracking-[0.18em] text-on-accent transition-colors duration-300 hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-lime"
              >
                Follow
                <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </motion.div>

          {/* ── desktop contact sheet: the pick in colour, proofs develop
                 under the cursor's light ── */}
          <motion.p
            variants={fadeUp}
            className="mt-4 hidden text-[9px] font-bold uppercase tracking-[0.24em] text-content-inverse/35 pointer-fine:lg:block"
            aria-hidden="true"
          >
            Sweep your light across the sheet — proofs develop as you pass
          </motion.p>
          <div
            className="mt-6 hidden auto-rows-[250px] grid-cols-12 gap-3 lg:grid"
            onMouseMove={handleLight}
            onMouseLeave={dimAll}
          >
            {wall[0] && (
              <div className="relative col-span-4 row-span-2">
                <WallPlate
                  post={wall[0]}
                  index={0}
                  reduceMotion={reduceMotion}
                  feature
                  className="h-full w-full"
                />
                {/* grease-pencil ring — the studio's pick, drawn on arrival */}
                <svg
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-3 -top-3 h-28 w-40 -rotate-6 text-accent-lime"
                >
                  <motion.ellipse
                    cx="50"
                    cy="50"
                    rx="44"
                    ry="34"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={3.5}
                    strokeLinecap="round"
                    vectorEffect="non-scaling-stroke"
                    initial={reduceMotion ? { pathLength: 1 } : { pathLength: 0 }}
                    whileInView={{ pathLength: 1 }}
                    viewport={{ once: true, margin: "-15%" }}
                    transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.35 }}
                  />
                  <ellipse
                    cx="51.5"
                    cy="48"
                    rx="45"
                    ry="35"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={1.2}
                    opacity={0.35}
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>
                <span className="pointer-events-none absolute -top-2.5 right-24 bg-accent-lime px-1.5 py-0.5 text-[8px] font-bold uppercase tracking-[0.18em] text-on-accent">
                  The pick
                </span>
              </div>
            )}
            {wall[1] && (
              <div ref={(el) => { tileRefs.current[0] = el; }} className="relative col-span-3">
                <WallPlate post={wall[1]} index={1} reduceMotion={reduceMotion} develop={dev1} className="h-full w-full" />
              </div>
            )}
            {wall[2] && (
              <div ref={(el) => { tileRefs.current[1] = el; }} className="relative col-span-3">
                <WallPlate post={wall[2]} index={2} reduceMotion={reduceMotion} develop={dev2} className="h-full w-full" />
              </div>
            )}
            {wall[3] && (
              <div ref={(el) => { tileRefs.current[2] = el; }} className="relative col-span-2">
                <WallPlate post={wall[3]} index={3} reduceMotion={reduceMotion} develop={dev3} className="h-full w-full" />
              </div>
            )}
            {wall[4] && (
              <div ref={(el) => { tileRefs.current[3] = el; }} className="relative col-span-3">
                <WallPlate post={wall[4]} index={4} reduceMotion={reduceMotion} develop={dev4} className="h-full w-full" />
              </div>
            )}
            {wall[5] && (
              <div ref={(el) => { tileRefs.current[4] = el; }} className="relative col-span-2">
                <WallPlate post={wall[5]} index={5} reduceMotion={reduceMotion} develop={dev5} className="h-full w-full" />
              </div>
            )}
            {/* absorb leftover columns when the live feed is short */}
            <SeeAllPlate className={wall[5] ? "col-span-3" : "col-span-5"} />
          </div>

          {/* ── mobile / tablet: snap rail ── */}
          <div
            className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 pr-[calc(1rem+18vw)] sm:-mx-6 sm:px-6 lg:hidden"
            style={{ WebkitOverflowScrolling: "touch" }}
            aria-label={`Latest posts from @${INSTAGRAM_HANDLE} on Instagram`}
          >
            {posts.map((post, i) => (
              <WallPlate
                key={post.id}
                post={post}
                index={i}
                reduceMotion={reduceMotion}
                className="aspect-[4/5] w-[62vw] max-w-[300px] shrink-0 snap-start sm:w-52"
              />
            ))}
            <SeeAllPlate className="aspect-[4/5] w-[62vw] max-w-[300px] shrink-0 snap-start sm:w-52" />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
