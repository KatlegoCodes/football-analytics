import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { prisma } from "@/lib/db/prisma";
import { getTeamForm } from "@/lib/analytics/team-forms";
import { getTeamPerformance } from "@/lib/analytics/team-performance";
import { getTeamPerformanceTrend } from "@/lib/analytics/team-trend";
import { TeamFormChart } from "@/components/analytics/TeamFormChart";

type TeamPageProps = {
  params: Promise<{
    id: string;
  }>;
};

const formatFixtureDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "2-digit",
    month: "short",
  }).format(date);
};

const formatFixtureTime = (date: Date) => {
  return new Intl.DateTimeFormat("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
};

const TeamPage = async ({ params }: TeamPageProps) => {
  const { id } = await params;
  const teamId = Number(id);

  if (!Number.isInteger(teamId) || teamId < 0) {
    notFound();
  }

  const team = await prisma.team.findUnique({
    where: {
      id: teamId,
    },
  });

  if (!team) {
    notFound();
  }

  const season = await prisma.season.findFirst({
    where: {
      provider: "football-data",
    },
    orderBy: {
      startYear: "desc",
    },
  });

  if (!season) {
    notFound();
  }

  const [form, performance, trend] = await Promise.all([
    getTeamForm(teamId, season.id),
    getTeamPerformance(teamId, season.id),
    getTeamPerformanceTrend(teamId, season.id, 10),
  ]);

  const upcomingFixtures = await prisma.match.findMany({
    where: {
      provider: "football-data",
      seasonId: season.id,
      playedAt: {
        gte: new Date(),
      },
      OR: [{ homeTeamId: teamId }, { awayTeamId: teamId }],
    },
    include: {
      homeTeam: true,
      awayTeam: true,
    },
    orderBy: {
      playedAt: "asc",
    },
    take: 5,
  });

  if (!form || !performance || !trend) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-[#F7F6F2] text-[#202631]">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
        {/* Breadcrumb */}
        <div className="mb-8 flex items-center gap-2 text-xs font-medium text-[#8B8B86]">
          <Link href="/" className="transition-colors hover:text-[#A52A3A]">
            Overview
          </Link>
          <span>/</span>
          <span className="text-[#202631]">Team Analytics</span>
        </div>

        {/* Team identity */}
        <header className="mb-8 overflow-hidden rounded-2xl border border-[#E8E5DE] bg-white shadow-sm">
          <div className="flex flex-col gap-6 p-6 sm:flex-row sm:items-center sm:p-8">
            {team.crestUrl ? (
              <div className="relative h-20 w-20 shrink-0 sm:h-24 sm:w-24">
                <Image
                  src={team.crestUrl}
                  alt={`${team.name} crest`}
                  fill
                  sizes="96px"
                  className="object-contain"
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-[#F0EEE8] text-3xl font-bold text-[#202631] sm:h-24 sm:w-24">
                {team.shortName?.slice(0, 1) ?? team.name.slice(0, 1)}
              </div>
            )}

            <div className="min-w-0">
              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#A52A3A]">
                Team Analytics
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#202631] sm:text-4xl">
                {team.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-[#8B8B86]">
                {team.code && <span>{team.code}</span>}
                {team.code && <span>·</span>}
                <span>{season.name} Season</span>
              </div>
            </div>
          </div>
        </header>

        {/* Recent form */}
        <section className="mb-10">
          <SectionHeading
            title="Recent Form"
            description="Results from the team's latest completed matches."
          />

          {form.matches.length === 0 ? (
            <div className="rounded-xl border border-[#E8E5DE] bg-white p-6 text-sm text-[#8B8B86]">
              No completed matches available.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {form.matches.map((match) => (
                <Link
                  key={match.matchId}
                  href={`/matches/${match.matchId}`}
                  className="group rounded-xl border border-[#E8E5DE] bg-white p-4 transition-all hover:-translate-y-0.5 hover:border-[#D5CFC3] hover:shadow-sm"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <ResultBadge result={match.result} />

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-[#202631] transition-colors group-hover:text-[#A52A3A]">
                          {match.opponent}
                        </p>
                        <p className="mt-1 text-xs text-[#8B8B86]">
                          {match.venue === "HOME" ? "Home" : "Away"} fixture
                        </p>
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <p className="text-lg font-bold tabular-nums text-[#202631]">
                        {match.goalsFor}–{match.goalsAgainst}
                      </p>
                      <p className="text-[10px] font-medium uppercase tracking-wider text-[#A09D95]">
                        Score
                      </p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Upcoming fixtures */}
        <section className="mb-10">
          <SectionHeading
            title="Upcoming Fixtures"
            description="The team's next scheduled matches."
          />

          {upcomingFixtures.length === 0 ? (
            <div className="rounded-xl border border-[#E8E5DE] bg-white p-6 text-sm text-[#8B8B86]">
              No upcoming fixtures available.
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {upcomingFixtures.map((match) => {
                const isHome = match.homeTeamId === teamId;
                const opponent = isHome ? match.awayTeam : match.homeTeam;

                return (
                  <Link
                    key={match.id}
                    href={`/matches/${match.id}`}
                    className="group rounded-xl border border-[#E8E5DE] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#D5CFC3] hover:shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#A52A3A]">
                        {isHome ? "Home" : "Away"}
                      </span>

                      <span className="text-xs text-[#8B8B86]">
                        {formatFixtureDate(match.playedAt).toString()}
                      </span>
                    </div>

                    <div className="mt-5 flex items-center gap-3">
                      {opponent.crestUrl ? (
                        <div className="relative h-10 w-10 shrink-0">
                          <Image
                            src={opponent.crestUrl}
                            alt={`${opponent.name} crest`}
                            fill
                            sizes="40px"
                            className="object-contain"
                          />
                        </div>
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0EEE8] text-sm font-bold">
                          {opponent.name.slice(0, 1)}
                        </div>
                      )}

                      <div className="min-w-0">
                        <p className="truncate font-semibold text-[#202631] group-hover:text-[#A52A3A]">
                          {opponent.name}
                        </p>

                        <p className="mt-1 text-xs text-[#8B8B86]">
                          {formatFixtureTime(match.playedAt).toString()} kickoff
                        </p>
                      </div>
                    </div>

                    <div className="mt-5 border-t border-[#E8E5DE] pt-3 text-xs text-[#8B8B86]">
                      {match.homeTeam.name} vs {match.awayTeam.name}
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {/* Performance trend */}
        <section className="mb-10">
          <SectionHeading
            title="Performance Trend"
            description="Rolling points per game across the last 10 completed matches."
          />

          <div className="rounded-xl border border-[#E8E5DE] bg-white p-5 sm:p-6">
            <TeamFormChart
              data={trend.matches.map((match) => ({
                matchId: match.matchId,
                opponent: match.opponent,
                result: match.result,
                rollingPointsPerGame: match.rollingPointsPerGame,
              }))}
            />
          </div>
        </section>

        {/* Overall performance */}
        <section className="mb-10">
          <SectionHeading
            title="Season Performance"
            description="An overview of the team's results and attacking and defensive output."
          />

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Matches played" value={performance.overall.played} />

            <StatCard label="Points per game" value={performance.overall.pointsPerGame} highlight />

            <StatCard label="Goals per game" value={performance.overall.goalsPerGame} />

            <StatCard
              label="Goals conceded / game"
              value={performance.overall.goalsAgainstPerGame}
            />

            <StatCard label="Wins" value={performance.overall.wins} />

            <StatCard label="Draws" value={performance.overall.draws} />

            <StatCard label="Losses" value={performance.overall.losses} />

            <StatCard
              label="Goal difference"
              value={
                performance.overall.goalDifference > 0
                  ? `+${performance.overall.goalDifference}`
                  : performance.overall.goalDifference
              }
            />
          </div>
        </section>

        {/* Home and away performance */}
        <section className="mb-10">
          <SectionHeading
            title="Venue Breakdown"
            description="Compare performance at home and away."
          />

          <div className="grid gap-4 lg:grid-cols-2">
            <PerformancePanel
              title="Home Performance"
              subtitle="Results at home"
              performance={performance.home}
            />

            <PerformancePanel
              title="Away Performance"
              subtitle="Results away from home"
              performance={performance.away}
            />
          </div>
        </section>

        {/* Data source */}
        <div className="flex items-center justify-between border-t border-[#E8E5DE] pt-5">
          <p className="text-xs text-[#8B8B86]">Team ID: {team.id}</p>

          <p className="text-xs font-medium text-[#8B8B86]">Data: football-data.org</p>
        </div>
      </div>
    </main>
  );
};

const SectionHeading = ({ title, description }: { title: string; description: string }) => {
  return (
    <div className="mb-5">
      <h2 className="text-xl font-bold tracking-tight text-[#202631]">{title}</h2>
      <p className="mt-1 text-sm text-[#8B8B86]">{description}</p>
    </div>
  );
};

const ResultBadge = ({ result }: { result: "W" | "D" | "L" }) => {
  const styles = {
    W: "border-[#D9E8DE] bg-[#F0F7F2] text-[#39734B]",
    D: "border-[#EDE4CC] bg-[#FAF6E9] text-[#9A7629]",
    L: "border-[#EBD9D9] bg-[#FAF0F0] text-[#A52A3A]",
  };

  return (
    <span
      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border text-sm font-bold ${styles[result]}`}
    >
      {result}
    </span>
  );
};

const StatCard = ({
  label,
  value,
  highlight = false,
}: {
  label: string;
  value: string | number;
  highlight?: boolean;
}) => {
  return (
    <div
      className={`rounded-xl border p-5 ${
        highlight ? "border-[#E8D3D6] bg-[#FBF5F5]" : "border-[#E8E5DE] bg-white"
      }`}
    >
      <p className="text-xs font-semibold uppercase tracking-wide text-[#8B8B86]">{label}</p>

      <p className="mt-3 text-3xl font-bold tabular-nums text-[#202631]">{value}</p>
    </div>
  );
};

type PerformancePanelProps = {
  title: string;
  subtitle: string;
  performance: {
    played: number;
    wins: number;
    draws: number;
    losses: number;
    goalsFor: number;
    goalsAgainst: number;
    pointsPerGame: number;
    cleanSheets: number;
    failedToScore: number;
  };
};

const PerformancePanel = ({ title, subtitle, performance }: PerformancePanelProps) => {
  return (
    <div className="rounded-xl border border-[#E8E5DE] bg-white p-6">
      <div className="mb-6">
        <h3 className="font-bold text-[#202631]">{title}</h3>
        <p className="mt-1 text-xs text-[#8B8B86]">{subtitle}</p>
      </div>

      <div className="grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3">
        <Metric label="Played" value={performance.played} />

        <Metric
          label="W / D / L"
          value={`${performance.wins} / ${performance.draws} / ${performance.losses}`}
        />

        <Metric label="Points per game" value={performance.pointsPerGame} />

        <Metric
          label="Goals scored / conceded"
          value={`${performance.goalsFor}–${performance.goalsAgainst}`}
        />

        <Metric label="Clean sheets" value={performance.cleanSheets} />

        <Metric label="Failed to score" value={performance.failedToScore} />
      </div>
    </div>
  );
};

const Metric = ({ label, value }: { label: string; value: string | number }) => {
  return (
    <div>
      <p className="text-[10px] font-semibold uppercase tracking-wide text-[#A09D95]">{label}</p>

      <p className="mt-2 text-lg font-bold tabular-nums text-[#202631]">{value}</p>
    </div>
  );
};

export default TeamPage;
