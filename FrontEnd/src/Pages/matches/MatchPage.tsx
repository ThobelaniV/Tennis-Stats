import { useState } from "react";
import { useNavigate } from "react-router-dom";

import type { Match } from "../../types";
import { useData } from "../../context/DataContext";
import { teamAName, teamBName } from "../../utils/matchDisplay";
import { formatMatchScore } from "../../utils/tennisScoring";

import "./MatchPage.css";


function MatchesPage() {

    const navigate = useNavigate();

    // Reads from the same central store the Create Match and Players pages write
    // to, so a match created there shows up here immediately -- no separate service.
    const { matches, players, getPlayer, updateMatch } = useData();

    const [selectedFilter, setSelectedFilter] =
        useState("All Matches");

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

        return filtered;
    }

    // Clicking a completed match card jumps straight to its analytics; an
    // upcoming/in-progress match has no recorded points yet, so it opens the
    // live scoring page instead (to start or continue the match).
    function openMatch(match: Match) {

        navigate(
            match.status === "completed"
                ? `/analytics/${match.id}`
                : `/match/${match.id}/live`
        );
    }

    function createMatch() {

        navigate("/create-match");
    }

    // Starts an upcoming match straight from its card, skipping the "Start
    // match" screen -- goes right into live scoring.
    function startMatch(match: Match) {

        updateMatch(match.id, { status: "in_progress" });

        navigate(
            `/match/${match.id}/live`
        );
    }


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
                                setSelectedFilter(
                                    filter
                                )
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
                            playerAName={teamAName(match, getPlayer)}
                            playerBName={teamBName(match, getPlayer)}
                            onOpen={
                                openMatch
                            }
                            onStart={
                                startMatch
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

    onOpen:
        (match: Match) => void;

    onStart:
        (match: Match) => void;
}


function MatchCard({
    match,
    playerAName,
    playerBName,
    onOpen,
    onStart
}: MatchCardProps) {

    const isCompleted = match.status === "completed";
    const isUpcoming = match.status === "upcoming";
    const won = isCompleted && match.state.winner === "A";

    return (

        <div
            className={
                isUpcoming
                    ? "match-card match-card-static"
                    : "match-card"
            }
            role={isUpcoming ? undefined : "button"}
            tabIndex={isUpcoming ? undefined : 0}
            onClick={isUpcoming ? undefined : () => onOpen(match)}
            onKeyDown={
                isUpcoming
                    ? undefined
                    : event => {
                        if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            onOpen(match);
                        }
                    }
            }
        >

            <div className="match-body">

                <div className="match-matchup">

                    <span className="match-side match-player">
                        {playerAName}
                    </span>

                    <span className="match-vs">
                        vs
                    </span>

                    <span className="match-side match-opponent">
                        {playerBName}
                    </span>

                </div>

                <div className="match-format-line">
                    {match.format ?? "Singles"} · Best of {match.bestOf ?? 3}
                </div>

                <div className="match-score">
                    {formatMatchScore(match.state)}
                </div>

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


            <div
                className={
                    isUpcoming
                        ? "match-footer match-footer-upcoming"
                        : "match-footer"
                }
            >

                <span className="match-date">
                    {new Date(match.playedAt).toLocaleDateString()}
                </span>

                {isUpcoming && (

                    <button
                        className="match-start-button"
                        onClick={event => {
                            event.stopPropagation();
                            onStart(match);
                        }}
                    >
                        ▶ Start
                    </button>

                )}

            </div>

        </div>
    );
}


export default MatchesPage;
