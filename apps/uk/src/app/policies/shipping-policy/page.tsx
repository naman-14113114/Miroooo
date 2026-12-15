import type { Metadata } from "next";
import { PolicyPage } from "@/components/policies/PolicyPage";

export const metadata: Metadata = {
  title: "US Shipping & Delivery Policy | Miroooo",
  description:
    "Read our US shipping policy: $2.99 delivery below $59, free from $59, 1-3 business days processing, 3-10 business days transit timeframe.",
  alternates: { canonical: "https://www.miroooo.us/policies/shipping-policy" },
};

export default function Page() {
  return <PolicyPage slug="shipping-policy" />;
}
