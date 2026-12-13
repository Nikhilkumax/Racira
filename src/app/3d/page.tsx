import type { Metadata } from "next";
import ThreeDIndexClient from "./ThreeDIndexClient";

export const metadata: Metadata = {
  alternates: {
    canonical: "/3d",
  },
};

export default function ThreeDIndexPage() {
  return <ThreeDIndexClient />;
}
