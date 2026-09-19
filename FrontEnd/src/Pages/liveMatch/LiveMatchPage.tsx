import {
  useEffect,
  useRef,
  useState
} from "react";

import {
  Link,
  Navigate,
  useNavigate,
  useParams
} from "react-router-dom";

import ScoreBoard from "../../Components/liveMatch/ScoreBoard";
import PointButtons from "../../Components/liveMatch/PointButtons";
import MatchControls from "../../Components/liveMatch/MatchControls";

import PageHelp from "../../routes/PageHelp";
import { FirstVisitTutorial } from "../../Components/common/FirstVisitTutorial";

import { useData } from "../../context/DataContext";

import { GenderIcon } from "../../Components/common/GenderIcon";

import {
  teamAName,
  teamBName
} from "../../utils/matchDisplay";

import { initials } from "../../utils/initials";

import {
  applyGameWin,
  formatMatchScore,
  isGameWon,
  isSetWon,
  isTiebreak,
  isTiebreakWon
} from "../../utils/tennisScoring";

import {
  computePointStats,
  pointWinner
} from "../../utils/pointStats";

import {
  createPoint,
  deletePoint,
  getMatchPoints,
  toCreatePointData
} from "../../services/pointService";

import {
  getMatch as getMatchApi,
  updateMatch as updateMatchApi
} from "../../services/matchService";

import type {
  LiveState
} from "../../services/matchService";

import {
  getPlayer as getPlayerApi
} from "../../services/playerService";

import {
  createNote
} from "../../services/noteService";

import {
  adaptBackendMatch,
  adaptBackendPlayer
} from "../../utils/backendMatch";

import type {
  PointData,
  Side
} from "../../types";

import "./LiveMatchPage.css";


export type { PointData };


interface GamePoints {
  a: number;
  b: number;
}


const quickFeedbackOptions = [
  "Great first serve",
  "Stay aggressive",
  "Move your feet",
  "Play cross-court",
  "Attack the second serve",
  "Reset after the point",
  "Keep the rally deep",
  "Watch the opponent's pattern"
] as const;


const zeroGame: GamePoints = {
  a: 0,
  b: 0
};


const oppositeSide = (
  side: Side
): Side =>
  side === "A"
    ? "B"
    : "A";


// One-line summary of the most recently recorded point, from the tracked
// player's point of view.
const describeLastPoint = (
  point: PointData,
  playerName: string,
  opponentName: string
) => {
  const server =
    (point.server ?? "A") === "A" ? playerName : opponentName;

  let text = `${server} served · ${point.serveOutcome}`;

  if (point.rallyOutcome) {
    text += ` → Rally ${point.rallyOutcome.toLowerCase()}`;
  }

  if (point.rallyLength) {
    text += ` → ${point.rallyLength} shots`;
  }

  return text;
};


type FormResult = "W" | "L";


// The player / opponent card flanking the point buttons: circular avatar,
// name, age and a recent-form strip. `side` sets the accent edge (purple for
// the tracked player, clay for the opponent).
const Identity = ({
  name,
  age,
  sex,
  handedness,
  photo,
  form,
  side
}: {
  name: string;
  age?: number;
  sex?: string;
  handedness?: string;
  photo?: string;
  form: FormResult[];
  side: "player" | "opponent";
}) => (
  <div className={`lm-id lm-id-${side}`}>
    <div className="lm-id-avatar">
      {photo
        ? <img src={photo} alt="" />
        : <span>{initials(name) || "?"}</span>}
    </div>

    <div>
      <div className="lm-id-name">{name}</div>
      <div className="lm-id-meta">
        <span>{typeof age === "number" ? `Age ${age}` : "Age —"}</span>
        <GenderIcon sex={sex} size={20} />
        {handedness && <span>{handedness === 'Right' ? 'Right-handed' : handedness === 'Left' ? 'Left-handed' : handedness}</span>}
      </div>
    </div>

    <div className="lm-id-form-group">
      <span className="lm-id-form-label">Recent form</span>
      {form.length
        ? (
            <div className="lm-id-form">
              {form.map((result, index) => (
                <span
                  key={index}
                  className={`lm-form-pip ${result === "W" ? "win" : "loss"}`}
                >
                  {result}
                </span>
              ))}
            </div>
          )
        : <span className="lm-form-empty">No recent form</span>}
    </div>
  </div>
);


interface Snapshot {
  backendPointId: number;

  gamePoints: GamePoints;

  matchState:
    ReturnType<
      typeof applyGameWin
    >["state"];

  aces: number;

  doubleFaults: number;

  pointLog: PointData[];

  currentServer: Side;

  serverPointsThisTurn:
    0 | 1;

  serveAttempt:
    1 | 2;
}


const serializeLiveState = (
  state: Snapshot["matchState"],
  gamePoints: GamePoints,
  aces: number,
  doubleFaults: number,
  pointLog: PointData[],
  currentServer: Side,
  serverPointsThisTurn: 0 | 1,
  serveAttempt: 1 | 2
): LiveState => ({
  sets: state.sets,
  winner: state.winner ?? null,
  game_points: gamePoints,
  current_server: currentServer,
  server_points_this_turn:
    serverPointsThisTurn,
  serve_attempt: serveAttempt,
  aces,
  double_faults: doubleFaults,
  point_log: pointLog
});


const LiveMatchPage = () => {

  const { matchId } =
    useParams<{
      matchId: string;
    }>();


  const navigate =
    useNavigate();


  const {
    getMatch,
    getPlayer,
    matches,
    updateMatch,
    upsertMatch,
    upsertPlayer
  } = useData();


  const match =
    matchId
      ? getMatch(matchId)
      : undefined;


  /*
   * A match may not yet exist inside DataContext when
   * this page opens.
   *
   * Load it from FastAPI and seed DataContext.
   */
  const hydratedFor =
    useRef<string | null>(null);


  /*
   * Guard against a reentrant record (a quick double-tap on an outcome
   * button) while the current point is still being saved to the backend.
   */
  const recordingPoint =
    useRef(false);

  const [scoringBusy, setScoringBusy] = useState(false);
  const runScoringAction = async (action: () => Promise<void>) => {
    if (recordingPoint.current) return;
    recordingPoint.current = true;
    setScoringBusy(true);
    try { await action(); }
    finally { recordingPoint.current = false; setScoringBusy(false); }
  };


  const [
    hydrationFailed,
    setHydrationFailed
  ] =
    useState(false);


  useEffect(() => {

    if (!matchId || match) {
      return;
    }


    if (
      hydratedFor.current ===
      matchId
    ) {
      return;
    }


    hydratedFor.current =
      matchId;


    (async () => {

      try {

        const backendMatch =
          await getMatchApi(
            Number(matchId)
          );


        const backendPlayer =
          await getPlayerApi(
            backendMatch.player_id
          );


        upsertPlayer(
          adaptBackendPlayer(
            backendPlayer
          )
        );


        const adaptedMatch =
          adaptBackendMatch(
            backendMatch
          );


        const liveState =
          backendMatch.live_state;


        upsertMatch({
          ...adaptedMatch,

          ...(liveState
            ? {

                state: {
                  sets:
                    liveState.sets ??
                    adaptedMatch.state.sets,

                  winner:
                    liveState.winner ??
                    undefined
                },

                gamePoints:
                  liveState.game_points ??
                  adaptedMatch.gamePoints,

                currentServer:
                  liveState.current_server ??
                  adaptedMatch.currentServer,

                serverPointsThisTurn:
                  liveState
                    .server_points_this_turn ??
                  0,

                serveAttempt:
                  liveState.serve_attempt ??
                  adaptedMatch.serveAttempt,

                stats: {
                  aces:
                    liveState.aces ??
                    adaptedMatch
                      .stats
                      ?.aces ??
                    0,

                  doubleFaults:
                    liveState
                      .double_faults ??
                    adaptedMatch
                      .stats
                      ?.doubleFaults ??
                    0
                },

                pointLog:
                  liveState.point_log ??
                  adaptedMatch.pointLog ??
                  []

              }
            : {})
        });


      } catch (error) {

        console.error(
          "Failed to load match for live scoring:",
          error
        );

        hydratedFor.current =
          null;

        setHydrationFailed(
          true
        );

      }

    })();

  }, [
    matchId,
    match,
    upsertMatch,
    upsertPlayer
  ]);


  const [
    gamePoints,
    setGamePoints
  ] =
    useState<GamePoints>(
      () =>
        match?.gamePoints ??
        zeroGame
    );


  const [
    aces,
    setAces
  ] =
    useState(
      () =>
        match?.stats?.aces ??
        0
    );


  const [
    doubleFaults,
    setDoubleFaults
  ] =
    useState(
      () =>
        match
          ?.stats
          ?.doubleFaults ??
        0
    );


  const [
    lastPoint,
    setLastPoint
  ] =
    useState<
      PointData | null
    >(
      null
    );


  const [
    pointLog,
    setPointLog
  ] =
    useState<PointData[]>(
      () =>
        match?.pointLog ??
        []
    );


  const [
    history,
    setHistory
  ] =
    useState<
      Snapshot[]
    >(
      []
    );


  const [
    currentServer,
    setCurrentServer
  ] =
    useState<Side>(
      () =>
        match
          ?.currentServer ??
        "A"
    );


  /*
   * The "who's serving first?" popup. Only ever relevant before the
   * first point is recorded -- once real points exist (a resumed
   * match, or right after the coach answers) it stays closed and
   * serve alternates by game as normal.
   */
  const [
    serverChoiceMade,
    setServerChoiceMade
  ] =
    useState(false);


  /*
   * Kept for compatibility with the existing
   * LiveState/backend representation.
   *
   * Normal serving is now controlled by games.
   */
  const [
    serverPointsThisTurn,
    setServerPointsThisTurn
  ] =
    useState<
      0 | 1
    >(
      () =>
        match
          ?.serverPointsThisTurn ??
        0
    );


  const [
    serveAttempt,
    setServeAttempt
  ] =
    useState<
      1 | 2
    >(
      () =>
        match
          ?.serveAttempt ??
        1
    );


  /*
   * Restore backend state after asynchronous
   * hydration.
   */
  const restoredFor =
    useRef<string | null>(
      null
    );


  useEffect(() => {

    if (
      !match ||
      restoredFor.current ===
        match.id
    ) {
      return;
    }


    restoredFor.current =
      match.id;


    setGamePoints(
      match.gamePoints ??
      zeroGame
    );


    setAces(
      match.stats?.aces ??
      0
    );


    setDoubleFaults(
      match
        .stats
        ?.doubleFaults ??
      0
    );


    setPointLog(
      match.pointLog ??
      []
    );


    setLastPoint(
      match.pointLog?.[
        match.pointLog.length - 1
      ] ??
      null
    );


    setCurrentServer(
      match.currentServer ??
      "A"
    );


    setServerPointsThisTurn(
      match.serverPointsThisTurn ??
      0
    );


    setServeAttempt(
      match.serveAttempt ??
      1
    );


    /*
     * Undo history is intentionally only stored
     * for the current browser session.
     */
    setHistory([]);

  }, [match]);


  /*
   * Rally outcome picked so far for the point being recorded. Lifted here so
   * PointButtons stays a controlled, stateless grid.
   */
  const [
    pendingRally,
    setPendingRally
  ] =
    useState<
      "WON" | "LOST" | null
    >(
      null
    );


  const [
    quickNotesOpen,
    setQuickNotesOpen
  ] =
    useState(false);


  const [
    savingQuickNote,
    setSavingQuickNote
  ] =
    useState(false);


  if (!match) {

    if (
      hydrationFailed ||
      !matchId
    ) {

      return (
        <Navigate
          to="/matches"
          replace
        />
      );

    }


    return (
      <div className="live-match-page">
        <p>
          Loading match...
        </p>
      </div>
    );

  }


  const playerAName =
    teamAName(
      match,
      getPlayer
    );

  const buildLiveState = (...args: Parameters<typeof serializeLiveState>): LiveState => ({
    ...serializeLiveState(...args),
    opponent_profile: match.opponentProfile,
  });


  const opponentName =
    teamBName(
      match,
      getPlayer
    );


  const isComplete =
    match.status ===
    "completed";


  const currentSet =
    match.state.sets[
      match.state.sets.length -
      1
    ] ?? {
      a: 0,
      b: 0
    };


  const playingTiebreak =
    isTiebreak(
      currentSet
    );


  const setsWonA =
    match.state.sets.filter(
      set =>
        isSetWon(set) ===
        "A"
    ).length;


  const setsWonB =
    match.state.sets.filter(
      set =>
        isSetWon(set) ===
        "B"
    ).length;


  /*
   * PointButtons calls this; the wrapper below adds the in-flight guard and
   * clears the pending rally choice, then delegates to recordPoint.
   */
  const handlePointRecorded =
    async (
      point: PointData
    ) => {

      if (isComplete || recordingPoint.current) {
        return;
      }

      recordingPoint.current = true;
      setScoringBusy(true);
      setPendingRally(null);

      try {
        await recordPoint(point);
      } finally {
        recordingPoint.current = false;
        setScoringBusy(false);
      }
    };


  /*
   * Record one completed tennis point.
   */
  const recordPoint =
    async (
      point: PointData
    ) => {

      if (isComplete) {
        return;
      }


      let createdBackendPoint:
        Awaited<
          ReturnType<
            typeof createPoint
          >
        >;


      /*
       * Point must reach the backend before
       * changing local scoring.
       */
      try {

        createdBackendPoint =
          await createPoint(
            Number(
              match.id
            ),
            toCreatePointData(
              point,
              serveAttempt
            )
          );

      } catch (error) {

        console.error(
          "Failed to save point to database:",
          error
        );

        alert(
          "Could not save point. Please try again."
        );

        return;
      }


      const snapshot:
        Snapshot = {

          backendPointId:
            createdBackendPoint.id,

          gamePoints,

          matchState:
            match.state,

          aces,

          doubleFaults,

          pointLog,

          currentServer,

          serverPointsThisTurn,

          serveAttempt
        };


      const servedByMe =
        (
          point.server ??
          currentServer
        ) === "A";


      const newAces =
        servedByMe &&
        point.serveOutcome ===
          "ACE"

          ? aces + 1
          : aces;


      const newDoubleFaults =
        servedByMe &&
        point.serveOutcome ===
          "DOUBLE_FAULT"

          ? doubleFaults + 1
          : doubleFaults;


      const newPointLog = [
        ...pointLog,
        point
      ];


      const stats = {
        aces:
          newAces,

        doubleFaults:
          newDoubleFaults
      };


      const winner =
        pointWinner(
          point
        );


      const updated:
        GamePoints =
          winner ===
          "A"

            ? {
                a:
                  gamePoints.a +
                  1,

                b:
                  gamePoints.b
              }

            : {
                a:
                  gamePoints.a,

                b:
                  gamePoints.b +
                  1
              };


      /*
       * Every completed point starts the next
       * point on first serve.
       */
      const newServeAttempt:
        1 | 2 = 1;


      /*
       * --------------------------------------------------
       * TIEBREAK
       * --------------------------------------------------
       *
       * At 6-6:
       *
       * - points display numerically
       * - first to 7, win by 2
       * - first server serves one point
       * - server then switches every two points
       */
      if (playingTiebreak) {

        const tiebreakWinner =
          isTiebreakWon(
            updated.a,
            updated.b
          );


        /*
         * Determine who served the first point
         * of this tiebreak.
         *
         * This allows correct serving after
         * the tiebreak without adding another
         * backend field.
         */
        const pointsBefore =
          gamePoints.a +
          gamePoints.b;


        const mod =
          pointsBefore % 4;


        const tiebreakFirstServer:
          Side =
            mod === 0 ||
            mod === 3

              ? currentServer
              : oppositeSide(
                  currentServer
                );


        if (!tiebreakWinner) {

          const pointsAfter =
            updated.a +
            updated.b;


          /*
           * Switch after point 1, 3, 5, 7...
           *
           * This creates:
           *
           * 1 point for first server,
           * then blocks of 2.
           */
          const nextServer:
            Side =
              pointsAfter % 2 === 1

                ? oppositeSide(
                    currentServer
                  )

                : currentServer;


          const liveState =
            buildLiveState(
              match.state,
              updated,
              newAces,
              newDoubleFaults,
              newPointLog,
              nextServer,
              0,
              newServeAttempt
            );


          try {

            await updateMatchApi(
              Number(
                match.id
              ),
              {
                status:
                  "LIVE",

                live_state:
                  liveState
              }
            );

          } catch (error) {

            console.error(
              "Failed to persist tiebreak score:",
              error
            );


            try {

              await deletePoint(
                createdBackendPoint.id
              );

            } catch (
              rollbackError
            ) {

              console.error(
                "Failed to roll back point:",
                rollbackError
              );

            }


            alert(
              "Could not save the tiebreak score. The point was not applied."
            );

            return;
          }


          setHistory(
            previous => [
              ...previous,
              snapshot
            ]
          );

          setLastPoint(
            point
          );

          setAces(
            newAces
          );

          setDoubleFaults(
            newDoubleFaults
          );

          setPointLog(
            newPointLog
          );

          setCurrentServer(
            nextServer
          );

          setServerPointsThisTurn(
            0
          );

          setServeAttempt(
            1
          );

          setGamePoints(
            updated
          );


          updateMatch(
            match.id,
            {
              gamePoints:
                updated,

              stats,

              pointLog:
                newPointLog,

              currentServer:
                nextServer,

              serverPointsThisTurn:
                0,

              serveAttempt:
                1
            }
          );


          return;
        }


        /*
         * Tiebreak winner wins the set 7-6.
         */
        const {
          state,
          matchWinner
        } =
          applyGameWin(
            match.state,
            tiebreakWinner,
            match.bestOf ??
            3
          );


        /*
         * The player who received the first
         * tiebreak point serves the first game
         * of the following set.
         */
        const nextServer =
          oppositeSide(
            tiebreakFirstServer
          );


        const liveState =
          buildLiveState(
            state,
            zeroGame,
            newAces,
            newDoubleFaults,
            newPointLog,
            nextServer,
            0,
            1
          );


        try {

          await updateMatchApi(
            Number(
              match.id
            ),
            {
              status:
                matchWinner
                  ? "COMPLETED"
                  : "LIVE",

              live_state:
                liveState
            }
          );

        } catch (error) {

          console.error(
            "Failed to persist tiebreak result:",
            error
          );


          try {

            await deletePoint(
              createdBackendPoint.id
            );

          } catch (
            rollbackError
          ) {

            console.error(
              "Failed to roll back tiebreak point:",
              rollbackError
            );

          }


          alert(
            "Could not save the tiebreak result. The point was not applied."
          );

          return;
        }


        setHistory(
          previous => [
            ...previous,
            snapshot
          ]
        );

        setLastPoint(
          point
        );

        setAces(
          newAces
        );

        setDoubleFaults(
          newDoubleFaults
        );

        setPointLog(
          newPointLog
        );

        setGamePoints(
          zeroGame
        );

        setCurrentServer(
          nextServer
        );

        setServerPointsThisTurn(
          0
        );

        setServeAttempt(
          1
        );


        updateMatch(
          match.id,
          {
            state,

            gamePoints:
              zeroGame,

            stats,

            pointLog:
              newPointLog,

            currentServer:
              nextServer,

            serverPointsThisTurn:
              0,

            serveAttempt:
              1,

            ...(matchWinner
              ? {
                  status:
                    "completed" as const,

                  completedAt:
                    new Date()
                      .toISOString()
                }
              : {})
          }
        );


        if (matchWinner) {

          navigate(
            `/analytics/${match.id}`,
            {
              replace:
                true
            }
          );

        }


        return;
      }


      /*
       * --------------------------------------------------
       * NORMAL GAME
       * --------------------------------------------------
       */
      const gameWinner =
        isGameWon(
          updated.a,
          updated.b
        );


      /*
       * Game continues.
       *
       * IMPORTANT:
       * The server does NOT change between
       * normal points.
       */
      if (!gameWinner) {

        const liveState =
          buildLiveState(
            match.state,
            updated,
            newAces,
            newDoubleFaults,
            newPointLog,
            currentServer,
            0,
            newServeAttempt
          );


        try {

          await updateMatchApi(
            Number(
              match.id
            ),
            {
              status:
                "LIVE",

              live_state:
                liveState
            }
          );

        } catch (error) {

          console.error(
            "Failed to persist live score:",
            error
          );


          try {

            await deletePoint(
              createdBackendPoint.id
            );

          } catch (
            rollbackError
          ) {

            console.error(
              "Failed to roll back point after live-state failure:",
              rollbackError
            );

          }


          alert(
            "Could not save the live score. The point was not applied."
          );

          return;
        }


        setHistory(
          previous => [
            ...previous,
            snapshot
          ]
        );

        setLastPoint(
          point
        );

        setAces(
          newAces
        );

        setDoubleFaults(
          newDoubleFaults
        );

        setPointLog(
          newPointLog
        );

        setCurrentServer(
          currentServer
        );

        setServerPointsThisTurn(
          0
        );

        setServeAttempt(
          1
        );

        setGamePoints(
          updated
        );


        updateMatch(
          match.id,
          {
            gamePoints:
              updated,

            stats,

            pointLog:
              newPointLog,

            currentServer,

            serverPointsThisTurn:
              0,

            serveAttempt:
              1
          }
        );


        return;
      }


      /*
       * --------------------------------------------------
       * NORMAL GAME WON
       * --------------------------------------------------
       *
       * Server changes only now.
       */
      const {
        state,
        matchWinner
      } =
        applyGameWin(
          match.state,
          gameWinner,
          match.bestOf ??
          3
        );


      const nextServer =
        oppositeSide(
          currentServer
        );


      const liveState =
        buildLiveState(
          state,
          zeroGame,
          newAces,
          newDoubleFaults,
          newPointLog,
          nextServer,
          0,
          1
        );


      try {

        await updateMatchApi(
          Number(
            match.id
          ),
          {
            status:
              matchWinner
                ? "COMPLETED"
                : "LIVE",

            live_state:
              liveState
          }
        );

      } catch (error) {

        console.error(
          "Failed to persist game/set state:",
          error
        );


        try {

          await deletePoint(
            createdBackendPoint.id
          );

        } catch (
          rollbackError
        ) {

          console.error(
            "Failed to roll back point after game-state failure:",
            rollbackError
          );

        }


        alert(
          "Could not save the updated game/set score. The point was not applied."
        );

        return;
      }


      setHistory(
        previous => [
          ...previous,
          snapshot
        ]
      );

      setLastPoint(
        point
      );

      setAces(
        newAces
      );

      setDoubleFaults(
        newDoubleFaults
      );

      setPointLog(
        newPointLog
      );

      setGamePoints(
        zeroGame
      );

      setCurrentServer(
        nextServer
      );

      setServerPointsThisTurn(
        0
      );

      setServeAttempt(
        1
      );


      updateMatch(
        match.id,
        {
          state,

          gamePoints:
            zeroGame,

          stats,

          pointLog:
            newPointLog,

          currentServer:
            nextServer,

          serverPointsThisTurn:
            0,

          serveAttempt:
            1,

          ...(matchWinner
            ? {
                status:
                  "completed" as const,

                completedAt:
                  new Date()
                    .toISOString()
              }
            : {})
        }
      );


      if (matchWinner) {

        navigate(
          `/analytics/${match.id}`,
          {
            replace:
              true
          }
        );

      }

    };


  /*
   * First serve fault.
   *
   * No point is created until the rally or
   * double fault actually finishes the point.
   */
  const handleFault =
    async () => {

      if (
        isComplete ||
        serveAttempt === 2
      ) {
        return;
      }


      setPendingRally(null);


      const liveState =
        buildLiveState(
          match.state,
          gamePoints,
          aces,
          doubleFaults,
          pointLog,
          currentServer,
          serverPointsThisTurn,
          2
        );


      try {

        await updateMatchApi(
          Number(
            match.id
          ),
          {
            status:
              "LIVE",

            live_state:
              liveState
          }
        );

      } catch (error) {

        console.error(
          "Failed to persist second-serve state:",
          error
        );

        alert(
          "Could not save the serve state. Please try again."
        );

        return;
      }


      setServeAttempt(
        2
      );


      updateMatch(
        match.id,
        {
          serveAttempt:
            2
        }
      );

    };


  /*
   * Undo restores the exact score/state from
   * immediately before the last point.
   */
  const handleUndo =
    async () => {

      const last =
        history[
          history.length - 1
        ];


      if (!last) {
        return;
      }


      setPendingRally(null);


      const restoredLiveState =
        buildLiveState(
          last.matchState,
          last.gamePoints,
          last.aces,
          last.doubleFaults,
          last.pointLog,
          last.currentServer,
          last.serverPointsThisTurn,
          last.serveAttempt
        );


      const currentLiveState =
        buildLiveState(
          match.state,
          gamePoints,
          aces,
          doubleFaults,
          pointLog,
          currentServer,
          serverPointsThisTurn,
          serveAttempt
        );


      try {

        /*
         * Restore score first.
         */
        await updateMatchApi(
          Number(
            match.id
          ),
          {
            status:
              "LIVE",

            live_state:
              restoredLiveState
          }
        );


        try {

          await deletePoint(
            last.backendPointId
          );

        } catch (deleteError) {

          /*
           * If point deletion fails, put the
           * current score back.
           */
          try {

            await updateMatchApi(
              Number(
                match.id
              ),
              {
                status:
                  "LIVE",

                live_state:
                  currentLiveState
              }
            );

          } catch (
            rollbackError
          ) {

            console.error(
              "Failed to roll back live state after Undo failure:",
              rollbackError
            );

          }


          throw deleteError;
        }


      } catch (error) {

        console.error(
          "Failed to undo point:",
          error
        );

        alert(
          "Could not undo the point. Please try again."
        );

        return;
      }


      setHistory(
        previous =>
          previous.slice(
            0,
            -1
          )
      );


      setGamePoints(
        last.gamePoints
      );


      setAces(
        last.aces
      );


      setDoubleFaults(
        last.doubleFaults
      );


      setPointLog(
        last.pointLog
      );


      setCurrentServer(
        last.currentServer
      );


      setServerPointsThisTurn(
        last.serverPointsThisTurn
      );


      setServeAttempt(
        last.serveAttempt
      );


      setLastPoint(
        last.pointLog[
          last.pointLog.length -
          1
        ] ??
        null
      );


      updateMatch(
        match.id,
        {
          state:
            last.matchState,

          gamePoints:
            last.gamePoints,

          status:
            "in_progress",

          completedAt:
            undefined,

          stats: {
            aces:
              last.aces,

            doubleFaults:
              last.doubleFaults
          },

          pointLog:
            last.pointLog,

          currentServer:
            last.currentServer,

          serverPointsThisTurn:
            last.serverPointsThisTurn,

          serveAttempt:
            last.serveAttempt
        }
      );

    };


  const handleEndMatch =
    async () => {

      const confirmed =
        window.confirm(
          "Are you sure you want to end this match?"
        );


      if (!confirmed) {
        return;
      }


      /*
       * Only completed sets count.
       */
      const completedSets =
        match.state.sets
          .map(isSetWon)
          .filter(
            (
              winner
            ): winner is Side =>
              winner !== null
          );


      const manualSetsWon = {
        A:
          completedSets.filter(
            winner =>
              winner === "A"
          ).length,

        B:
          completedSets.filter(
            winner =>
              winner === "B"
          ).length
      };


      if (
        manualSetsWon.A ===
        manualSetsWon.B
      ) {

        alert(
          "The completed sets are tied. Keep playing until one side is ahead before ending the match."
        );

        return;
      }


      const winner: Side =
        manualSetsWon.A >
        manualSetsWon.B

          ? "A"
          : "B";


      const finalState = {
        ...match.state,
        winner
      };


      try {

        await updateMatchApi(
          Number(
            match.id
          ),
          {
            status:
              "COMPLETED",

            live_state:
              buildLiveState(
                finalState,
                gamePoints,
                aces,
                doubleFaults,
                pointLog,
                currentServer,
                serverPointsThisTurn,
                serveAttempt
              )
          }
        );

      } catch (error) {

        console.error(
          "Failed to complete match:",
          error
        );

        alert(
          "Could not end the match. Please try again."
        );

        return;
      }


      updateMatch(
        match.id,
        {
          status:
            "completed",

          completedAt:
            new Date()
              .toISOString(),

          state:
            finalState,

          stats: {
            aces,
            doubleFaults
          },

          pointLog,

          currentServer,

          serverPointsThisTurn,

          serveAttempt
        }
      );


      navigate(
        `/analytics/${match.id}`,
        {
          replace:
            true
        }
      );

    };


  /*
   * Cancel the live match and discard all
   * points recorded for it.
   */
  const handleCancelMatch =
    async () => {

      const confirmed =
        window.confirm(
          "Cancel this match? The score and points recorded so far will be discarded and it goes back to Upcoming."
        );


      if (!confirmed) {
        return;
      }


      try {

        await updateMatchApi(
          Number(
            match.id
          ),
          {
            status:
              "SCHEDULED",

            live_state:
              match.opponentProfile ? { opponent_profile: match.opponentProfile } : null
          }
        );


        const existingPoints =
          await getMatchPoints(
            Number(
              match.id
            )
          );


        await Promise.all(
          existingPoints.map(
            point =>
              deletePoint(
                point.id
              )
          )
        );


      } catch (error) {

        console.error(
          "Failed to cancel match:",
          error
        );

        alert(
          "Could not cancel the match. Please try again."
        );

        return;
      }


      updateMatch(
        match.id,
        {
          status:
            "upcoming",

          state: {
            sets: []
          },

          gamePoints:
            zeroGame,

          completedAt:
            undefined,

          stats:
            undefined,

          analytics:
            undefined,

          pointLog:
            [],

          currentServer:
            "A",

          serverPointsThisTurn:
            0,

          serveAttempt:
            1
        }
      );


      navigate(
        "/matches",
        {
          replace:
            true
        }
      );

    };


  /*
   * Identity + recent form for the player / opponent cards. The opponent is
   * often a guest with no roster record, so their card falls back to initials.
   */
  const playerA =
    getPlayer(match.playerAId);

  const opponentPlayer =
    match.playerBId
      ? getPlayer(match.playerBId)
      : undefined;

  const recentForm = (
    playerId: string | undefined
  ): FormResult[] => {

    if (!playerId) {
      return [];
    }

    return matches
      .filter(
        (m) =>
          m.status === "completed" &&
          (m.playerAId === playerId ||
            m.playerBId === playerId)
      )
      .sort(
        (a, b) =>
          new Date(
            a.completedAt ?? a.playedAt
          ).getTime() -
          new Date(
            b.completedAt ?? b.playedAt
          ).getTime()
      )
      .slice(-5)
      .map((m): FormResult => {
        const isA =
          m.playerAId === playerId;

        const won =
          (isA && m.state.winner === "A") ||
          (!isA && m.state.winner === "B");

        return won ? "W" : "L";
      });
  };


  const handleQuickNote =
    async (
      note: string
    ) => {
      if (savingQuickNote) {
        return;
      }

      try {
        setSavingQuickNote(true);

        await createNote({
          player_id: Number(match.playerAId),
          match_id: Number(match.id),
          note,
          category: "quick_feedback"
        });

        setQuickNotesOpen(false);
      } catch (error) {
        console.error("Failed to save quick match note:", error);
        alert("Could not save the quick note. Please try again.");
      } finally {
        setSavingQuickNote(false);
      }
    };

  const playerForm =
    recentForm(match.playerAId);

  const opponentForm =
    match.opponentProfile?.form ?? recentForm(match.playerBId);


  /*
   * Completed match screen.
   */
  if (isComplete) {

    const winnerName =
      match.state.winner ===
      "A"

        ? playerAName
        : opponentName;


    const finalAnalytics =
      match.analytics ??
      computePointStats(
        pointLog
      );


    return (

      <div className="live-match-page">

        <header className="live-match-header">

          <div>

            <h1>
              {playerAName}
              {" vs "}
              {opponentName}
            </h1>

            <p>
              Match complete
            </p>

          </div>

        </header>


        <section className="score-summary">

          <div>

            <p>
              FINAL SCORE
            </p>

            <h2>
              {
                formatMatchScore(
                  match.state
                )
              }
            </h2>

          </div>


          <div>

            <p>
              WINNER
            </p>

            <h2>
              {winnerName}
            </h2>

          </div>

        </section>


        <section
          className="quick-stats"
          style={{
            marginTop:
              "24px"
          }}
        >

          <h3>
            Match analytics
          </h3>


          <div className="stat-row">

            <span className="stat-row-label">
              <img className="stat-row-icon" src="/points.png" alt="" />
              Points played
            </span>

            <strong>
              {
                finalAnalytics
                  .totalPoints
              }
            </strong>

          </div>


          <div className="stat-row">

            <span className="stat-row-label">
              <img className="stat-row-icon" src="/serving.png" alt="" />
              First serve %
            </span>

            <strong>
              {
                finalAnalytics
                  .firstServePercentage
              }%
            </strong>

          </div>


          <div className="stat-row">

            <span>
              First serve points won
            </span>

            <strong>
              {
                finalAnalytics
                  .firstServePointsWonPercentage
              }%
            </strong>

          </div>


          <div className="stat-row">

            <span>
              Second serve points won
            </span>

            <strong>
              {
                finalAnalytics
                  .secondServePointsWonPercentage
              }%
            </strong>

          </div>


          <div className="stat-row">

            <span className="stat-row-label">
              <img className="stat-row-icon" src="/ace.png" alt="" />
              Aces
            </span>

            <strong>
              {
                finalAnalytics
                  .aces
              }
            </strong>

          </div>


          <div className="stat-row">

            <span>
              Double faults
            </span>

            <strong>
              {
                finalAnalytics
                  .doubleFaults
              }
            </strong>

          </div>


          <div className="stat-row">

            <span>
              Rally win %
            </span>

            <strong>
              {
                finalAnalytics
                  .rallyWinPercentage
              }%
            </strong>

          </div>


          <div className="stat-row">

            <span>
              Average rally length
            </span>

            <strong>
              {
                finalAnalytics
                  .averageRallyLength
              }
            </strong>

          </div>

        </section>


        <Link
          className="btn-primary"
          to="/matches"
          style={{
            marginTop:
              "24px",

            display:
              "inline-flex"
          }}
        >
          Back to matches
        </Link>

      </div>

    );

  }


  const liveAnalytics = computePointStats(pointLog);

  /*
    * Live match screen -- full-screen, non-scrolling. Scoreboard across the
    * top, point controls centred beneath it, player card on the left and
    * opponent card on the right.
   */
  const chooseFirstServer = (side: Side) => {
    setCurrentServer(side);
    setServerChoiceMade(true);
  };


  return (

    <div className="lm-root">

      {pointLog.length === 0 && !serverChoiceMade && (

        <div className="lm-serve-modal-backdrop">

          <div className="lm-serve-modal">

            <span className="lm-serve-modal-eyebrow">
              BEFORE YOU START
            </span>

            <h2>
              Who's serving first?
            </h2>

            <p>
              Pick the player who won the toss.
            </p>

            <div className="lm-serve-modal-options">

              <button
                type="button"
                className="lm-serve-modal-option"
                onClick={() => chooseFirstServer("A")}
              >

                <span className="lm-serve-modal-avatar">
                  {playerA?.photo
                    ? <img src={playerA.photo} alt="" />
                    : <span>{initials(playerAName) || "?"}</span>}
                </span>

                {playerAName}

              </button>

              <button
                type="button"
                className="lm-serve-modal-option"
                onClick={() => chooseFirstServer("B")}
              >

                <span className="lm-serve-modal-avatar">
                  {opponentPlayer?.photo
                    ? <img src={opponentPlayer.photo} alt="" />
                    : <span>{initials(opponentName) || "?"}</span>}
                </span>

                {opponentName}

              </button>

            </div>

          </div>

        </div>

      )}

      <header className="lm-topbar">

        <div className="lm-topbar-left">

          <Link className="lm-back-link" to="/matches">‹ <span>Back to Matches</span></Link>

          <span className="lm-live">
            <span className="lm-live-dot" />
            LIVE
          </span>

          <span className="lm-pill">
            {match.format ?? "Singles"}
          </span>

          <span className="lm-pill">
            {match.surface} court
          </span>

          <span className="lm-pill">
            Best of {match.bestOf ?? 3}
          </span>

          {playingTiebreak && (
            <span className="lm-pill">Tiebreak</span>
          )}

          {match.location && (
            <span className="lm-pill">
              {match.location}
            </span>
          )}

        </div>

        <div className="lm-topbar-right">

          <MatchControls
            disabled={scoringBusy}
            onQuickNotes={() => setQuickNotesOpen(true)}
            onCancelMatch={() => void runScoringAction(handleCancelMatch)}
            onEndMatch={() => void runScoringAction(handleEndMatch)}
          />

          <PageHelp />

        </div>

      </header>

      <FirstVisitTutorial
        pageKey="live-match"
        title="Score a match point by point"
        description="Tap what happened on each point -- ace, fault, rally won or lost, then the shot type and rally length. The scoreboard, stats and each player's form update live as you go, right through to match point."
        screenshot="/tutorial/live-match.png"
      />

      {quickNotesOpen && (
        <section className="lm-quick-notes" aria-label="Quick coach notes">
          <div className="lm-quick-notes-header">
            <div>
              <h2>Quick coach note</h2>
              <p>Choose feedback to save for this match.</p>
            </div>

            <button
              type="button"
              className="lm-quick-notes-close"
              aria-label="Close quick notes"
              onClick={() => setQuickNotesOpen(false)}
            >
              ×
            </button>
          </div>

          <div className="lm-quick-notes-grid">
            {quickFeedbackOptions.map((feedback) => (
              <button
                key={feedback}
                type="button"
                className="lm-quick-note-option"
                disabled={savingQuickNote}
                onClick={() => handleQuickNote(feedback)}
              >
                {feedback}
              </button>
            ))}
          </div>
        </section>
      )}


      <div className="lm-scoreboard">
        <ScoreBoard
          setNumber={Math.max(
            1,
            match.state.sets.length
          )}
          playerName={playerAName}
          opponentName={opponentName}
          playerSets={setsWonA}
          opponentSets={setsWonB}
          playerGames={currentSet.a}
          opponentGames={currentSet.b}
          playerPoints={gamePoints.a}
          opponentPoints={gamePoints.b}
          server={currentServer}
          isTiebreak={playingTiebreak}
        />
      </div>


      <div className="lm-arena">

        {/* LEFT -- the tracked player */}
        <Identity
          side="player"
          name={playerAName}
          age={playerA?.age}
          sex={playerA?.sex}
          photo={playerA?.photo}
          form={playerForm}
        />

        {/* CENTRE -- VS strip + the point controls */}
        <div className="lm-mid">

          <div className="lm-vs-row">
            <span className="lm-vs-rule" />
            <span className="lm-vs">VS</span>
            <span className="lm-vs-rule" />
          </div>

          <PointButtons
            disabled={scoringBusy}
            currentServer={currentServer}
            serveAttempt={serveAttempt}
            pendingRally={pendingRally}
            onPendingRally={(outcome) =>
              setPendingRally(outcome)
            }
            onFault={() => void runScoringAction(handleFault)}
            onPointRecorded={handlePointRecorded}
          />

        </div>

        {/* RIGHT -- the opponent */}
        <Identity
          side="opponent"
          name={opponentName}
          age={match.opponentProfile?.age ?? opponentPlayer?.age}
          sex={match.opponentProfile?.sex !== undefined ? match.opponentProfile.sex ?? undefined : opponentPlayer?.sex}
          handedness={match.opponentProfile?.handedness !== undefined ? match.opponentProfile.handedness ?? undefined : opponentPlayer?.handedness}
          photo={opponentPlayer?.photo}
          form={opponentForm}
        />

      </div>


      <footer className="lm-bottom-grid">
        <section className="lm-bottom-card lm-recent-card">
          <div className="lm-bottom-heading">
            <strong>Recent Points</strong>
            <button type="button" className="lm-text-button" onClick={() => void runScoringAction(handleUndo)} disabled={scoringBusy || history.length === 0}>↶ Undo</button>
          </div>
          <div className="lm-point-dots">
            {pointLog.slice(-10).map((point, index) => (
              <span
                key={`${index}-${point.serveOutcome}`}
                className={`lm-point-dot ${pointWinner(point) === "A" ? "won" : "lost"}`}
                title={describeLastPoint(point, playerAName, opponentName)}
              />
            ))}
            {pointLog.length === 0 && <span className="lm-empty-points">No points yet</span>}
          </div>
        </section>

        <section className="lm-bottom-card lm-stats-card">
          <strong>Match Stats</strong>
          <div className="lm-stat-strip">
            <div><b>{aces}</b><span>Aces</span></div>
            <div><b>{doubleFaults}</b><span>Double Faults</span></div>
            <div><b>{liveAnalytics.firstServePercentage}%</b><span>1st Serve In</span></div>
            <div><b>{liveAnalytics.rallyWinPercentage}%</b><span>Rally Win %</span></div>
          </div>
        </section>

        <section className="lm-bottom-card lm-game-card">
          <strong>Current Game</strong>
          <span>Game Points</span>
          <b>{playingTiebreak ? `${gamePoints.a} - ${gamePoints.b}` : `${gamePoints.a} - ${gamePoints.b}`}</b>
        </section>
      </footer>
    </div>
  );
};
export default LiveMatchPage;
