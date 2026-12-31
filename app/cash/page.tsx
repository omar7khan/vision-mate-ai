import type { Metadata } from "next";
import { CashScreen } from "@/components/CashScreen";
import { samplePhoto } from "@/lib/server/samples";

export const metadata: Metadata = { title: "Cash Checker | Vision Mate AI" };

export default function CashPage() {
  return <CashScreen sample={samplePhoto("cash")} />;
}
