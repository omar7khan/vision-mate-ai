import type { Metadata } from "next";
import { FindScreen } from "@/components/FindScreen";
import { samplePhoto } from "@/lib/server/samples";

export const metadata: Metadata = { title: "Find My Item | Vision Mate AI" };

export default function FindPage() {
  return <FindScreen sample={samplePhoto("find")} />;
}
