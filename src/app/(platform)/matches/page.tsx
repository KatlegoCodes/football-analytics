export const dynamic = "force-dynamic";

import Link from "next/link";
import Image from "next/image";

import { prisma } from "@/lib/db/prisma";

const formatDate = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);

const formatTime = (date: Date) =>
  new Intl.DateTimeFormat("en-GB", {
    hour: "numeric",
    minute: "numeric",
  }).format(date);

const TeamIdentity = ({
  name,
  crestUrl,
  align = "left",
}: {
  name: string;
  crestUrl: string | null;
  align?: "left" | "right";
}) => (
  <div
    className={`flex min-w-0 items-center gap-3 ${
      align === "right" ? "flex-row-reverse text-right" : ""
    }`}
  >
    {crestUrl ? (
      <Image
        src={crestUrl}
        alt=""
        width={32}
        height={32}
        unoptimized
        className="h-8 w-8 shrink-0 object-contain"
      />
    ) : (
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0EEE8] text-[10px] font-bold text-[#8B8B86]">
        {name.slice(0, 2).toUpperCase()}
      </div>
    )}

    <span className="truncate text-sm font-semibold text-[#202631]">{name}</span>
  </div>
);

const MatchStatus = ({ status }: { status: string }) => {
  const isFinished = status === "FINISHED";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider ${
        isFinished ? "bg-[#E9F1EB] text-[#477454]" : "bg-[#F3EFE5] text-[#92733C]"
      }`}
    >
      {isFinished ? "Full time" : status.replaceAll("_", " ")}
    </span>
  );
};

const MatchesPage = async () => {
  const season = await prisma.season.findFirst({
    where: {
      provider: "football-data",
    },
    orderBy: [{ startYear: "desc" }, { endYear: "desc" }],
  });

  if (!season) {
    return (
      <section className="py-16">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A52A3A]">
          Football Analytics / Match Centre
        </p>
        <h1 className="mt-3 text-4xl font-bold tracking-tight text-[#202631]">Matches</h1>
        <p className="mt-3 text-sm text-[#8B8B86]">
          No football-data season is currently available.
        </p>
      </section>
    );
  }

  const [completedMatches, upcomingMatches] = await Promise.all([
    prisma.match.findMany({
      where: {
        seasonId: season.id,
        provider: "football-data",
        status: "FINISHED",
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: {
        playedAt: "desc",
      },
      take: 30,
    }),

    prisma.match.findMany({
      where: {
        seasonId: season.id,
        provider: "football-data",
        status: {
          not: "FINISHED",
        },
        playedAt: {
          gte: new Date(),
        },
      },
      include: {
        homeTeam: true,
        awayTeam: true,
      },
      orderBy: {
        playedAt: "asc",
      },
      take: 30,
    }),
  ]);

  return (
    <div className="space-y-10">
      <header className="border-b border-[#E8E5DE] pb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A52A3A]">
          Football Analytics / Match Centre
        </p>

        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-[#202631]">Matches</h1>
            <p className="mt-2 text-sm text-[#8B8B86]">
              Results and upcoming fixtures across the competition.
            </p>
          </div>

          <p className="text-sm text-[#8B8B86]">{season.name} Season</p>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[#E8E5DE] bg-white p-5">
          <p className="text-sm text-[#8B8B86]">Completed matches</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-[#202631]">
            {completedMatches.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E8E5DE] bg-white p-5">
          <p className="text-sm text-[#8B8B86]">Upcoming fixtures</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-[#202631]">
            {upcomingMatches.length}
          </p>
        </div>

        <div className="rounded-xl border border-[#E8E5DE] bg-white p-5">
          <p className="text-sm text-[#8B8B86]">Season</p>
          <p className="mt-3 text-3xl font-semibold text-[#202631]">
            {season.startYear}/{String(season.endYear).slice(-2)}
          </p>
        </div>
      </section>

      <section className="space-y-5">
        <div>
          <h2 className="text-xl font-bold text-[#202631]">Upcoming fixtures</h2>
          <p className="mt-1 text-sm text-[#8B8B86]">The next scheduled matches.</p>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E8E5DE] bg-white">
          {upcomingMatches.length === 0 ? (
            <p className="p-6 text-sm text-[#8B8B86]">
              No upcoming fixtures are currently available.
            </p>
          ) : (
            <div className="divide-y divide-[#E8E5DE]">
              {upcomingMatches.map((match) => (
                <Link
                  href={`/matches/${match.id}`}
                  key={match.id}
                  className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-5 transition hover:bg-[#FAF9F6] sm:px-6"
                >
                  <TeamIdentity name={match.homeTeam.name} crestUrl={match.homeTeam.crestUrl} />

                  <div className="min-w-19 text-center">
                    <p className="text-xs font-semibold text-[#202631]">
                      {formatTime(match.playedAt)}
                    </p>
                    <p className="mt-1 text-[10px] text-[#8B8B86]">{formatDate(match.playedAt)}</p>
                    <p className="mt-1 text-[9px] font-semibold uppercase tracking-wider text-[#A09D95]">
                      Fixture
                    </p>
                  </div>

                  <TeamIdentity
                    name={match.awayTeam.name}
                    crestUrl={match.awayTeam.crestUrl}
                    align="right"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <section className="space-y-5">
        <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold text-[#202631]">Recent results</h2>
            <p className="mt-1 text-sm text-[#8B8B86]">The latest completed matches.</p>
          </div>

          <span className="text-xs text-[#A09D95]">Latest {completedMatches.length} matches</span>
        </div>

        <div className="overflow-hidden rounded-xl border border-[#E8E5DE] bg-white">
          {completedMatches.length === 0 ? (
            <p className="p-6 text-sm text-[#8B8B86]">
              No completed matches are currently available.
            </p>
          ) : (
            <div className="divide-y divide-[#E8E5DE]">
              {completedMatches.map((match) => (
                <Link
                  href={`/matches/${match.id}`}
                  key={match.id}
                  className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 px-4 py-5 transition hover:bg-[#FAF9F6] sm:px-6"
                >
                  <TeamIdentity name={match.homeTeam.name} crestUrl={match.homeTeam.crestUrl} />

                  <div className="min-w-19 text-center">
                    <p className="text-lg font-bold tabular-nums text-[#202631]">
                      {match.homeScore ?? 0} – {match.awayScore ?? 0}
                    </p>
                    <p className="mt-1 text-[10px] text-[#8B8B86]">{formatDate(match.playedAt)}</p>
                    <div className="mt-2">
                      <MatchStatus status={match.status} />
                    </div>
                  </div>

                  <TeamIdentity
                    name={match.awayTeam.name}
                    crestUrl={match.awayTeam.crestUrl}
                    align="right"
                  />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      <footer className="border-t border-[#E8E5DE] pt-5 text-xs text-[#A09D95]">
        Match data: football-data.org · Season {season.name}
      </footer>
    </div>
  );
};

export default MatchesPage;
