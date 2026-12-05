import Link from "next/link";

import { getDashboardData } from "@/lib/analytics/dashboard";
import { prisma } from "@/lib/db/prisma";
import { getStandings } from "@/lib/analytics/standings";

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

const formatMatchDate = (date: Date) =>
  new Intl.DateTimeFormat("en-ZA", {
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Africa/Johannesburg",
  }).format(date);

const SummaryCard = ({
  label,
  value,
  description,
}: {
  label: string;
  value: number;
  description: string;
}) => (
  <div className="rounded-xl border border-[#E8E5DF] bg-white p-5">
    <p className="text-sm font-medium text-[#77746F]">{label}</p>
    <p className="mt-3 text-3xl font-semibold tracking-tight text-[#202631]">
      {value.toLocaleString("en-ZA")}
    </p>
    <p className="mt-2 text-xs text-[#99958E]">{description}</p>
  </div>
);

const MatchList = ({
  title,
  matches,
  showScore = false,
}: {
  title: string;
  matches: DashboardMatch[];
  showScore?: boolean;
}) => (
  <section className="min-w-0">
    <div className="mb-4 flex items-center justify-between">
      <h2 className="text-lg font-semibold text-[#202631]">{title}</h2>
      <span className="text-xs text-[#99958E]">{matches.length} matches</span>
    </div>

    <div className="overflow-hidden rounded-xl border border-[#E8E5DF] bg-white">
      {matches.length === 0 ? (
        <p className="p-6 text-sm text-[#77746F]">No matches available.</p>
      ) : (
        matches.map((match) => (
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
  </section>
);

const Dashboard = async () => {
  const currentSeason = await prisma.season.findFirst({
    where: {
      provider: "football-data",
    },
    orderBy: {
      startYear: "desc",
    },
  });

  if (!currentSeason) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-semibold text-[#202631]">Football Overview</h1>
        <p className="mt-3 text-sm text-[#77746F]">No season data is available yet.</p>
      </div>
    );
  }

  const [dashboard, standings] = await Promise.all([
    getDashboardData(currentSeason.id),
    getStandings(currentSeason.id),
  ]);

  return (
    <div className="space-y-8">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#A52A3A]">
            Football Analytics
          </p>
          <h1 className="text-3xl font-semibold tracking-tight text-[#202631] sm:text-4xl">
            Overview
          </h1>
          <p className="mt-2 max-w-xl text-sm text-[#77746F]">
            A snapshot of the latest available league data, results and standings.
          </p>
        </div>

        <div className="rounded-lg border border-[#E8E5DF] bg-white px-4 py-3">
          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#99958E]">
            Data source
          </p>
          <p className="mt-1 text-sm font-medium text-[#202631]">Football-data.org</p>
          <p className="mt-1 text-xs text-[#99958E]">Season {currentSeason.startYear}</p>
        </div>
      </header>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-[#202631]">Season at a glance</h2>
          <span className="text-xs text-[#99958E]">Latest available season</span>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            label="Teams"
            value={dashboard.summary.teams}
            description="Teams in this season"
          />
          <SummaryCard
            label="Fixtures"
            value={dashboard.summary.matches}
            description="Total recorded matches"
          />
          <SummaryCard
            label="Played"
            value={dashboard.summary.finishedMatches}
            description="Completed matches"
          />
          <SummaryCard
            label="Goals"
            value={dashboard.summary.goals}
            description="Goals recorded this season"
          />
        </div>
      </section>

      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-[#202631]">League standings</h2>
            <p className="mt-1 text-xs text-[#99958E]">
              Current table for the selected football-data season
            </p>
          </div>

          <Link
            href="/teams"
            className="text-xs font-semibold text-[#A52A3A] transition-colors hover:text-[#7F1F2D]"
          >
            Explore teams →
          </Link>
        </div>

        <div className="overflow-x-auto rounded-xl border border-[#E8E5DF] bg-white">
          <table className="w-full min-w-155 text-left">
            <thead className="border-b border-[#E8E5DF] bg-[#FAF9F7]">
              <tr className="text-[11px] font-semibold uppercase tracking-wider text-[#99958E]">
                <th className="px-5 py-4">Team</th>
                <th className="px-4 py-4">P</th>
                <th className="px-4 py-4">W</th>
                <th className="px-4 py-4">D</th>
                <th className="px-4 py-4">L</th>
                <th className="px-4 py-4">GD</th>
                <th className="px-5 py-4 text-right">Pts</th>
              </tr>
            </thead>

            <tbody>
              {standings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#99958E]">
                    No standings data available yet.
                  </td>
                </tr>
              ) : (
                standings.map((team, index) => (
                  <tr
                    key={team.teamId}
                    className="border-b border-[#F0EEEA] last:border-0 hover:bg-[#FAF9F7]"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <span className="w-5 text-xs text-[#A09B93]">{index + 1}</span>
                        <Link
                          href={`/teams/${team.teamId}`}
                          className="text-sm font-medium text-[#202631] hover:text-[#A52A3A]"
                        >
                          {team.team}
                        </Link>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-sm text-[#77746F]">{team.played}</td>
                    <td className="px-4 py-4 text-sm text-[#77746F]">{team.wins}</td>
                    <td className="px-4 py-4 text-sm text-[#77746F]">{team.draws}</td>
                    <td className="px-4 py-4 text-sm text-[#77746F]">{team.losses}</td>
                    <td className="px-4 py-4 text-sm text-[#77746F]">
                      {team.goaldDifference > 0 ? `+${team.goaldDifference}` : team.goaldDifference}
                    </td>
                    <td className="px-5 py-4 text-right text-sm font-semibold text-[#202631]">
                      {team.points}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-8 lg:grid-cols-2">
        <MatchList title="Recent results" matches={dashboard.recentMatches} showScore />
        <MatchList title="Upcoming matches" matches={dashboard.upcomingMatches} />
      </section>

      <footer className="border-t border-[#E8E5DF] pt-5">
        <p className="text-xs text-[#99958E]">
          Statistics are based on the latest available football-data season. Other competition
          archives use separate data sources.
        </p>
      </footer>
    </div>
  );
};

export default Dashboard;
