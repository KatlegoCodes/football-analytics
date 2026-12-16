"use client";

import Link from "next/link";
import { useState } from "react";

type Standing = {
  teamId: number;
  team: string;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  goaldDifference: number;
  points: number;
};

type StandingsTableProps = {
  standings: Standing[];
};

export const StandingsTable = ({ standings }: StandingsTableProps) => {
  const [showAll, setSetShowAll] = useState(false);

  const visibleStandings = showAll ? standings : standings.slice(0, 8);

  return (
    <div>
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
            {visibleStandings.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-12 text-center text-sm text-[#99958E]">
                  No standings data available yet.
                </td>
              </tr>
            ) : (
              visibleStandings.map((team, index) => (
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

      {standings.length > 8 && (
        <button
          type="button"
          onClick={() => setSetShowAll((current) => !current)}
          className="mt-4 w-full rounded-lg border border-[#E8E5DF] hover:cursor-pointer bg-white px-4 py-3 text-sm font-semibold text-gray-800 transition-colors hover:bg-[#FAF9F7]"
        >
          {showAll ? "Show top 8" : "Show full table"}
        </button>
      )}
    </div>
  );
};
