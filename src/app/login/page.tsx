import type { Metadata } from "next";
import ReactDOM from "react-dom";
import { PortalLoginExperience } from "@/components/PortalLoginExperience";

export const metadata: Metadata = {
  title: "Sign In — Science Portal | Vance Research Lab",
  description:
    "Interactive welcome and sign-in portal for Vance Research Lab scientific reports and analytical orders.",
};

export default function LoginPage() {
  ReactDOM.preload("/videos/welcome-poster.webp", {
    as: "image",
    fetchPriority: "high",
  });

  return <PortalLoginExperience />;
}
