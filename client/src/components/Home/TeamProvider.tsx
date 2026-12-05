"use client";

import { createContext, useContext, useState } from "react";
import type { Product } from "@/types/product";

export type Team = { slug: string; name: string; count: number };

type TeamState = {
  teams: Team[];
  products: Product[];
  active: string | null; // null = all teams
  tick: number; // bumps on every pick, so picking the same team scrolls again
  pick: (slug: string | null) => void;
};

const TeamContext = createContext<TeamState | null>(null);

export function useTeams(): TeamState {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error("useTeams must be used inside <TeamProvider>");
  return ctx;
}

export default function TeamProvider({
  teams,
  products,
  children,
}: {
  teams: Team[];
  products: Product[];
  children: React.ReactNode;
}) {
  const [sel, setSel] = useState<{ active: string | null; tick: number }>({
    active: null,
    tick: 0,
  });

  const pick = (slug: string | null) =>
    setSel((s) => ({ active: slug, tick: s.tick + 1 }));

  return (
    <TeamContext.Provider
      value={{ teams, products, active: sel.active, tick: sel.tick, pick }}
    >
      {children}
    </TeamContext.Provider>
  );
}