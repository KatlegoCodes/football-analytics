import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getMatchDetail } from "@/lib/analytics/match-detail";
import MatchPlayerStats from "@/components/analytics/MatchPlayerStats";

type MatchPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const MatchPage = async ({ params }: MatchPageProps) => {
  const { id } = await params;
  const matchId = Number(id);

  if (!Number.isInteger(matchId) || matchId < 0) {
    notFound();
  }

  const match = await getMatchDetail(matchId);

  if (!match) {
    notFound();
  }

  const isFinished =
    match.status === "FINISHED" && match.homeScore !== null && match.awayScore !== null;

  const matchDate = new Intl.DateTimeFormat("en-ZA", {
    dateStyle: "full",
    timeStyle: "short",
    timeZone: "Africa/Johannesburg",
  }).format(match.playedAt);

  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#202631]">
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-xs font-medium text-[#8B8B86]">
          <Link href="/" className="transition-colors hover:text-[#A52A3A]">
            Overview
          </Link>
          <span>/</span>
          <span className="text-[#202631]">Match Centre</span>
        </div>

        {/* Match header */}
        <section className="overflow-hidden rounded-2xl border border-[#E8E5DE] bg-white shadow-sm">
          <div className="border-b border-[#E8E5DE] px-5 py-6 sm:px-10">
            <div className="flex flex-col items-center gap-3 text-center">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A52A3A]">
                {match.season.name}
              </p>

              <div className="flex flex-wrap items-center justify-center gap-2 text-xs text-[#8B8B86]">
                {match.matchday && (
                  <>
                    <span>Matchday {match.matchday}</span>
                    <span>·</span>
                  </>
                )}
                <span>{matchDate}</span>
              </div>

              <StatusBadge status={match.status} />
            </div>
          </div>

          {/* Scoreboard */}
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-10 sm:gap-10 sm:px-10 sm:py-14">
            <Team
              id={match.homeTeam.id}
              name={match.homeTeam.name}
              shortName={match.homeTeam.shortName}
              crestUrl={match.homeTeam.crestUrl}
              alignment="right"
            />

            <div className="min-w-25 text-center sm:min-w-45">
              {isFinished ? (
                <>
                  <div className="flex items-center justify-center gap-3 text-4xl font-bold tracking-tight tabular-nums sm:gap-5 sm:text-6xl">
                    <span>{match.homeScore}</span>
                    <span className="text-[#C8C5BD]">:</span>
                    <span>{match.awayScore}</span>
                  </div>

                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B8B86]">
                    Full time
                  </p>
                </>
              ) : (
                <>
                  <p className="text-3xl font-bold tracking-widest text-[#202631] sm:text-4xl">
                    VS
                  </p>
                  <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#8B8B86]">
                    {match.status.replaceAll("_", " ")}
                  </p>
                </>
              )}
            </div>

            <Team
              id={match.awayTeam.id}
              name={match.awayTeam.name}
              shortName={match.awayTeam.shortName}
              crestUrl={match.awayTeam.crestUrl}
              alignment="left"
            />
          </div>

          {/* Match metadata */}
          <div className="grid grid-cols-1 border-t border-[#E8E5DE] sm:grid-cols-3">
            <MatchInfo label="Competition season" value={match.season.name} />

            <MatchInfo label="Matchday" value={match.matchday ? String(match.matchday) : "—"} />

            <MatchInfo
              label="Result"
              value={isFinished ? formatOutcome(match.outcome) : "Pending"}
            />
          </div>
        </section>

        {/* Player statistics */}
        {match.provider === "statsbomb" && (
          <div className="mt-10">
            <MatchPlayerStats
              playerStats={match.playerStats}
              homeTeamId={match.homeTeam.id}
              awayTeamId={match.awayTeam.id}
              homeTeamName={match.homeTeam.name}
              awayTeamName={match.awayTeam.name}
            />
          </div>
        )}

        {/* Data source */}
        <div className="mt-8 flex items-center justify-between border-t border-[#E8E5DE] pt-5">
          <p className="text-xs text-[#8B8B86]">Match ID: {match.id}</p>

          <p className="text-xs font-medium text-[#8B8B86]">
            Data: {match.provider === "statsbomb" ? "StatsBomb Open Data" : "football-data.org"}
          </p>
        </div>
      </div>
    </main>
  );
};

const Team = ({
  id,
  name,
  shortName,
  crestUrl,
  alignment,
}: {
  id: number;
  name: string;
  shortName: string | null;
  crestUrl: string | null;
  alignment: "left" | "right";
}) => {
  return (
    <Link
      href={`/teams/${id}`}
      className={`group flex min-w-0 flex-col items-center gap-3 ${
        alignment === "right" ? "sm:items-end" : "sm:items-start"
      }`}
    >
      {crestUrl ? (
        <div className="relative h-16 w-16 sm:h-24 sm:w-24">
          <Image
            src={crestUrl}
            alt={`${name} crest`}
            fill
            sizes="(max-width: 640px) 64px, 96px"
            className="object-contain transition-transform duration-300 group-hover:scale-105"
          />
        </div>
      ) : (
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F0EEE8] text-xl font-bold text-[#202631] sm:h-24 sm:w-24 sm:text-2xl">
          {shortName?.slice(0, 1) ?? name.slice(0, 1)}
        </div>
      )}

      <div className="min-w-0 text-center sm:text-left">
        <h2 className="max-w-full text-sm font-bold leading-tight transition-colors group-hover:text-[#A52A3A] sm:text-lg">
          <span className="hidden sm:inline">{name}</span>
          <span className="sm:hidden">{shortName ?? name}</span>
        </h2>
      </div>
    </Link>
  );
};

const StatusBadge = ({ status }: { status: string }) => {
  const isFinished = status === "FINISHED";

  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-[10px] font-bold uppercase tracking-wider ${
        isFinished
          ? "border-[#D9E8DE] bg-[#F0F7F2] text-[#39734B]"
          : "border-[#E8E5DE] bg-[#F7F6F2] text-[#8B8B86]"
      }`}
    >
      {status.replaceAll("_", " ")}
    </span>
  );
};

const MatchInfo = ({ label, value }: { label: string; value: string }) => {
  return (
    <div className="border-b border-[#E8E5DE] px-5 py-5 text-center last:border-b-0 sm:border-b-0 sm:border-r sm:last:border-r-0">
      <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#A09D95]">{label}</p>

      <p className="mt-2 text-sm font-semibold text-[#202631]">{value}</p>
    </div>
  );
};

function formatOutcome(outcome: "HOME_WIN" | "AWAY_WIN" | "DRAW" | null) {
  switch (outcome) {
    case "HOME_WIN":
      return "Home win";
    case "AWAY_WIN":
      return "Away win";
    case "DRAW":
      return "Draw";
    default:
      return "—";
  }
}

export default MatchPage;
