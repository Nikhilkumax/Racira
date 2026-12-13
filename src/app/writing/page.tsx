import type { Metadata } from "next";
import WritingIndexClient from "./WritingIndexClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "/writing",
  },
};

export default function WritingIndexPage() {
  return <WritingIndexClient />;
}
