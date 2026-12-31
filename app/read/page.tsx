import type { Metadata } from "next";
import { ReadScreen } from "@/components/ReadScreen";
import { samplePhoto } from "@/lib/server/samples";

export const metadata: Metadata = { title: "Read and Ask | Vision Mate AI" };

export default function ReadPage() {
  return <ReadScreen sample={samplePhoto("read")} />;
}
