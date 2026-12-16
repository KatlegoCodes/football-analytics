export type MatchResult = "W" | "D" | "L";

export type TeamFormResult = {
  matchId: number;
  opponentId: number;
  opponent: string;
  playedAt: Date;

  venue: "HOME" | "AWAY";
  result: MatchResult;

  goalsFor: number;
  goalsAgainst: number;
};

export type TeamForm = {
  teamId: number;
  team: string;

  matches: TeamFormResult[];

  played: number;
  wins: number;
  draws: number;
  losses: number;

  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;

  points: number;
  pointsPerGame: number;
};

export type PerformanceSplit = {
  played: number;
  wins: number;
  draws: number;
  losses: number;

  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;

  points: number;
  pointsPerGame: number;

  goalsPerGame: number;
  goalsAgainstPerGame: number;

  cleanSheets: number;
  failedToScore: number;
};

export type TeamPerformance = {
  teamId: number;
  team: string;

  overall: PerformanceSplit;
  home: PerformanceSplit;
  away: PerformanceSplit;
};

export type MatchOutcome = "HOME_WIN" | "AWAY_WIN" | "DRAW" | null;

export type MatchTeamDetail = {
  id: number;
  name: string;
  shortName: string | null;
  code: string | null;
  crestUrl: string | null;
};

export type MatchPlayerStatDetail = {
  playerId: number;
  playerName: string;
  teamId: number;
  position: string | null;

  minutesPlayed: number | null;

  goals: number;
  assists: number;
  shots: number;
  shotsOnTarget: number;

  passes: number;
  passesCompleted: number;
  keyPasses: number;

  tackles: number;
  interceptions: number;

  yellowCards: number;
  redCards: number;
};

export type MatchDetail = {
  id: number;
  externalId: number | null;

  provider: string | null;
  playerStats: MatchPlayerStatDetail[];

  playedAt: Date;
  status: string;
  matchday: number | null;

  homeTeam: MatchTeamDetail;
  awayTeam: MatchTeamDetail;

  homeScore: number | null;
  awayScore: number | null;

  outcome: MatchOutcome;

  season: {
    id: number;
    name: string;
    startYear: number;
    endYear: number;
  };
};

export type TeamPerformanceTrendPoint = {
  matchId: number;
  opponent: string;
  playedAt: Date;

  result: MatchResult;

  points: number;
  rollingPoints: number;
  rollingPointsPerGame: number;
};

export type TeamPerformanceTrend = {
  teamId: number;
  team: string;

  matches: TeamPerformanceTrendPoint[];
};

export type PlayerPerformanceSummary = {
  playerId: number;

  appearances: number;
  starts: number;
  minutesPlayed: number;

  goals: number;
  assists: number;

  shots: number;
  shotsOnTarget: number;

  passesCompleted: number;
  passesAttempted: number;
  passAccuracy: number | null;

  tackles: number;
  interceptions: number;

  yellowCards: number;
  redCards: number;

  goalsPer90: number;
  assistsPer90: number;
  goalContributionsPer90: number;

  expectedGoals: number;
};
