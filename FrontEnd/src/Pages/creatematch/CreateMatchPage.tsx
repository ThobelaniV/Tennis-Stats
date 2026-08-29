import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";
import { fullName } from "../../utils/playerName";

import "./CreateMatchPage.css";

// Local shape for the form fields; separate from the central Match type since
// date/time are edited as two plain strings here and combined into `playedAt`
// (an ISO string) only when the match is actually created.
interface MatchFormData {
    playerId: string;
    opponentName: string;
    // Doubles-only: the roster player's partner, and the opponent's partner.
    // Both are free-text, same as opponentName -- doubles partners aren't
    // required to already be on the roster.
    partnerName: string;
    opponentPartnerName: string;
    date: string;
    startTime: string;
    surface: "Hard" | "Clay" | "Grass";
    location: string;
    tournamentName: string;
    tournamentType: string;
    format: "Singles" | "Doubles";
    gameFormat: "Best of 3" | "Best of 5";
}

const emptyFormData: MatchFormData = {
    playerId: "",
    opponentName: "",
    partnerName: "",
    opponentPartnerName: "",
    date: "",
    startTime: "",
    surface: "Hard",
    location: "",
    tournamentName: "",
    tournamentType: "",
    format: "Singles",
    gameFormat: "Best of 3",
};

function CreateMatchPage() {
    const navigate = useNavigate();
    const { user } = useAuth();
    // players/createMatch come from the same central store the Dashboard, Players,
    // and Matches pages all read from -- so a player added on the Players page shows
    // up here, and a match created here shows up everywhere else immediately.
    const { players, createMatch } = useData();

    const [formData, setFormData] =
        useState<MatchFormData>(emptyFormData);

    function handleChange(
        field: keyof MatchFormData,
        value: string
    ) {
        setFormData(
            previous => ({
                ...previous,
                [field]: value
            })
        );
    }

    const selectedPlayer = players.find(player => player.id === formData.playerId);

    function handleCreateMatch() {
        const opponentName = formData.opponentName.trim();
        // A match needs a roster player and an opponent name; silently no-op otherwise,
        // same guard style used on the Players page's add-player form.
        if (!formData.playerId || !opponentName) {
            return;
        }

        const isDoubles = formData.format === "Doubles";

        createMatch({
            playerAId: formData.playerId,
            playerBName: opponentName,
            partnerName: isDoubles ? formData.partnerName.trim() || undefined : undefined,
            opponentPartnerName: isDoubles ? formData.opponentPartnerName.trim() || undefined : undefined,
            surface: formData.surface,
            location: formData.location.trim() || undefined,
            // Falls back to "now" if no date was picked, so the match always has a
            // usable timestamp for sorting/display.
            playedAt: formData.date
                ? new Date(`${formData.date}T${formData.startTime || "00:00"}`).toISOString()
                : new Date().toISOString(),
            startTime: formData.startTime || undefined,
            tournamentName: formData.tournamentName.trim() || undefined,
            tournamentType: formData.tournamentType || undefined,
            format: formData.format,
            bestOf: formData.gameFormat === "Best of 5" ? 5 : 3,
        });

        // The new match now lives in the shared store, so jump to the list that reads it.
        navigate("/matches");
    }

    function cancelMatch() {
        setFormData(emptyFormData);
    }


    return (

        <div className="create-match-page">

            {/* =================================
                TOP BAR
            ================================= */}

            <header className="top-bar">

                <div className="brand">

                    <div className="tennis-icon">
                        ●
                    </div>

                    <strong>
                        MatchPoint
                    </strong>

                    <span className="divider">
                        |
                    </span>

                    <span>
                        Coach: {user?.name ?? "Coach"}
                    </span>

                </div>


                <h1>
                    Create New Match
                </h1>

            </header>


            {/* =================================
                MAIN CONTENT
            ================================= */}

            <main className="match-layout">


                {/* =================================
                    LEFT SIDE
                ================================= */}

                <section className="form-area">


                    {/* PLAYERS */}

                    <div className="form-card">

                        <h2>
                            Players
                        </h2>


                        <div className="form-grid">

                            {/* Match Format -- Doubles expands the fields below from
                                2 players to 4, so both teams' partners can be named. */}

                            <div className="form-field full-width">

                                <label>
                                    Match Format
                                </label>

                                <div className="option-group">

                                    {[
                                        "Singles",
                                        "Doubles"
                                    ].map(
                                        format => (

                                            <button
                                                key={
                                                    format
                                                }
                                                type="button"
                                                className={
                                                    formData.format ===
                                                    format
                                                        ? "option selected"
                                                        : "option"
                                                }
                                                onClick={() =>
                                                    handleChange(
                                                        "format",
                                                        format
                                                    )
                                                }
                                            >
                                                {format}
                                            </button>

                                        )
                                    )}

                                </div>

                            </div>


                            {/* Player -- pulled from the roster (Players page), not hardcoded */}

                            <div className="form-field">

                                <label>
                                    Select Player
                                </label>

                                <select
                                    value={
                                        formData.playerId
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "playerId",
                                                event.target.value
                                            )
                                    }
                                >

                                    <option value="">
                                        Select player
                                    </option>

                                    {players.map(
                                        player => (

                                            <option
                                                key={
                                                    player.id
                                                }
                                                value={
                                                    player.id
                                                }
                                            >
                                                {fullName(player)}
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            {/* Partner -- a free-text teammate, only shown for Doubles */}

                            {formData.format === "Doubles" && (

                                <div className="form-field">

                                    <label>
                                        Partner Name
                                    </label>

                                    <input
                                        type="text"
                                        placeholder="Partner name"
                                        value={
                                            formData.partnerName
                                        }
                                        onChange={
                                            event =>
                                                handleChange(
                                                    "partnerName",
                                                    event.target.value
                                                )
                                        }
                                    />

                                </div>

                            )}


                            {/* Opponent -- a free-text guest, not added to the roster */}

                            <div className="form-field">

                                <label>
                                    {formData.format === "Doubles" ? "Opponent 1 Name" : "Enter Opponent Name"}
                                </label>

                                <input
                                    type="text"
                                    placeholder="Opponent name"
                                    value={
                                        formData.opponentName
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "opponentName",
                                                event.target.value
                                            )
                                    }
                                />

                            </div>


                            {/* Opponent's partner -- a free-text guest, only shown for Doubles */}

                            {formData.format === "Doubles" && (

                                <div className="form-field">

                                    <label>
                                        Opponent 2 Name
                                    </label>

                                    <input
                                        type="text"
                                        placeholder="Second opponent name"
                                        value={
                                            formData.opponentPartnerName
                                        }
                                        onChange={
                                            event =>
                                                handleChange(
                                                    "opponentPartnerName",
                                                    event.target.value
                                                )
                                        }
                                    />

                                </div>

                            )}

                        </div>

                    </div>


                    {/* =================================
                        MATCH DETAILS
                    ================================= */}

                    <div className="form-card">

                        <h2>
                            Match Details
                        </h2>


                        <div className="form-grid">

                            {/* Date */}

                            <div className="form-field">

                                <label>
                                    Date of Match
                                </label>

                                <input
                                    type="date"
                                    value={
                                        formData.date
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "date",
                                                event.target.value
                                            )
                                    }
                                />

                            </div>


                            {/* Time */}

                            <div className="form-field">

                                <label>
                                    Start Time
                                </label>

                                <input
                                    type="time"
                                    value={
                                        formData.startTime
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "startTime",
                                                event.target.value
                                            )
                                    }
                                />

                            </div>


                            {/* Location */}

                            <div className="form-field">

                                <label>
                                    Location
                                </label>

                                <input
                                    type="text"
                                    placeholder="Court or venue"
                                    value={
                                        formData.location
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "location",
                                                event.target.value
                                            )
                                    }
                                />

                            </div>


                            {/* Surface */}

                            <div className="form-field full-width">

                                <label>
                                    Court Surface
                                </label>

                                <div className="option-group">

                                    {[
                                        "Hard",
                                        "Clay",
                                        "Grass"
                                    ].map(
                                        surface => (

                                            <button
                                                key={
                                                    surface
                                                }
                                                type="button"
                                                className={
                                                    formData.surface ===
                                                    surface
                                                        ? "option selected"
                                                        : "option"
                                                }
                                                onClick={() =>
                                                    handleChange(
                                                        "surface",
                                                        surface
                                                    )
                                                }
                                            >
                                                {surface}
                                            </button>

                                        )
                                    )}

                                </div>

                            </div>


                            {/* Tournament */}

                            <div className="form-field">

                                <label>
                                    Tournament Name
                                </label>

                                <input
                                    type="text"
                                    value={
                                        formData.tournamentName
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "tournamentName",
                                                event.target.value
                                            )
                                    }
                                />

                            </div>


                            {/* Tournament Type */}

                            <div className="form-field">

                                <label>
                                    Tournament Type
                                </label>

                                <select
                                    value={
                                        formData.tournamentType
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "tournamentType",
                                                event.target.value
                                            )
                                    }
                                >

                                    <option value="">
                                        Select type
                                    </option>

                                    <option value="Open">
                                        Open
                                    </option>

                                    <option value="Club">
                                        Club
                                    </option>

                                    <option value="School">
                                        School
                                    </option>

                                    <option value="University">
                                        University
                                    </option>

                                </select>

                            </div>


                            {/* Game Format */}

                            <div className="form-field full-width">

                                <label>
                                    Game Format
                                </label>

                                <div className="option-group">

                                    {[
                                        "Best of 3",
                                        "Best of 5"
                                    ].map(
                                        gameFormat => (

                                            <button
                                                key={
                                                    gameFormat
                                                }
                                                type="button"
                                                className={
                                                    formData.gameFormat ===
                                                    gameFormat
                                                        ? "option selected"
                                                        : "option"
                                                }
                                                onClick={() =>
                                                    handleChange(
                                                        "gameFormat",
                                                        gameFormat
                                                    )
                                                }
                                            >
                                                {gameFormat}
                                            </button>

                                        )
                                    )}

                                </div>

                            </div>

                        </div>

                    </div>

                </section>


                {/* =================================
                    SUMMARY
                ================================= */}

                <aside className="summary-card">

                    <h2>
                        Match Setup Summary
                    </h2>

                    <div className="summary-divider"></div>


                    <div className="players-summary">

                        <span>
                            Player:
                        </span>

                        <strong>
                            {selectedPlayer ? fullName(selectedPlayer) : "Select player"}
                            {formData.format === "Doubles" && formData.partnerName &&
                                ` / ${formData.partnerName}`}
                        </strong>


                        <div className="vs">
                            VS
                        </div>


                        <span>
                            Opponent:
                        </span>

                        <strong>
                            {formData.opponentName ||
                                "Opponent"}
                            {formData.format === "Doubles" && formData.opponentPartnerName &&
                                ` / ${formData.opponentPartnerName}`}
                        </strong>

                    </div>


                    <div className="summary-divider"></div>


                    <div className="summary-details">

                        <div>
                            <span>
                                Surface:
                            </span>

                            <strong>
                                {formData.surface}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Location:
                            </span>

                            <strong>
                                {formData.location ||
                                    "—"}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Tournament:
                            </span>

                            <strong>
                                {formData.tournamentName ||
                                    "—"}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Format:
                            </span>

                            <strong>
                                {formData.format}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Game Format:
                            </span>

                            <strong>
                                {formData.gameFormat}
                            </strong>
                        </div>


                        <div>
                            <span>
                                Date:
                            </span>

                            <strong>
                                {formData.date ||
                                    "—"}
                            </strong>
                        </div>

                    </div>


                    {/* ACTIONS */}

                    <div className="summary-actions">

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={
                                cancelMatch
                            }
                        >
                            Cancel
                        </button>

                        <button
                            type="button"
                            className="create-button"
                            onClick={
                                handleCreateMatch
                            }
                        >
                            Create Match
                        </button>

                    </div>

                </aside>

            </main>

        </div>
    );
}

export default CreateMatchPage;
