import { useEffect, useState } from "react";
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

import "./MatchPage.css";


function MatchesPage() {

    const navigate = useNavigate();

    const [matches, setMatches] = useState<Match[]>([]);
    const [players, setPlayers] = useState<Player[]>([]);
    const [selectedFilter, setSelectedFilter] = useState("All Matches");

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

                setMatches(matchData);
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

            return matches.filter(
                match => match.status === "SCHEDULED"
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

        if (
            selectedFilter === "Wins" ||
            selectedFilter === "Losses"
        ) {

            return [];

        }

        return matches;
    }


    function viewMatchAnalytics(matchId: number) {

        navigate(`/analytics/${matchId}`);

    }


    function createMatch() {

        navigate("/create-match");

    }


    // Starts an upcoming match straight from its card, instead of clicking
    // through to a separate "Start match" screen.
    async function startMatch(match: Match) {

        // Only one match can be live at a time -- refuse to start another
        // while one is still in progress.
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

        } catch (err) {

            console.error(err);
            setError("Could not start match.");

        } finally {

            setStartingId(null);

        }

    }


    const filteredMatches = getFilteredMatches();

    // Used to disable every other "Start" button once one match is live.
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
                        onOpenAnalytics={
                            viewMatchAnalytics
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

    onOpenAnalytics:
        (matchId: number) => void;

    onStart:
        (match: Match) => void;

    starting: boolean;

    // True when some other match is already live, so this card's
    // Start button should be disabled.
    blocked: boolean;

}


function MatchCard({
    match,
    playerName,
    onOpenAnalytics,
    onStart,
    starting,
    blocked
}: MatchCardProps) {

    const isCompleted =
        match.status === "COMPLETED";

    const isUpcoming =
        match.status === "SCHEDULED";

    const isLive =
        match.status === "LIVE";


    const playerSide = match.partner_name
        ? `${playerName} / ${match.partner_name}`
        : playerName;


    const opponentSide = match.opponent_partner_name
        ? `${match.opponent_name} / ${match.opponent_partner_name}`
        : match.opponent_name;


    return (

        <div
            className={
                isUpcoming
                    ? "match-card match-card-static"
                    : "match-card"
            }
            role={isUpcoming ? undefined : "button"}
            tabIndex={isUpcoming ? undefined : 0}

            onClick={
                isUpcoming
                    ? undefined
                    : () => onOpenAnalytics(match.id)
            }

            onKeyDown={
                isUpcoming
                    ? undefined
                    : event => {

                        if (
                            event.key === "Enter" ||
                            event.key === " "
                        ) {

                            event.preventDefault();

                            onOpenAnalytics(match.id);

                        }

                    }
            }
        >

            <div className="match-body">

                <div className="match-matchup">

                    <span className="match-side match-player">
                        {playerSide}
                    </span>

                    <span className="match-vs">
                        vs
                    </span>

                    <span className="match-side match-opponent">
                        {opponentSide}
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
                        isUpcoming
                            ? "result upcoming"
                            : isCompleted
                                ? "result win"
                                : "result live"
                    }
                >

                    {
                        isUpcoming
                            ? "UPCOMING"
                            : isCompleted
                                ? "COMPLETED"
                                : isLive
                                    ? "LIVE"
                                    : match.status
                    }

                </span>

            </div>


            <div
                className={
                    isUpcoming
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
