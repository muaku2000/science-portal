import type { Metadata } from "next";
import ReactDOM from "react-dom";
import { PortalLoginExperience } from "@/components/PortalLoginExperience";

export const metadata: Metadata = {
  title: "Portal Sign In — Vance Research Lab",
  description:
    "Sign in to the Vance Research Lab Science Portal to manage analytical service orders and publish open-access scientific reports.",
};

export default function AdminLoginPage() {
  ReactDOM.preload("/videos/welcome-poster.webp", {
    as: "image",
    fetchPriority: "high",
  });

  return <PortalLoginExperience />;
}
