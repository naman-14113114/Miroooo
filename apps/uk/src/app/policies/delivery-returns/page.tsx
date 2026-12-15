import type { Metadata } from "next";
import { PolicyPage } from "@/components/policies/PolicyPage";

export const metadata: Metadata = {
  title: "Delivery & Returns Overview | Miroooo US",
  description:
    "Comprehensive overview of Miroooo US shipping timelines ($2.99 below $59, free from $59, 1-3 business days processing, 3-10 business days transit), order tracking, and returns eligibility.",
  alternates: { canonical: "https://www.miroooo.us/policies/delivery-returns" },
};

export default function Page() {
  return <PolicyPage slug="delivery-returns" />;
}
