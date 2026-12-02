import { MatchPlayerStatDetail } from "@/types/analytics";

type MatchPlayerStatsProps = {
  playerStats: MatchPlayerStatDetail[];
  homeTeamId: number;
  awayTeamId: number;
  homeTeamName: string;
  awayTeamName: string;
};

const MatchPlayerStats = ({
  playerStats,
  homeTeamId,
  awayTeamId,
  homeTeamName,
  awayTeamName,
}: MatchPlayerStatsProps) => {
  const homePlayers = playerStats.filter((stat) => stat.teamId === homeTeamId);

  const awayPlayers = playerStats.filter((stat) => stat.teamId === awayTeamId);

  if (playerStats.length === 0) {
    return (
      <section className="rounded-xl border border-[#E8E5DE] bg-white p-6">
        <h2 className="text-lg font-bold text-[#202631]">Player Statistics</h2>
        <p className="mt-3 text-sm text-[#8B8B86]">
          Player statistics are not available for this match.
        </p>
      </section>
    );
  }

  return (
    <section className="space-y-6">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#A52A3A]">
          StatsBomb Open Data
        </p>
        <h2 className="mt-2 text-xl font-bold text-[#202631]">Player Statistics</h2>
        <p className="mt-1 text-sm text-[#8B8B86]">Individual match contributions</p>
      </div>

      <PlayerTable teamName={homeTeamName} players={homePlayers} />

      <PlayerTable teamName={awayTeamName} players={awayPlayers} />
    </section>
  );
};

const PlayerTable = ({
  teamName,
  players,
}: {
  teamName: string;
  players: MatchPlayerStatDetail[];
}) => {
  return (
    <div className="overflow-hidden rounded-xl border border-[#E8E5DE] bg-white">
      <div className="border-b border-[#E8E5DE] px-5 py-4">
        <h3 className="font-semibold text-[#202631]">{teamName}</h3>
        <p className="mt-1 text-xs text-[#8B8B86]">{players.length} players</p>
      </div>

      {players.length === 0 ? (
        <p className="p-5 text-sm text-[#8B8B86]">No player statistics available.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-162.5 text-left text-sm">
            <thead>
              <tr className="border-b border-[#E8E5DE] text-xs text-[#8B8B86]">
                <th className="py-3 pl-5 pr-4">Player</th>
                <th className="px-3 py-3 text-center">MIN</th>
                <th className="px-3 py-3 text-center">G</th>
                <th className="px-3 py-3 text-center">A</th>
                <th className="px-3 py-3 text-center">SH</th>
                <th className="px-3 py-3 text-center">SOT</th>
                <th className="px-3 py-3 text-center">PASS</th>
                <th className="px-3 py-3 text-center">KP</th>
                <th className="px-3 py-3 text-center">TACK</th>
              </tr>
            </thead>

            <tbody>
              {players.map((stat) => (
                <tr
                  key={stat.playerId}
                  className="border-b border-[#E8E5DE] text-[#202631] transition-colors hover:bg-[#FAF9F6] last:border-0"
                >
                  <td className="py-4 pl-5 pr-4">
                    <p className="font-semibold">{stat.playerName}</p>
                    <p className="mt-1 text-xs text-[#8B8B86]">
                      {stat.position ?? "Position unavailable"}
                    </p>
                  </td>

                  <td className="px-3 py-4 text-center tabular-nums">
                    {stat.minutesPlayed ?? "—"}
                  </td>
                  <td className="px-3 py-4 text-center tabular-nums">{stat.goals}</td>
                  <td className="px-3 py-4 text-center tabular-nums">{stat.assists}</td>
                  <td className="px-3 py-4 text-center tabular-nums">{stat.shots}</td>
                  <td className="px-3 py-4 text-center tabular-nums">{stat.shotsOnTarget}</td>
                  <td className="px-3 py-4 text-center tabular-nums">
                    {stat.passesCompleted}/{stat.passes}
                  </td>
                  <td className="px-3 py-4 text-center tabular-nums">{stat.keyPasses}</td>
                  <td className="px-3 py-4 text-center tabular-nums">{stat.tackles}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default MatchPlayerStats;
