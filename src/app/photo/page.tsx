import type { Metadata } from "next";
import PhotoIndexClient from "./PhotoIndexClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "/photo",
  },
};

export default function PhotoIndexPage() {
  return <PhotoIndexClient />;
}
