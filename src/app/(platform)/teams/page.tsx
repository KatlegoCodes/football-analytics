export const dynamic = "force-dynamic";

import Image from "next/image";
import Link from "next/link";

import { prisma } from "@/lib/db/prisma";

const TeamsPage = async () => {
  const teams = await prisma.team.findMany({
    where: {
      provider: "football-data",
    },
    include: {
      league: true,
    },
    orderBy: [
      {
        league: {
          name: "asc",
        },
      },
      { name: "asc" },
    ],
  });

  const groupedTeams = teams.reduce<Record<string, typeof teams>>((groups, team) => {
    const competition = team.league.name;

    if (!groups[competition]) {
      groups[competition] = [];
    }

    groups[competition].push(team);

    return groups;
  }, {});

  const competitions = Object.entries(groupedTeams);

  return (
    <div className="space-y-0">
      <header className="border-b border-[#E8E5DE0] pb-4">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#A52A3A]">
          Football Analytics / Directory
        </p>

        <div className="mt-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="text-4xl font-bold tracking-tight text-[#202631]">Teams</h1>
            <p className="mt-2 text-sm text-[#8B8B86]">
              Explore clubs and their performance across competitions
            </p>
          </div>

          <p className="text-sm text-[#8B8B86]">{competitions.length} Competitions</p>
        </div>
      </header>

      <section className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-[#E8E5DE] bg-white p-5 mt-3">
          <p className="text-sm text-[#8B8B86]">Total Teams</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-[#202631]">{teams.length}</p>
        </div>

        <div className="rounded-xl border border-[#E8E5DE] bg-white p-5 mt-3">
          <p className="text-sm text-[#8B8B86]">Competitions</p>
          <p className="mt-3 text-3xl font-semibold tabular-nums text-[#202631]">
            {competitions.length}
          </p>
        </div>
      </section>

      {competitions.length === 0 ? (
        <div className="rounded-xl border border-[#E8E5DE] bg-white p-8">
          <p className="text-sm text-[#8B8B86]">No teams are currently available</p>
        </div>
      ) : (
        <div>
          {competitions.map(([competition, competitionTeams]) => (
            <section key={competition} className="space-y-5">
              <div className="flex items-center justify-between border-b border-[#E8E5DE] pb-3">
                <h2 className="text-xl font-bold text-[#202631] mt-3">{competition}</h2>

                <span className="text-xs text-[#8B8B86]">{competitionTeams.length} teams</span>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {competitionTeams.map((team) => (
                  <Link
                    key={team.id}
                    href={`/teams/${team.id}`}
                    className="group flex items-center gap-4 rounded-xl border border-[#E8E5DE] bg-white p-5 transition hover:border-[#CFC9BE] hover:bg-[#FAF9F6]"
                  >
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-[#F7F6F2] p-2">
                      {team.crestUrl ? (
                        <Image
                          src={team.crestUrl}
                          alt=""
                          width={40}
                          height={40}
                          unoptimized
                          className="h-full w-full object-contain"
                        />
                      ) : (
                        <span className="text-sm font-bold text-[#8B8B86]">
                          {team.name.slice(0, 2).toUpperCase()}
                        </span>
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-[#202631] transition group-hover:text-[#A52A3A]">
                        {team.name}
                      </p>

                      <p className="mt-1 text-xs text-[#8B8B86]">
                        {team.shortName ?? team.code ?? competition}
                      </p>
                    </div>

                    <span className="text-lg text-[#A09D95] transition group-hover:translate-x-1 group-hover:text-[#A52A3A]">
                      →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      )}

      <footer className="border-t border-[#E8E5DE] pt-5 text-xs text-[#A09D95]">
        Team directory · Data: football-data.org
      </footer>
    </div>
  );
};

export default TeamsPage;
