import type { Metadata } from "next";
import { PolicyPage } from "@/components/policies/PolicyPage";

export const metadata: Metadata = {
  title: "Privacy Policy | Miroooo US",
  description:
    "Read the Miroooo US Privacy Policy. Learn how personal information is collected, used, and protected.",
  alternates: { canonical: "https://www.miroooo.us/policies/privacy-policy" },
};

export default function Page() {
  return <PolicyPage slug="privacy-policy" />;
}
