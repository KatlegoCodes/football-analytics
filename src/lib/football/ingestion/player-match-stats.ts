import { prisma } from "@/lib/db/prisma";

const PROVIDER = "statsbomb";

type PlayerStatsAccumulator = {
  playerId: number;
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
  minutesPlayed: number;
};

const getEventTimeInSeconds = (
  period: number | null,
  timeStamp: string | null,
  minute: number
): number => {
  const periodStartMinutes: Record<number, number> = {
    1: 0,
    2: 45,
    3: 90,
    4: 105,
  };

  if (period === null || timeStamp === null) {
    return minute * 60;
  }

  const [hours, minutes, seconds] = timeStamp.split(":").map(Number);

  const periodSeconds = hours * 60 * 60 + minutes * 60 + seconds;

  return (periodStartMinutes[period] ?? 0) * 60 + periodSeconds;
};

export const syncStatsBombPlayerMatchStats = async (
  matchExternalId: number,
  startingPlayersIds: number[] = []
) => {
  const match = await prisma.match.findUnique({
    where: {
      provider_externalId: {
        provider: PROVIDER,
        externalId: matchExternalId,
      },
    },
    select: {
      id: true,
    },
  });

  if (!match) {
    throw new Error(`StatsBomb match ${matchExternalId} was not found`);
  }

  const events = await prisma.matchEvent.findMany({
    where: {
      provider: PROVIDER,
      matchId: match.id,
    },
    select: {
      externalId: true,
      playerId: true,
      type: true,
      shotOutcome: true,
      passOutcome: true,
      passAssistedShotId: true,
      duelType: true,
      foulCard: true,
      substitutionReplacementId: true,
      period: true,
      timestamp: true,
      minute: true,
    },
  });

  const replacementExternalIds = [
    ...new Set(
      events.flatMap((event) =>
        event.type === "Substitution" && event.substitutionReplacementId !== null
          ? [event.substitutionReplacementId]
          : []
      )
    ),
  ];

  const replacementPlayers =
    replacementExternalIds.length > 0
      ? await prisma.player.findMany({
          where: {
            provider: PROVIDER,
            externalId: {
              in: replacementExternalIds,
            },
          },
          select: {
            id: true,
            externalId: true,
          },
        })
      : [];

  const replacementPlayerIds = new Map(
    replacementPlayers.map((player) => [player.externalId, player.id])
  );

  const playerStats = new Map<number, PlayerStatsAccumulator>();

  const getPlayerStats = (playerId: number) => {
    let stats = playerStats.get(playerId);

    if (!stats) {
      stats = {
        playerId,
        goals: 0,
        assists: 0,
        shots: 0,
        shotsOnTarget: 0,
        passes: 0,
        passesCompleted: 0,
        keyPasses: 0,
        tackles: 0,
        interceptions: 0,
        yellowCards: 0,
        redCards: 0,
        minutesPlayed: 0,
      };

      playerStats.set(playerId, stats);
    }

    return stats;
  };

  // Track when each player starts and stops playing.
  const playerStartTimes = new Map<number, number>();
  const playerEndTimes = new Map<number, number>();

  // Starting players begin at kick-off.
  for (const playerId of startingPlayersIds) {
    playerStartTimes.set(playerId, 0);
  }

  for (const playerId of startingPlayersIds) {
    playerStartTimes.set(playerId, 0);
  }
  // Identify the end of the match from period-ending events.
  const periodEndEvents = events.filter(
    (event) => event.type === "Half End" || event.type === "Match End"
  );

  const matchEndTime = Math.max(
    0,
    ...periodEndEvents.map((event) =>
      getEventTimeInSeconds(event.period, event.timestamp, event.minute)
    )
  );

  // Process substitutions and dismissals chronologically.
  const timeEvents = events
    .filter(
      (event) =>
        event.type === "Substitution" ||
        event.foulCard === "Red Card" ||
        event.foulCard === "Second Yellow"
    )
    .sort(
      (a, b) =>
        getEventTimeInSeconds(a.period, a.timestamp, a.minute) -
        getEventTimeInSeconds(b.period, b.timestamp, b.minute)
    );

  for (const event of timeEvents) {
    const eventTime = getEventTimeInSeconds(event.period, event.timestamp, event.minute);

    // A substitution ends the outgoing player's playing time.
    if (event.type === "Substitution" && event.playerId !== null) {
      playerEndTimes.set(event.playerId, eventTime);

      // The replacement starts playing at the same time.
      if (event.substitutionReplacementId !== null) {
        const replacementId = replacementPlayerIds.get(event.substitutionReplacementId);

        if (replacementId !== undefined) {
          getPlayerStats(replacementId);
          playerStartTimes.set(replacementId, eventTime);
        }
      }
    }

    // A dismissal ends the player's playing time.
    if (event.foulCard === "Red Card" || event.foulCard === "Second Yellow") {
      if (event.playerId !== null) {
        playerEndTimes.set(event.playerId, eventTime);
      }
    }
  }

  // Calculate each player's total minutes.
  for (const [playerId, startTime] of playerStartTimes) {
    const endTime = playerEndTimes.get(playerId) ?? matchEndTime;

    const durationInSeconds = Math.max(0, endTime - startTime);

    getPlayerStats(playerId).minutesPlayed = Math.round(durationInSeconds / 60);
  }

  const goalShotIds = new Set(
    events
      .filter((event) => event.type === "Shot" && event.shotOutcome === "Goal")
      .map((event) => event.externalId)
  );

  for (const event of events) {
    if (event.playerId === null) {
      continue;
    }

    const stats = getPlayerStats(event.playerId);

    switch (event.type) {
      case "Shot": {
        stats.shots++;

        if (["Goal", "Saved"].includes(event.shotOutcome ?? "")) {
          stats.shotsOnTarget++;
        }

        if (event.shotOutcome === "Goal") {
          stats.goals++;
        }

        break;
      }

      case "Pass": {
        stats.passes++;

        // StatsBomb represents completed passes with no outcome.
        if (event.passOutcome === null) {
          stats.passesCompleted++;
        }

        if (event.passAssistedShotId !== null) {
          stats.keyPasses++;

          if (goalShotIds.has(event.passAssistedShotId)) {
            stats.assists++;
          }
        }

        break;
      }

      case "Duel": {
        if (event.duelType === "Tackle") {
          stats.tackles++;
        }

        break;
      }

      case "Interception": {
        stats.interceptions++;
        break;
      }
    }

    if (event.foulCard === "Yellow Card") {
      stats.yellowCards++;
    } else if (event.foulCard === "Second Yellow") {
      stats.yellowCards++;
      stats.redCards++;
    } else if (event.foulCard === "Red Card") {
      stats.redCards++;
    }
  }

  let created = 0;
  let updated = 0;

  for (const stats of playerStats.values()) {
    const { playerId, ...data } = stats;

    const existing = await prisma.playerMatchStat.findUnique({
      where: {
        playerId_matchId: {
          playerId,
          matchId: match.id,
        },
      },
      select: {
        id: true,
      },
    });

    await prisma.playerMatchStat.upsert({
      where: {
        playerId_matchId: {
          playerId,
          matchId: match.id,
        },
      },
      create: {
        playerId,
        matchId: match.id,
        ...data,
      },
      update: data,
    });

    if (existing) {
      updated++;
    } else {
      created++;
    }
  }

  return {
    provider: PROVIDER,
    matchExternalId,
    eventsProcessed: events.length,
    playersProcessed: playerStats.size,
    created,
    updated,
  };
};
