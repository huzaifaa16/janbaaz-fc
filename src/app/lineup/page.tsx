import { getLineupInitialData } from "@/lib/actions";
import { LineupBuilderClient } from "@/components/lineup/LineupBuilderClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Tactical Lineup Builder — JANBAAZ FC",
  description:
    "Interactive 7-a-side football tactical board, custom formation management, match squad assignments, and broadcast lineup graphics.",
};

export default async function LineupPage() {
  const initialData = await getLineupInitialData();
  return <LineupBuilderClient initialData={initialData} />;
}
