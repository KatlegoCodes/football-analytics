"use client";

import Link from "next/link";
import { useState } from "react";

type DashboardMatch = {
  id: number;
  playedAt: Date;
  homeScore: number | null;
  awayScore: number | null;
  homeTeam: {
    name: string;
    shortName: string | null;
  };
  awayTeam: {
    name: string;
    shortName: string | null;
  };
};

type DashboardMatchListProps = {
  title: string;
  matches: DashboardMatch[];
  showScore?: boolean;
};

const formatMatchDate = (date: Date) =>
  new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  }).format(date);

const DashboardMatchList = ({ title, matches, showScore }: DashboardMatchListProps) => {
  const [showAll, setShowAll] = useState(false);

  const visibleMatches = showAll ? matches : matches.slice(0, 5);

  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-lg font-semibold text-[#202631]">{title}</h2>
        <span className="text-xs text-[#99958E]">{matches.length} matches</span>
      </div>

      <div>
        {matches.length === 0 ? (
          <p className="p-6 text-sm text-[#77746F]">No matches available.</p>
        ) : (
          visibleMatches.map((match) => (
            <Link
              key={match.id}
              href={`/matches/${match.id}`}
              className="flex items-center justify-between gap-4 border-b border-[#F0EEEA] p-4 last:border-0 transition-colors hover:bg-[#FAF9F7]"
            >
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-[#202631]">
                  {match.homeTeam.shortName ?? match.homeTeam.name}
                </p>
                <p className="mt-1 truncate text-sm text-[#77746F]">
                  {match.awayTeam.shortName ?? match.awayTeam.name}
                </p>
              </div>

              <div className="shrink-0 text-right">
                {showScore && match.homeScore !== null && match.awayScore !== null ? (
                  <p className="text-sm font-semibold tabular-nums text-[#202631]">
                    {match.homeScore} – {match.awayScore}
                  </p>
                ) : (
                  <p className="text-xs font-medium text-[#77746F]">
                    {formatMatchDate(match.playedAt)}
                  </p>
                )}

                <p className="mt-1 text-[11px] text-[#A09B93]">
                  {showScore ? "Final score" : "Kick-off"}
                </p>
              </div>
            </Link>
          ))
        )}
      </div>

      {matches.length > 5 && (
        <button
          type="button"
          className="mt-4 w-full rounded-lg border border-[#E8E5DF] bg-white px-4 py-3 text-sm font-semibold text-[#A52A3A] transition-colors hover:bg-[#FAF9F7]"
          onClick={() => setShowAll((current) => !current)}
        >
          {showAll ? "Show fewer" : "View all"}
        </button>
      )}
    </section>
  );
};

export default DashboardMatchList;
