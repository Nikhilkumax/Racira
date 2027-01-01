import type { Metadata } from "next";
import WritingIndexClient from "./WritingIndexClient";
import { WritingGuide } from "@/domains/writing/components/writing-guide";
import { WritingAdvertisement } from "@/domains/writing/components/writing-advertisement";

export const metadata: Metadata = {
  alternates: {
    canonical: "/writing",
  },
};

export default function WritingIndexPage() {
  return <WritingIndexClient><WritingGuide page="writing" /><WritingAdvertisement /></WritingIndexClient>;
}
