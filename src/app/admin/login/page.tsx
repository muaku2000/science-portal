import type { Metadata } from "next";
import { PortalLoginExperience } from "@/components/PortalLoginExperience";

export const metadata: Metadata = {
  title: "Portal Sign In — Vance Research Lab",
  description:
    "Sign in to the Vance Research Lab Science Portal to manage analytical service orders and publish open-access scientific reports.",
};

export default function AdminLoginPage() {
  return <PortalLoginExperience />;
}
