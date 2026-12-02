import Image from "next/image";
import Link from "next/link";

import { prisma } from "@/lib/db/prisma";
import { getDashboardData } from "@/lib/analytics/dashboard";

type DashboardMatch = Awaited<ReturnType<typeof getDashboardData>>["recentMatches"][number];

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);

const formatKickoff = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

const TeamIdentity = ({
  name,
  shortName,
  crestUrl,
}: {
  name: string;
  shortName: string | null;
  crestUrl: string | null;
}) => (
  <div className="flex min-w-0 items-center gap-3">
    {crestUrl ? (
      <Image
        src={crestUrl}
        alt={`${name} crest`}
        width={36}
        height={36}
        unoptimized
        className="h-9 w-9 shrink-0 object-contain"
      />
    ) : (
      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#F0EEE8] text-xs font-bold text-[#626B76]">
        {(shortName || name).slice(0, 2).toUpperCase()}
      </div>
    )}

    <span className="truncate text-sm font-semibold text-[#202631]">{shortName || name}</span>
  </div>
);

const SectionHeading = ({
  title,
  description,
  href,
  linkLabel,
}: {
  title: string;
  description: string;
  href?: string;
  linkLabel?: string;
}) => (
  <div className="mb-5 flex items-end justify-between gap-4">
    <div>
      <h2 className="text-lg font-bold tracking-tight text-[#202631]">{title}</h2>
      <p className="mt-1 text-sm text-[#858B92]">{description}</p>
    </div>

    {href && linkLabel && (
      <Link
        href={href}
        className="shrink-0 text-sm font-semibold text-[#94192C] transition hover:text-[#701323]"
      >
        {linkLabel} →
      </Link>
    )}
  </div>
);

const StatCard = ({ label, value, detail }: { label: string; value: number; detail: string }) => (
  <div className="rounded-2xl border border-[#E8E5DE] bg-white p-5">
    <p className="text-sm font-medium text-[#858B92]">{label}</p>

    <p className="mt-3 text-3xl font-bold tracking-tight text-[#202631]">
      {value.toLocaleString("en-GB")}
    </p>

    <p className="mt-2 text-xs text-[#A0A5AA]">{detail}</p>
  </div>
);

const ResultBadge = ({ result }: { result: string }) => {
  const styles: Record<string, string> = {
    FINISHED: "bg-[#EAF3ED] text-[#39734D]",
    SCHEDULED: "bg-[#F0EEE8] text-[#626B76]",
    TIMED: "bg-[#F0EEE8] text-[#626B76]",
    IN_PLAY: "bg-[#FCEBEC] text-[#94192C]",
    PAUSED: "bg-[#FFF3DF] text-[#94651F]",
  };

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
        styles[result] || "bg-[#F0EEE8] text-[#626B76]"
      }`}
    >
      {result.replaceAll("_", " ")}
    </span>
  );
};

const RecentMatchRow = ({ match }: { match: DashboardMatch }) => (
  <Link
    href={`/matches/${match.id}`}
    className="group flex items-center justify-between gap-3 rounded-xl border border-transparent px-3 py-4 transition hover:border-[#E8E5DE] hover:bg-[#FAF9F6]"
  >
    <div className="flex min-w-0 flex-1 items-center justify-end gap-3">
      <span className="truncate text-right text-sm font-semibold text-[#202631]">
        {match.homeTeam.shortName || match.homeTeam.name}
      </span>

      {match.homeTeam.crestUrl ? (
        <Image
          src={match.homeTeam.crestUrl}
          alt=""
          width={32}
          height={32}
          unoptimized
          className="h-8 w-8 shrink-0 object-contain"
        />
      ) : (
        <div className="h-8 w-8 shrink-0 rounded-full bg-[#F0EEE8]" />
      )}
    </div>

    <div className="flex shrink-0 flex-col items-center gap-1">
      <span className="rounded-lg bg-[#F0EEE8] px-3 py-1.5 text-sm font-bold tabular-nums text-[#202631]">
        {match.homeScore ?? "–"} : {match.awayScore ?? "–"}
      </span>
      <span className="text-[10px] text-[#A0A5AA]">{formatDate(match.playedAt)}</span>
    </div>

    <div className="flex min-w-0 flex-1 items-center gap-3">
      {match.awayTeam.crestUrl ? (
        <Image
          src={match.awayTeam.crestUrl}
          alt=""
          width={32}
          height={32}
          unoptimized
          className="h-8 w-8 shrink-0 object-contain"
        />
      ) : (
        <div className="h-8 w-8 shrink-0 rounded-full bg-[#F0EEE8]" />
      )}

      <span className="truncate text-sm font-semibold text-[#202631]">
        {match.awayTeam.shortName || match.awayTeam.name}
      </span>
    </div>
  </Link>
);

const UpcomingMatchRow = ({ match }: { match: DashboardMatch }) => (
  <Link
    href={`/matches/${match.id}`}
    className="group flex items-center gap-4 rounded-xl border border-transparent p-3 transition hover:border-[#E8E5DE] hover:bg-[#FAF9F6]"
  >
    <div className="flex w-14 shrink-0 flex-col items-center">
      <span className="text-xs font-bold text-[#202631]">
        {new Intl.DateTimeFormat("en-GB", {
          day: "2-digit",
          month: "short",
        }).format(match.playedAt)}
      </span>
      <span className="mt-1 text-[10px] text-[#A0A5AA]">
        {new Intl.DateTimeFormat("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
        }).format(match.playedAt)}
      </span>
    </div>

    <div className="h-9 w-px bg-[#E8E5DE]" />

    <div className="min-w-0 flex-1 space-y-2">
      <div className="flex items-center gap-2">
        <TeamIdentity
          name={match.homeTeam.name}
          shortName={match.homeTeam.shortName}
          crestUrl={match.homeTeam.crestUrl}
        />
      </div>

      <div className="flex items-center gap-2">
        <TeamIdentity
          name={match.awayTeam.name}
          shortName={match.awayTeam.shortName}
          crestUrl={match.awayTeam.crestUrl}
        />
      </div>
    </div>

    <span className="text-xs font-semibold text-[#94192C] transition group-hover:translate-x-1">
      →
    </span>
  </Link>
);

const EmptyState = ({ message }: { message: string }) => (
  <div className="flex min-h-40 items-center justify-center rounded-xl bg-[#FAF9F6] px-6 text-center">
    <p className="max-w-xs text-sm text-[#858B92]">{message}</p>
  </div>
);

const HomePage = async () => {
  const season = await prisma.season.findFirst({
    where: {
      provider: "football-data",
    },
    orderBy: [{ startYear: "desc" }, { endYear: "desc" }],
  });

  if (!season) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
        <h1 className="text-2xl font-bold text-[#202631]">Welcome to Football Analytics</h1>
        <p className="mt-2 text-sm text-[#858B92]">
          No football-data.org season has been synced yet.
        </p>
      </div>
    );
  }

  const data = await getDashboardData(season.id);

  return (
    <div className="space-y-9">
      {/* Page heading */}
      <header className="flex flex-col justify-between gap-4 border-b border-[#E8E5DE] pb-7 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#94192C]">
            Football intelligence
          </p>

          <h1 className="mt-2 text-3xl font-bold tracking-tight text-[#202631] sm:text-4xl">
            Overview
          </h1>

          <p className="mt-2 text-sm text-[#858B92]">Your football data, brought into focus.</p>
        </div>

        <div className="flex items-center gap-3 self-start rounded-xl border border-[#E8E5DE] bg-white px-4 py-3 sm:self-auto">
          <div className="h-2 w-2 rounded-full bg-[#4C9463]" />
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-[#A0A5AA]">
              Active season
            </p>
            <p className="mt-0.5 text-sm font-bold text-[#202631]">{season.name}</p>
          </div>
        </div>
      </header>

      {/* Summary statistics */}
      <section>
        <SectionHeading title="At a glance" description="A snapshot of your football database." />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Teams" value={data.summary.teams} detail="Across football-data.org" />
          <StatCard label="Matches" value={data.summary.matches} detail="In the selected season" />
          <StatCard
            label="Completed"
            value={data.summary.finishedMatches}
            detail="Finished matches"
          />
          <StatCard
            label="Goals scored"
            value={data.summary.goals}
            detail="Across completed matches"
          />
        </div>
      </section>

      {/* Match centre */}
      <section>
        <SectionHeading
          title="Match centre"
          description="Results and fixtures from the selected season."
          href="/matches"
          linkLabel="All matches"
        />

        <div className="grid grid-cols-1 gap-5 xl:grid-cols-[1.15fr_0.85fr]">
          {/* Recent results */}
          <div className="rounded-2xl border border-[#E8E5DE] bg-white p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <h3 className="font-bold text-[#202631]">Recent results</h3>
                <p className="mt-1 text-xs text-[#A0A5AA]">Latest completed matches</p>
              </div>

              <ResultBadge result="FINISHED" />
            </div>

            {data.recentMatches.length > 0 ? (
              <div className="divide-y divide-[#F0EEE8]">
                {data.recentMatches.map((match) => (
                  <RecentMatchRow key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <EmptyState message="No completed matches are available for this season yet." />
            )}
          </div>

          {/* Upcoming fixtures */}
          <div className="rounded-2xl border border-[#E8E5DE] bg-white p-5 sm:p-6">
            <div className="mb-4">
              <h3 className="font-bold text-[#202631]">Upcoming fixtures</h3>
              <p className="mt-1 text-xs text-[#A0A5AA]">What's coming up next</p>
            </div>

            {data.upcomingMatches.length > 0 ? (
              <div className="space-y-2">
                {data.upcomingMatches.map((match) => (
                  <UpcomingMatchRow key={match.id} match={match} />
                ))}
              </div>
            ) : (
              <EmptyState message="There are no upcoming fixtures scheduled for this season." />
            )}
          </div>
        </div>
      </section>

      {/* Data source footer */}
      <footer className="flex flex-col gap-2 border-t border-[#E8E5DE] pt-5 text-xs text-[#A0A5AA] sm:flex-row sm:items-center sm:justify-between">
        <p>
          Data source: <span className="font-semibold text-[#626B76]">football-data.org</span>
        </p>
        <p>Season: {season.name}</p>
      </footer>
    </div>
  );
};

export default HomePage;
