"use client";

import { useEffect, useRef } from "react";
import JerseyCard from "../Common/JerseyCard";
import { useTeams } from "./TeamProvider";

// Jerseys of the picked team. Put this where it should appear on the page
// (e.g. under "Popular Jerseys"); picking a team scrolls here.
export default function TeamResults() {
  const { teams, products, active, tick } = useTeams();
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!active) return;
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [active, tick]);

  const team = teams.find((t) => t.slug === active);
  if (!team) return null;

  const shown = products.filter((p) => p.subcategory === team.slug);

  return (
    <section
      ref={ref}
      className="container scroll-mt-24 py-2 md:py-6"
      aria-label={`${team.name} jerseys`}
    >
      <h2 className="mb-5 flex items-center gap-3 font-display text-2xl font-bold md:text-3xl">
        <span className="h-7 w-1.5 rounded-full bg-primary" aria-hidden />
        {team.name}{" "}
        <span className="text-sm font-medium text-muted-foreground">
          ({shown.length} {shown.length === 1 ? "jersey" : "jerseys"})
        </span>
      </h2>

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-5">
        {shown.map((p) => (
          <JerseyCard key={p._id} product={p} />
        ))}
      </div>
    </section>
  );
}