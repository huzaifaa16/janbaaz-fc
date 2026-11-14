import { getSeasons } from "@/lib/actions";
import { SeasonsClient } from "@/components/seasons/SeasonsClient";

export const dynamic = "force-dynamic";

export default async function SeasonsPage() {
  const seasons = await getSeasons();

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <SeasonsClient initialSeasons={seasons} />
    </div>
  );
}
