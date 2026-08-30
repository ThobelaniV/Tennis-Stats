import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
    getMatches,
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
    const [selectedFilter, setSelectedFilter] = useState("Live");

    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");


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

        if (selectedFilter === "Live") {

            return matches.filter(
                match => match.status === "LIVE" || match.status === "IN_PROGRESS"
            );

        }

        if (selectedFilter === "Fixtures") {
=======
        if (selectedFilter === "Upcoming") {
>>>>>>> 26b0101b04a9ccc22116c873195d7c169bc379fb
=======
>>>>>>> 26a0590fbbdc3a183a21a2fff515040cde5424fc

            return matches.filter(
                match => match.status === "SCHEDULED"
            );

        }

        if (selectedFilter === "Results") {

            return matches.filter(
                match => match.status === "COMPLETED"
            );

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


    const filteredMatches = getFilteredMatches();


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
                        "Live",
                        "Fixtures",
                        "Results",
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
                Match List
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

}


function MatchCard({
    match,
    playerName,
    onOpenAnalytics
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
            className="match-card"
            role="button"
            tabIndex={0}

            onClick={() =>
                onOpenAnalytics(match.id)
            }

            onKeyDown={event => {

                if (
                    event.key === "Enter" ||
                    event.key === " "
                ) {

                    event.preventDefault();

                    onOpenAnalytics(match.id);

                }

            }}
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


            <div className="match-footer">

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

            </div>

        </div>

    );

}


export default MatchesPage;