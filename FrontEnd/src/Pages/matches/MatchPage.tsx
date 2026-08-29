import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { Match } from "../../types";
import { useData } from "../../context/DataContext";
import { fullName } from "../../utils/playerName";
import { playerBName } from "../../utils/matchDisplay";
import { formatMatchScore } from "../../utils/tennisScoring";

import "./MatchPage.css";


function MatchesPage() {

    const navigate = useNavigate();

    // Reads from the same central store the Create Match and Players pages write
    // to, so a match created there shows up here immediately -- no separate service.
    const { matches, players, getPlayer } = useData();

    const [selectedFilter, setSelectedFilter] =
        useState("All Matches");

    const [selectedPlayerId, setSelectedPlayerId] =
        useState("All Players");

    function getFilteredMatches(): Match[] {

        let filtered = [...matches];


        if (selectedFilter === "Upcoming") {
            filtered = filtered.filter(match => match.status === "upcoming");
        }

        if (selectedFilter === "Recent") {

            filtered = filtered
                .slice()
                .sort((a, b) => (a.playedAt < b.playedAt ? 1 : -1));
        }

        // A match's playerAId is always the roster player being tracked, so a
        // "win" here means player A won.
        if (selectedFilter === "Wins") {

            filtered = filtered.filter(
                match =>
                    match.status === "completed" &&
                    match.state.winner === "A"
            );
        }

        if (selectedFilter === "Losses") {

            filtered = filtered.filter(
                match =>
                    match.status === "completed" &&
                    match.state.winner === "B"
            );
        }


        // Player filter

        if (selectedPlayerId !== "All Players") {

            filtered = filtered.filter(
                match =>
                    match.playerAId ===
                    selectedPlayerId
            );
        }


        return filtered;
    }

    function viewMatch(matchId: string) {

        navigate(
            `/matches/${matchId}`
        );
    }

    function createMatch() {

        navigate("/create-match");
    }


    // Only offer roster players who actually have a match on record, so the
    // filter isn't cluttered with everyone in the roster.
    const trackedPlayerIds = Array.from(new Set(matches.map(match => match.playerAId)));

    const filteredMatches =
        getFilteredMatches();

    return (

        <div className="matches-page">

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
                        "Upcoming",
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
                    value={selectedPlayerId}
                    onChange={event =>
                        setSelectedPlayerId(
                            event.target.value
                        )
                    }
                >

                    <option value="All Players">
                        All Players
                    </option>

                    {trackedPlayerIds.map(playerId => (

                        <option
                            key={playerId}
                            value={playerId}
                        >
                            {fullName(getPlayer(playerId))}
                        </option>

                    ))}

                </select>

            </div>

            <h2 className="section-title">
                Recent Match List
            </h2>

            {players.length === 0 && (

                <p className="empty-state">
                    Add players on the Players page before creating a match.
                </p>

            )}

            <div className="matches-grid">

                {filteredMatches.map(
                    match => (

                        <MatchCard
                            key={match.id}
                            match={match}
                            playerAName={fullName(getPlayer(match.playerAId))}
                            playerBName={playerBName(match, getPlayer)}
                            onView={
                                viewMatch
                            }
                        />

                    )
                )}

            </div>


            {filteredMatches.length === 0 && (

                <p>
                    No matches found.
                </p>

            )}

        </div>
    );
}


interface MatchCardProps {

    match: Match;
    playerAName: string;
    playerBName: string;

    onView:
        (matchId: string) => void;
}


function MatchCard({
    match,
    playerAName,
    playerBName,
    onView
}: MatchCardProps) {

    const isCompleted = match.status === "completed";
    const isUpcoming = match.status === "upcoming";
    const won = isCompleted && match.state.winner === "A";

    return (

        <div className="match-card">

            <div className="match-main">

                <div className="players">

                    <div>
                        {playerAName}
                    </div>

                    <div>
                        {playerBName}
                    </div>

                </div>


                <div className="versus">
                    VS
                </div>


                <div className="score">

                    <div className="score-top">

                        <strong>
                            {formatMatchScore(match.state)}
                        </strong>

                        <span
                            className={
                                isUpcoming
                                    ? "result upcoming"
                                    : !isCompleted
                                        ? "result live"
                                        : won
                                            ? "result win"
                                            : "result loss"
                            }
                        >
                            {isUpcoming ? "UPCOMING" : isCompleted ? (won ? "WIN" : "LOSS") : "LIVE"}
                        </span>

                    </div>

                    {match.tournamentName && (
                        <div className="set-score">
                            {match.tournamentName}
                        </div>
                    )}

                </div>

            </div>


            <div className="match-footer">

                <span>
                    {new Date(match.playedAt).toLocaleDateString()}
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
