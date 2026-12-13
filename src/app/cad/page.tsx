import type { Metadata } from "next";
import CadIndexClient from "./CadIndexClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "/cad",
  },
};

export default function CadIndexPage() {
  return <CadIndexClient />;
}
