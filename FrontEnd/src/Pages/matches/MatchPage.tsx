import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getMatches,
    updateMatch,
    type Match
} from "../../services/matchService";

import {
    getPlayers,
    type Player
} from "../../services/playerService";

import {
    getOpponentSticker
} from "../../utils/opponentSticker";

import "./MatchPage.css";


function hasMatchDatePassed(match: Match): boolean {
    if (match.status !== "SCHEDULED" || !match.match_date) {
        return false;
    }

    return new Date(
        `${match.match_date}T${match.start_time || "23:59:59"}`
    ).getTime() < Date.now();
}


function MatchesPage() {

    const navigate = useNavigate();

    const [matches, setMatches] = useState<Match[]>([]);
    const [players, setPlayers] = useState<Player[]>([]);
    const [selectedFilter, setSelectedFilter] = useState("All Matches");

    // Who won each completed match, read straight off the backend's persisted
    // live_state (the match row itself doesn't carry a winner column).
    const outcomeById = useMemo(() => {
        const map = new Map<string, "win" | "loss">();

        for (const match of matches) {
            const winner = match.live_state?.winner;

            if (winner === "A" || winner === "B") {
                map.set(String(match.id), winner === "A" ? "win" : "loss");
            }
        }

        return map;
    }, [matches]);

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [startingId, setStartingId] = useState<number | null>(null);


    useEffect(() => {

        async function loadData() {

            try {

                const [matchData, playerData] =
                    await Promise.all([
                        getMatches(),
                        getPlayers()
                    ]);

                const overdueMatches = matchData.filter(
                    hasMatchDatePassed
                );

                const cancelledMatches =
                    await Promise.all(
                        overdueMatches.map(match =>
                            updateMatch(match.id, {
                                status: "CANCELLED",
                            })
                        )
                    );

                const cancelledById = new Map(
                    cancelledMatches.map(match => [match.id, match])
                );

                setMatches(
                    matchData.map(match =>
                        cancelledById.get(match.id) ?? match
                    )
                );
                setPlayers(playerData);

            } catch (err) {

                console.error(err);
                setError("Could not load matches.");

            } finally {

                setLoading(false);

            }
        }

        loadData();

    }, []);


    function getPlayerName(playerId: number) {

        const player = players.find(
            player => player.id === playerId
        );

        if (!player) {
            return "Unknown Player";
        }

        return `${player.first_name} ${player.last_name}`;
    }


    function getFilteredMatches(): Match[] {

        if (selectedFilter === "Upcoming") {

            return matches
                .filter(
                    match => match.status === "SCHEDULED"
                )
                .sort((first, second) => {
                    if (!first.match_date) return 1;
                    if (!second.match_date) return -1;

                    const firstDate = new Date(
                        `${first.match_date}T${first.start_time || "00:00:00"}`
                    ).getTime();
                    const secondDate = new Date(
                        `${second.match_date}T${second.start_time || "00:00:00"}`
                    ).getTime();

                    return firstDate - secondDate;
                });

        }

        if (selectedFilter === "Cancelled") {

            return matches.filter(
                match => match.status === "CANCELLED"
            );

        }

        if (selectedFilter === "Recent") {

            return matches
                .slice()
                .sort((a, b) => {
                    if (!a.match_date) return 1;
                    if (!b.match_date) return -1;
                    return a.match_date < b.match_date ? 1 : -1;
                });

        }

        if (selectedFilter === "Wins") {

            return matches.filter(
                match =>
                    match.status === "COMPLETED" &&
                    outcomeById.get(String(match.id)) === "win"
            );

        }

        if (selectedFilter === "Losses") {

            return matches.filter(
                match =>
                    match.status === "COMPLETED" &&
                    outcomeById.get(String(match.id)) === "loss"
            );

        }

        return matches;
    }


    function viewMatchAnalytics(matchId: number) {

        navigate(`/analytics/${matchId}`);

    }


    function openLiveMatch(matchId: number) {

        navigate(`/match/${matchId}/live`);

    }


    function createMatch() {

        navigate("/create-match");

    }


    // Starts an upcoming match straight from its card and drops the coach
    // into live scoring -- no separate "Start match" screen in between.
    async function startMatch(match: Match) {

        // Only one match can be live at a time.
        const alreadyLive = matches.find(
            other =>
                other.status === "LIVE" &&
                other.id !== match.id
        );

        if (alreadyLive) {

            setError(
                "Another match is already live. End it before starting a new one."
            );

            return;

        }

        try {

            setError("");
            setStartingId(match.id);

            const updated = await updateMatch(match.id, {
                status: "LIVE",
            });

            setMatches(current =>
                current.map(m =>
                    m.id === updated.id ? updated : m
                )
            );

            navigate(`/match/${updated.id}/live`);

        } catch (err) {

            console.error(err);
            setError("Could not start match.");

        } finally {

            setStartingId(null);

        }

    }


    const filteredMatches = getFilteredMatches();

    // Once a match is live, every other "Start" button is disabled.
    const hasLiveMatch = matches.some(
        match => match.status === "LIVE"
    );


    if (loading) {

        return (
            <div className="matches-page">
                <p>Loading matches...</p>
            </div>
        );

    }


    return (

        <div className="matches-page">

            <div className="matches-header">

                <div>

                    <h1>
                        Matches
                    </h1>

                    <p>
                        View and manage your players' match history.
                    </p>

                </div>


                <button
                    className="create-match-button"
                    onClick={createMatch}
                >
                    + Create Match
                </button>

            </div>


            <div className="filters">

                <div className="filter-tabs">

                    {[
                        "All Matches",
                        "Recent",
                        "Upcoming",
                        "Cancelled",
                        "Wins",
                        "Losses"
                    ].map(filter => (

                        <button
                            key={filter}
                            className={
                                selectedFilter === filter
                                    ? "filter active"
                                    : "filter"
                            }
                            onClick={() =>
                                setSelectedFilter(filter)
                            }
                        >
                            {filter}
                        </button>

                    ))}

                </div>

            </div>


            <h2 className="section-title">
                Recent Match List
            </h2>


            {error && (

                <p className="empty-state">
                    {error}
                </p>

            )}


            {players.length === 0 && !error && (

                <p className="empty-state">
                    Add players on the Players page before creating a match.
                </p>

            )}


            <div className="matches-grid">

                {filteredMatches.map(match => (

                    <MatchCard
                        key={match.id}
                        match={match}
                        playerName={
                            getPlayerName(match.player_id)
                        }
                        playerPhoto={
                            players.find(player => player.id === match.player_id)?.photo ?? undefined
                        }
                        outcome={
                            outcomeById.get(String(match.id))
                        }
                        onOpenAnalytics={
                            viewMatchAnalytics
                        }
                        onOpenLive={
                            openLiveMatch
                        }
                        onStart={
                            startMatch
                        }
                        starting={
                            startingId === match.id
                        }
                        blocked={
                            hasLiveMatch
                        }
                    />

                ))}

            </div>


            {filteredMatches.length === 0 && !error && (

                <p className="empty-state">
                    No matches found.
                </p>

            )}

        </div>

    );
}


interface MatchCardProps {

    match: Match;

    playerName: string;

    playerPhoto?: string;

    // Win/loss for a completed match, resolved from the local store. Undefined
    // when the backend match has no local score data.
    outcome?: "win" | "loss";

    onOpenAnalytics:
        (matchId: number) => void;

    onOpenLive:
        (matchId: number) => void;

    onStart:
        (match: Match) => void;

    starting: boolean;

    // True when another match is already live, disabling this card's
    // Start button.
    blocked: boolean;

}


function MatchCard({
    match,
    playerName,
    playerPhoto,
    outcome,
    onOpenAnalytics,
    onOpenLive,
    onStart,
    starting,
    blocked
}: MatchCardProps) {

    const isCompleted =
        match.status === "COMPLETED";

    const isUpcoming =
        match.status === "SCHEDULED";

    const isCancelled =
        match.status === "CANCELLED";

    const isLive =
        match.status === "LIVE";


    // A live match card resumes live scoring; a finished one opens its
    // analytics. Upcoming cards aren't clickable (only their Start button is).
    const openCard = isUpcoming || isCancelled
        ? undefined
        : isLive
            ? () => onOpenLive(match.id)
            : () => onOpenAnalytics(match.id);


    const playerSide = match.partner_name
        ? `${playerName} / ${match.partner_name}`
        : playerName;


    const opponentSide = match.opponent_partner_name
        ? `${match.opponent_name} / ${match.opponent_partner_name}`
        : match.opponent_name;


    return (

        <div
            className={
                isCancelled
                    ? "match-card match-card-static match-card-cancelled"
                    : isUpcoming
                    ? "match-card match-card-static"
                    : "match-card"
            }
            role={openCard ? "button" : undefined}
            tabIndex={openCard ? 0 : undefined}

            onClick={openCard}

            onKeyDown={
                openCard
                    ? event => {

                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {

                            event.preventDefault();

                            openCard();

                        }

                    }
                    : undefined
            }
        >

            <div className="match-body">

                <div className="match-matchup">

                    <span className="match-side match-player">
                        <span className="match-player-portrait">
                            {playerPhoto ? (
                                <img
                                    src={playerPhoto}
                                    alt=""
                                />
                            ) : (
                                <span>
                                    {playerName.charAt(0)}
                                </span>
                            )}
                        </span>
                        <span>{playerSide}</span>
                    </span>

                    <span className="match-vs">
                        vs
                    </span>

                    <span className="match-side match-opponent">
                        <span
                            className="match-opponent-sticker"
                            aria-label="Opponent picture"
                        >
                            {getOpponentSticker(match.id)}
                        </span>
                        <span>{opponentSide}</span>
                    </span>

                </div>


                <div className="match-format-line">

                    {match.match_type}
                    {" · "}
                    {match.court_surface}

                    {match.best_of && (
                        <>
                            {" · "}
                            Best of {match.best_of}
                        </>
                    )}

                </div>


                {match.location && (

                    <div className="match-format-line">
                        {match.location}
                    </div>

                )}


                <span
                    className={
                        isCancelled
                            ? "result cancelled"
                            : isUpcoming
                            ? "result upcoming"
                            : isCompleted
                                ? outcome === "loss"
                                    ? "result loss"
                                    : "result win"
                                : "result live"
                    }
                >

                    {
                        isCancelled
                            ? "CANCELLED"
                            : isUpcoming
                            ? "UPCOMING"
                            : isCompleted
                                ? outcome === "win"
                                    ? "WIN"
                                    : outcome === "loss"
                                        ? "LOSS"
                                        : "COMPLETED"
                                : isLive
                                    ? "LIVE"
                                    : match.status
                    }

                </span>

            </div>


            <div
                className={
                    isCancelled || isUpcoming
                        ? "match-footer match-footer-upcoming"
                        : "match-footer"
                }
            >

                <span className="match-date">

                    {
                        match.match_date
                            ? new Date(
                                `${match.match_date}T00:00:00`
                            ).toLocaleDateString()
                            : "No date"
                    }

                    {match.start_time && (
                        <>
                            {" · "}
                            {match.start_time.slice(0, 5)}
                        </>
                    )}

                </span>

                {isUpcoming && (

                    <button
                        className="match-start-button"
                        disabled={starting || blocked}
                        title={
                            blocked
                                ? "Another match is already live"
                                : undefined
                        }
                        onClick={event => {
                            event.stopPropagation();
                            onStart(match);
                        }}
                    >
                        {starting ? "Starting..." : "▶ Start"}
                    </button>

                )}

            </div>

        </div>

    );

}


export default MatchesPage;
