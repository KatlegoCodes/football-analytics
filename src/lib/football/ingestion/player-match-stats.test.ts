import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/db/prisma", () => ({
  prisma: {
    match: {
      findUnique: vi.fn(),
    },
    matchEvent: {
      findMany: vi.fn(),
    },
    player: {
      findMany: vi.fn(),
    },
    playerMatchStat: {
      findUnique: vi.fn(),
      upsert: vi.fn(),
    },
  },
}));

import { prisma } from "@/lib/db/prisma";
import { syncStatsBombPlayerMatchStats } from "./player-match-stats";

describe("syncStatsBombPlayerMatchStats", () => {
  beforeEach(() => {
    vi.clearAllMocks();

    vi.mocked(prisma.player.findMany).mockResolvedValue([]);
  });

  it("aggregates player statistics from match events", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValue({
      id: 381,
    } as never);

    vi.mocked(prisma.matchEvent.findMany).mockResolvedValue([
      {
        externalId: "goal-shot",
        playerId: 10,
        type: "Shot",
        shotOutcome: "Goal",
        passOutcome: null,
        passAssistedShotId: null,
        duelType: null,
        foulCard: null,
      },
      {
        externalId: "saved-shot",
        playerId: 10,
        type: "Shot",
        shotOutcome: "Saved",
        passOutcome: null,
        passAssistedShotId: null,
        duelType: null,
        foulCard: null,
      },
      {
        externalId: "assist-pass",
        playerId: 10,
        type: "Pass",
        shotOutcome: null,
        passOutcome: null,
        passAssistedShotId: "goal-shot",
        duelType: null,
        foulCard: null,
      },
      {
        externalId: "tackle",
        playerId: 10,
        type: "Duel",
        shotOutcome: null,
        passOutcome: null,
        passAssistedShotId: null,
        duelType: "Tackle",
        foulCard: null,
      },
      {
        externalId: "interception",
        playerId: 10,
        type: "Interception",
        shotOutcome: null,
        passOutcome: null,
        passAssistedShotId: null,
        duelType: null,
        foulCard: null,
      },
      {
        externalId: "incomplete-pass",
        playerId: 10,
        type: "Pass",
        shotOutcome: null,
        passOutcome: "Incomplete",
        passAssistedShotId: null,
        duelType: null,
        foulCard: null,
      },
      {
        externalId: "yellow-card",
        playerId: 10,
        type: "Foul Committed",
        shotOutcome: null,
        passOutcome: null,
        passAssistedShotId: null,
        duelType: null,
        foulCard: "Yellow Card",
      },
    ] as never);

    vi.mocked(prisma.playerMatchStat.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.playerMatchStat.upsert).mockResolvedValue({} as never);

    const result = await syncStatsBombPlayerMatchStats(3895292);

    expect(result).toMatchObject({
      provider: "statsbomb",
      matchExternalId: 3895292,
      eventsProcessed: 7,
      playersProcessed: 1,
      created: 1,
      updated: 0,
    });

    expect(prisma.playerMatchStat.upsert).toHaveBeenCalledWith({
      where: {
        playerId_matchId: {
          playerId: 10,
          matchId: 381,
        },
      },
      create: {
        playerId: 10,
        matchId: 381,
        goals: 1,
        assists: 1,
        shots: 2,
        shotsOnTarget: 2,
        passes: 2,
        passesCompleted: 1,
        keyPasses: 1,
        tackles: 1,
        interceptions: 1,
        yellowCards: 1,
        redCards: 0,
        minutesPlayed: 0,
      },
      update: {
        goals: 1,
        assists: 1,
        shots: 2,
        shotsOnTarget: 2,
        passes: 2,
        passesCompleted: 1,
        keyPasses: 1,
        tackles: 1,
        interceptions: 1,
        yellowCards: 1,
        redCards: 0,
        minutesPlayed: 0,
      },
    });
  });

  it("counts a second yellow as both yellow and red", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValue({
      id: 381,
    } as never);

    vi.mocked(prisma.matchEvent.findMany).mockResolvedValue([
      {
        externalId: "second-yellow",
        playerId: 20,
        type: "Foul Committed",
        shotOutcome: null,
        passOutcome: null,
        passAssistedShotId: null,
        duelType: null,
        foulCard: "Second Yellow",
      },
    ] as never);

    vi.mocked(prisma.playerMatchStat.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.playerMatchStat.upsert).mockResolvedValue({} as never);

    await syncStatsBombPlayerMatchStats(3895292);

    expect(prisma.playerMatchStat.upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({
          yellowCards: 1,
          redCards: 1,
        }),
      })
    );
  });

  it("calculates minutes played when players are substituted", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValue({
      id: 381,
    } as never);

    vi.mocked(prisma.matchEvent.findMany).mockResolvedValue([
      {
        externalId: "event-1",
        playerId: 10,
        type: "Substitution",
        substitutionReplacementId: 2000,
        period: 2,
        timestamp: "00:15:00.000",
        minute: 60,
      },
      {
        externalId: "event-2",
        playerId: 20,
        type: "Substitution",
        substitutionReplacementId: 3000,
        period: 2,
        timestamp: "00:30:00.000",
        minute: 75,
      },
      {
        externalId: "event-3",
        playerId: null,
        type: "Half End",
        substitutionReplacementId: null,
        period: 2,
        timestamp: "00:45:00.000",
        minute: 90,
      },
    ] as never);

    vi.mocked(prisma.player.findMany).mockResolvedValue([
      { id: 20, externalId: 2000 },
      { id: 30, externalId: 3000 },
    ] as never);

    vi.mocked(prisma.playerMatchStat.findUnique).mockResolvedValue(null);
    vi.mocked(prisma.playerMatchStat.upsert).mockResolvedValue({} as never);

    await syncStatsBombPlayerMatchStats(3895292, [10]);

    const upsertCalls = vi.mocked(prisma.playerMatchStat.upsert).mock.calls;

    const getMinutesPlayed = (playerId: number) => {
      const playerCall = upsertCalls.find(
        (call: (typeof upsertCalls)[number]) => call[0].create.playerId === playerId
      );

      return playerCall?.[0].create.minutesPlayed;
    };

    expect(getMinutesPlayed(10)).toBe(60);
    expect(getMinutesPlayed(20)).toBe(15);
    expect(getMinutesPlayed(30)).toBe(15);
  });

  it("throws an error when the match does not exist", async () => {
    vi.mocked(prisma.match.findUnique).mockResolvedValue(null);

    await expect(syncStatsBombPlayerMatchStats(999999)).rejects.toThrow(
      "StatsBomb match 999999 was not found"
    );

    expect(prisma.matchEvent.findMany).not.toHaveBeenCalled();
  });
});
