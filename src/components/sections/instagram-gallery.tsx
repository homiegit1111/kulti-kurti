"use client";

/**
 * THE STUDIO WALL — Instagram, rebuilt as an editorial collage.
 *
 * The handle IS the masthead: "@rangatpehnawa" set in giant black caps over
 * an offset collage — one double-height feature plate plus satellites with a
 * staggered baseline, each carrying the catalogue chrome (index chip, film
 * chip for reels, lime rule + caption on hover). Mobile keeps a snap rail.
 *
 * Data paths preserved exactly: curated fallback posts, silent live-feed
 * fetch, expired-media onError plates, reduced-motion gating.
 */

import { useEffect, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Play } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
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
}: {
  post: InstagramFeedItem;
  index: number;
  reduceMotion: boolean;
  feature?: boolean;
  className?: string;
}) {
  // Instagram media URLs are signed and expire; degrade to a branded plate.
  const [imgFailed, setImgFailed] = useState(false);
  const reel = isReel(post);
  const alt = post.caption
    ? `${post.caption} — @${INSTAGRAM_HANDLE}`
    : `Post from @${INSTAGRAM_HANDLE}`;

  return (
    <motion.a
      variants={fadeUp}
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

export function InstagramGallery() {
  const reduceMotion = useReducedMotion() ?? false;

  const [posts, setPosts] = useState<InstagramFeedItem[]>(() =>
    uniquePosts(CURATED_REAL_POSTS).slice(0, 8),
  );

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
                From the studio floor / 05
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

          {/* ── desktop collage: feature plate + offset satellites ── */}
          <div className="mt-10 hidden auto-rows-[250px] grid-cols-12 gap-3 lg:grid">
            {wall[0] && (
              <WallPlate
                post={wall[0]}
                index={0}
                reduceMotion={reduceMotion}
                feature
                className="col-span-4 row-span-2"
              />
            )}
            {wall[1] && (
              <WallPlate post={wall[1]} index={1} reduceMotion={reduceMotion} className="col-span-3" />
            )}
            {wall[2] && (
              <WallPlate post={wall[2]} index={2} reduceMotion={reduceMotion} className="col-span-3" />
            )}
            {wall[3] && (
              <WallPlate post={wall[3]} index={3} reduceMotion={reduceMotion} className="col-span-2" />
            )}
            {wall[4] && (
              <WallPlate post={wall[4]} index={4} reduceMotion={reduceMotion} className="col-span-3" />
            )}
            {wall[5] && (
              <WallPlate post={wall[5]} index={5} reduceMotion={reduceMotion} className="col-span-2" />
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
