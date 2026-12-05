"use client";

import { useState } from "react";
import Image from "next/image";
import { useTeams, type Team } from "./TeamProvider";

// Logos live in /public/teams/<slug>.webp — missing ones fall back to initials
const logoSrc = (slug: string) => `/teams/${slug}.webp`;

const initials = (name: string) =>
  name
    .split(" ")
    .map((w) => w.charAt(0))
    .join("")
    .slice(0, 3)
    .toUpperCase();

function TeamLogo({ team }: { team: Team }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-secondary text-xs font-bold text-muted-foreground md:h-16 md:w-16 md:text-sm">
        {initials(team.name)}
      </span>
    );
  }

  return (
    <Image
      src={logoSrc(team.slug)}
      alt=""
      width={64}
      height={64}
      sizes="64px"
      onError={() => setFailed(true)}
      className="h-12 w-12 object-contain md:h-16 md:w-16"
    />
  );
}

export default function TeamPicker() {
  const { teams, active, pick } = useTeams();

  if (teams.length === 0) return null;

  const base =
    "flex w-20 shrink-0 flex-col items-center gap-2 rounded-2xl border p-2 text-center transition-colors md:w-28 md:p-3";
  const on = "border-primary bg-primary/5";
  const off = "border-transparent hover:border-border hover:bg-secondary/50";

  return (
    <section className="container py-2 md:py-6" aria-labelledby="shop-by-team">
      <div className="mb-5 flex items-end justify-between gap-4">
        <h2
          id="shop-by-team"
          className="flex items-center gap-3 font-display text-2xl font-bold md:text-3xl"
        >
          <span className="h-7 w-1.5 rounded-full bg-primary" aria-hidden />
          Shop by team
        </h2>
        <p className="hidden text-sm text-muted-foreground sm:block">
          Tap a team to see its jerseys
        </p>
      </div>

      <div
        role="tablist"
        aria-label="Teams"
        className="flex gap-2 overflow-x-auto pb-2 md:flex-wrap md:overflow-visible"
      >
        <button
          type="button"
          role="tab"
          aria-selected={active === null}
          onClick={() => pick(null)}
          className={`${base} ${active === null ? on : off}`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-primary text-xs font-extrabold italic text-primary-foreground md:h-16 md:w-16 md:text-sm">
            ALL
          </span>
          <span className="text-xs font-semibold md:text-sm">All teams</span>
        </button>

        {teams.map((t) => (
          <button
            key={t.slug}
            type="button"
            role="tab"
            aria-selected={active === t.slug}
            onClick={() => pick(t.slug)}
            className={`${base} ${active === t.slug ? on : off}`}
          >
            <TeamLogo team={t} />
            <span className="text-xs font-medium leading-tight md:text-sm">
              {t.name}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}