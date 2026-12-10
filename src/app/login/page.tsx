import type { Metadata } from "next";
import { PortalLoginExperience } from "@/components/PortalLoginExperience";

export const metadata: Metadata = {
  title: "Sign In — Science Portal | Vance Research Lab",
  description:
    "Sign in to Vance Research Lab scientific reports and analytical orders.",
};

export default function LoginPage() {
  return <PortalLoginExperience />;
}
