import Topbar from "@/components/dashboard/Topbar";
import AIContentClient from "./AIContentClient";

export default function AIContentPage() {
  return (
    <div className="flex flex-col h-full">
      <Topbar title="AI Content" subtitle="Buat konten marketing berkualitas tinggi dengan bantuan AI" />
      <AIContentClient />
    </div>
  );
}
