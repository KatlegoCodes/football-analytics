export const dynamic = "force-dynamic";

import Link from "next/link";

import { getDashboardData } from "@/lib/analytics/dashboard";
import { prisma } from "@/lib/db/prisma";
import { getStandings } from "@/lib/analytics/standings";
import { StandingsTable } from "@/components/analytics/StandingsTable";
import DashboardMatchList from "@/components/analytics/DashboardMatchList";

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

        <StandingsTable standings={standings} />
      </section>
      <section className="grid gap-8 lg:grid-cols-2">
        <DashboardMatchList title="Recent results" matches={dashboard.recentMatches} showScore />

        <DashboardMatchList title="Upcoming matches" matches={dashboard.upcomingMatches} />
      </section>
      ;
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
