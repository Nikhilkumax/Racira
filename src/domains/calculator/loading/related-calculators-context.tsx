"use client";

import { createContext, useContext, type ReactNode } from "react";

// The cards (including their icons) are rendered on the server. Calculator
// components only consume this slot; they never need the calculator registry.
const RelatedCalculatorsContext = createContext<ReactNode | undefined>(undefined);

export function RelatedCalculatorsProvider({
  related,
  children,
}: {
  related: ReactNode;
  children: ReactNode;
}) {
  return (
    <RelatedCalculatorsContext.Provider value={related}>
      {children}
    </RelatedCalculatorsContext.Provider>
  );
}

export function useRelatedCalculators() {
  const related = useContext(RelatedCalculatorsContext);
  if (related === undefined) {
    throw new Error("PopularCalculators requires server-selected related calculators");
  }
  return related;
}
