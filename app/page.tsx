import { AppHeader } from "@/components/dashboard/AppHeader";
import { DashboardWorkspace } from "@/components/dashboard/DashboardWorkspace";

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(21,93,252,0.09),transparent_34%),linear-gradient(180deg,#fbfcff_0%,#f5f7fb_100%)]">
      <AppHeader />
      <DashboardWorkspace />
      <script src="/human-origin-native-fallback.js?v=20260624-live-length-rule-v14" defer />
    </main>
  );
}
