import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import type { Match } from "../../types/Match";
import MatchService from "../../services/MatchService";

import "./MatchPage.css";


function MatchesPage() {

    const navigate = useNavigate();

    const matchService = new MatchService();
    const [matches, setMatches] =
        useState<Match[]>([]);

    const [selectedFilter, setSelectedFilter] =
        useState("All Matches");

    const [selectedPlayer, setSelectedPlayer] =
        useState("All Players");

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");
    useEffect(() => {

        loadMatches();

    }, []);


    async function loadMatches() {

        try {

            setLoading(true);

            const data =
                await matchService.getMatches();

            setMatches(data);

        } catch (error) {

            console.error(error);

            setError(
                "Unable to load matches."
            );

        } finally {

            setLoading(false);
        }
    }

    function getFilteredMatches(): Match[] {

        let filtered = [...matches];



        if (selectedFilter === "Wins") {

            filtered = filtered.filter(
                match =>
                    match.result === "WIN"
            );
        }

        if (selectedFilter === "Losses") {

            filtered = filtered.filter(
                match =>
                    match.result === "LOSS"
            );
        }


        // Player filter

        if (selectedPlayer !== "All Players") {

            filtered = filtered.filter(
                match =>
                    match.playerName ===
                    selectedPlayer
            );
        }


        return filtered;
    }

    function viewMatch(matchId: number) {

        navigate(
            `/matches/${matchId}`
        );
    }

    function createMatch() {

        navigate("/create-match");
    }


    const players = [
        "All Players",
        ...Array.from(
            new Set(
                matches.map(
                    match =>
                        match.playerName
                )
            )
        )
    ];


    const filteredMatches =
        getFilteredMatches();

    return (

        <div className="matches-page">

            <div className="coach-header">

                <div className="coach-avatar">
                    SM
                </div>

                <div>

                    <div className="coach-label">
                        Coach
                    </div>

                    <div className="coach-name">
                        Sarah Mokoena
                    </div>

                </div>

            </div>


            <div className="matches-header">

                <div>

                    <h1>
                        Matches
                    </h1>

                    <p>
                        View and manage your
                        players' match history.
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
                                setSelectedFilter(
                                    filter
                                )
                            }
                        >
                            {filter}
                        </button>

                    ))}

                </div>


                <select
                    className="player-filter"
                    value={selectedPlayer}
                    onChange={event =>
                        setSelectedPlayer(
                            event.target.value
                        )
                    }
                >

                    {players.map(player => (

                        <option
                            key={player}
                            value={player}
                        >
                            {player}
                        </option>

                    ))}

                </select>

            </div>

            <h2 className="section-title">
                Recent Match List
            </h2>


            {loading && (

                <p>
                    Loading matches...
                </p>

            )}


            {error && (

                <p className="error-message">
                    {error}
                </p>

            )}


            {!loading && !error && (

                <div className="matches-grid">

                    {filteredMatches.map(
                        match => (

                            <MatchCard
                                key={match.id}
                                match={match}
                                onView={
                                    viewMatch
                                }
                            />

                        )
                    )}

                </div>

            )}


            {!loading &&
                !error &&
                filteredMatches.length === 0 && (

                    <p>
                        No matches found.
                    </p>

                )}

        </div>
    );
}


interface MatchCardProps {

    match: Match;

    onView:
        (matchId: number) => void;
}


function MatchCard({
    match,
    onView
}: MatchCardProps) {

    return (

        <div className="match-card">

            <div className="match-main">

                <div className="players">

                    <div>
                        {match.playerName}
                    </div>

                    <div>
                        {match.opponentName}
                    </div>

                </div>


                <div className="versus">
                    VS
                </div>


                <div className="score">

                    <div className="score-top">

                        <strong>
                            {match.score}
                        </strong>

                        <span
                            className={
                                match.result === "WIN"
                                    ? "result win"
                                    : "result loss"
                            }
                        >
                            {match.result}
                        </span>

                    </div>

                    <div className="set-score">
                        {match.sets}
                    </div>

                </div>

            </div>


            <div className="match-footer">

                <span>
                    {match.date}
                </span>

                <button
                    onClick={() =>
                        onView(match.id)
                    }
                >
                    View More
                    <span className="more-icon">
                        ⋯
                    </span>
                </button>

            </div>

        </div>
    );
}


export default MatchesPage;