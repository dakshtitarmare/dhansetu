import { createBrowserRouter } from "react-router";
import { Dashboard } from "@/app/components/Dashboard";
import { ParivarSync } from "@/app/components/ParivarSync";
import { VittRakshak } from "@/app/components/VittRakshak";
import { SubscriptionHunter } from "@/app/components/SubscriptionHunter";
import { VoiceInput } from "@/app/components/VoiceInput";
import { Root } from "@/app/components/Root";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Root,
    children: [
      { index: true, Component: Dashboard },
      { path: "family", Component: ParivarSync },
      { path: "fraud-alert", Component: VittRakshak },
      { path: "subscriptions", Component: SubscriptionHunter },
      { path: "voice", Component: VoiceInput },
    ],
  },
]);
