import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";
import { useData } from "../../context/DataContext";

import {
    getPlayers,
    type Player
} from "../../services/playerService";

import {
    createMatch
} from "../../services/matchService";

import {
    OPPONENT_STICKERS,
    saveOpponentSticker
} from "../../utils/opponentSticker";

import { adaptBackendMatch } from "../../utils/backendMatch";

import { opponentHistoryForPlayer, opponentKey } from "../../utils/opponentHistory";

import PageHelp from "../../routes/PageHelp";
import { FirstVisitTutorial } from "../../Components/common/FirstVisitTutorial";

import "./CreateMatchPage.css";


interface MatchFormData {
    playerId: string;
    opponentName: string;
    opponentSticker: string;
    partnerName: string;
    opponentPartnerName: string;
    date: string;
    startTime: string;
    surface: "Hard" | "Clay" | "Grass";
    location: string;
    format: "Singles" | "Doubles";
    gameFormat: "Best of 3" | "Best of 5";
}


const emptyFormData: MatchFormData = {
    playerId: "",
    opponentName: "",
    opponentSticker: OPPONENT_STICKERS[0],
    partnerName: "",
    opponentPartnerName: "",
    date: "",
    startTime: "",
    surface: "Hard",
    location: "",
    format: "Singles",
    gameFormat: "Best of 3",
};


// Local YYYY-MM-DD for today, used both as the date input's floor and to
// reject a past date on submit (the "min" attribute alone doesn't stop a
// typed-in or otherwise bypassed value).
function todayDateString(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}


function CreateMatchPage() {

    const navigate = useNavigate();
    const { user } = useAuth();
    const { matches, getPlayer, upsertMatch } = useData();

    const [players, setPlayers] = useState<Player[]>([]);

    const [formData, setFormData] =
        useState<MatchFormData>(emptyFormData);

    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");


    useEffect(() => {

        async function loadPlayers() {

            try {

                const data = await getPlayers();

                setPlayers(data);

            } catch (err) {

                console.error(err);

                setError(
                    "Could not load players."
                );

            }

        }

        loadPlayers();

    }, []);


    function handleChange(
        field: keyof MatchFormData,
        value: string
    ) {

        setFormData(previous => ({
            ...previous,
            [field]: value
        }));

    }


    const selectedPlayer = players.find(
        player =>
            player.id === Number(formData.playerId)
    );


    // Opponents this player has faced before, most recently played first --
    // lets the coach reuse an existing opponent (so future matches against
    // them keep grouping together) instead of retyping the name every time.
    const opponentHistory = useMemo(
        () =>
            selectedPlayer
                ? opponentHistoryForPlayer(
                      String(selectedPlayer.id),
                      matches,
                      getPlayer
                  )
                : [],
        [selectedPlayer, matches, getPlayer]
    );


    async function handleCreateMatch() {

        const opponentName =
            formData.opponentName.trim();

        const partnerName =
            formData.partnerName.trim();

        const opponentPartnerName =
            formData.opponentPartnerName.trim();

        const location =
            formData.location.trim();


        if (
            !formData.playerId ||
            !opponentName
        ) {

            setError(
                "Please select a player and enter an opponent."
            );

            return;

        }


        if (
            formData.date &&
            formData.date < todayDateString()
        ) {

            setError(
                "The match date can't be in the past."
            );

            return;

        }


        const isDoubles =
            formData.format === "Doubles";


        const bestOf =
            formData.gameFormat === "Best of 5"
                ? 5
                : 3;


        const playedAt =
            formData.date && formData.startTime
                ? `${formData.date}T${formData.startTime}:00`
                : null;


        const startTime =
            formData.startTime
                ? `${formData.startTime}:00`
                : null;


        try {

            setCreating(true);
            setError("");


            const createdMatch = await createMatch({

                player_id:
                    Number(formData.playerId),

                opponent_name:
                    opponentName,

                partner_name:
                    isDoubles && partnerName
                        ? partnerName
                        : null,

                opponent_partner_name:
                    isDoubles && opponentPartnerName
                        ? opponentPartnerName
                        : null,

                match_type:
                    formData.format,

                court_surface:
                    formData.surface,

                location:
                    location || null,

                match_date:
                    formData.date || null,

                played_at:
                    playedAt,

                start_time:
                    startTime,

                best_of:
                    bestOf,

                status:
                    "SCHEDULED"

            });

            saveOpponentSticker(createdMatch.id, formData.opponentSticker);

            // Seed the new match into the shared store immediately -- otherwise
            // Dashboard/Analytics/Player Analytics won't see it until they
            // happen to force their own refetch (e.g. a Dashboard visit) or
            // the page is reloaded.
            upsertMatch(adaptBackendMatch(createdMatch));


            navigate("/matches", {
                state: { filter: "Upcoming" },
            });


        } catch (err) {

            console.error(err);

            setError(
                "Could not create match."
            );

        } finally {

            setCreating(false);

        }

    }


    function cancelMatch() {

        setFormData(emptyFormData);
        setError("");

    }


    return (

        <div className="create-match-page">

            <header className="top-bar">

                <h1>
                    Create New Match
                </h1>

                <PageHelp />

            </header>

            <FirstVisitTutorial
                pageKey="create-match"
                title="Schedule a new match"
                description="Pick a player and format, then enter the opponent -- reuse one of their previous opponents with one click, or type a new name. Add the date, time, surface and court, then create the match."
                screenshot="/tutorial/create-match.png"
            />

            <main className="match-layout">

                <section className="form-area">

                    <div className="form-card">

                        <h2>
                            👥 Players
                        </h2>


                        <div className="form-grid">

                            <div className="form-field full-width">

                                <label>
                                    👥 Match Format
                                </label>

                                <div className="option-group">

                                    {[
                                        "Singles",
                                        "Doubles"
                                    ].map(format => (

                                        <button
                                            key={format}
                                            type="button"
                                            className={
                                                formData.format === format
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

                                    ))}

                                </div>

                            </div>


                            <div className="form-field">

                                <label>
                                    👤 Select Player
                                </label>

                                <select
                                    value={formData.playerId}
                                    onChange={event =>
                                        handleChange(
                                            "playerId",
                                            event.target.value
                                        )
                                    }
                                >

                                    <option value="">
                                        Select player
                                    </option>

                                    {players.map(player => (

                                        <option
                                            key={player.id}
                                            value={player.id}
                                        >
                                            {player.first_name}{" "}
                                            {player.last_name}
                                        </option>

                                    ))}

                                </select>

                            </div>


                            <div className="form-field opponent-sticker-field">

                                <label>
                                    🆚 Opponent picture
                                </label>

                                <div
                                    className="opponent-sticker-options"
                                    role="radiogroup"
                                    aria-label="Choose opponent picture"
                                >
                                    {OPPONENT_STICKERS.map(sticker => (
                                        <button
                                            key={sticker}
                                            type="button"
                                            className={`opponent-sticker-option ${formData.opponentSticker === sticker ? "selected" : ""}`}
                                            aria-label={`Choose ${sticker} opponent picture`}
                                            aria-pressed={formData.opponentSticker === sticker}
                                            onClick={() => handleChange("opponentSticker", sticker)}
                                        >
                                            {sticker}
                                        </button>
                                    ))}
                                </div>

                            </div>


                            {formData.format === "Doubles" && (

                                <div className="form-field">

                                    <label>
                                        👥 Partner Name
                                    </label>

                                    <input
                                        type="text"
                                        placeholder="Partner name"
                                        value={formData.partnerName}
                                        onChange={event =>
                                            handleChange(
                                                "partnerName",
                                                event.target.value
                                            )
                                        }
                                    />

                                </div>

                            )}


                            {opponentHistory.length > 0 && (

                                <div className="form-field full-width opponent-history-field">

                                    <label>
                                        🆚 Previous opponents
                                    </label>

                                    <div className="opponent-history-list">
                                        {opponentHistory.map(entry => (
                                            <button
                                                key={entry.key}
                                                type="button"
                                                className={
                                                    opponentKey(formData.opponentName) === entry.key
                                                        ? "opponent-history-chip selected"
                                                        : "opponent-history-chip"
                                                }
                                                onClick={() =>
                                                    handleChange(
                                                        "opponentName",
                                                        entry.name
                                                    )
                                                }
                                            >
                                                {entry.name}
                                                <span className="opponent-history-count">
                                                    {entry.matchCount}{" "}
                                                    {entry.matchCount === 1 ? "match" : "matches"}
                                                </span>
                                            </button>
                                        ))}
                                    </div>

                                </div>

                            )}


                            <div className="form-field">

                                <label>
                                    {
                                        formData.format === "Doubles"
                                            ? "🆚 Opponent 1 Name"
                                            : "🆚 Enter Opponent Name"
                                    }
                                </label>

                                <input
                                    type="text"
                                    placeholder="Opponent name, or pick one above"
                                    value={formData.opponentName}
                                    onChange={event =>
                                        handleChange(
                                            "opponentName",
                                            event.target.value
                                        )
                                    }
                                />

                            </div>


                            {formData.format === "Doubles" && (

                                <div className="form-field">

                                    <label>
                                        👥 Opponent 2 Name
                                    </label>

                                    <input
                                        type="text"
                                        placeholder="Second opponent name"
                                        value={
                                            formData.opponentPartnerName
                                        }
                                        onChange={event =>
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


                    <div className="form-card">

                        <h2>
                            🎾 Match Details
                        </h2>


                        <div className="form-grid">

                            <div className="form-field">

                                <label>
                                    📅 Date of Match
                                </label>

                                <input
                                    type="date"
                                    min={todayDateString()}
                                    value={formData.date}
                                    onChange={event =>
                                        handleChange(
                                            "date",
                                            event.target.value
                                        )
                                    }
                                />

                            </div>


                            <div className="form-field">

                                <label>
                                    🕐 Start Time
                                </label>

                                <input
                                    type="time"
                                    value={formData.startTime}
                                    onChange={event =>
                                        handleChange(
                                            "startTime",
                                            event.target.value
                                        )
                                    }
                                />

                            </div>


                            <div className="form-field">

                                <label>
                                    📍 Location
                                </label>

                                <input
                                    type="text"
                                    placeholder="Court or venue"
                                    value={formData.location}
                                    onChange={event =>
                                        handleChange(
                                            "location",
                                            event.target.value
                                        )
                                    }
                                />

                            </div>


                            <div className="form-field full-width">

                                <label>
                                    🎾 Court Surface
                                </label>

                                <div className="option-group">

                                    {[
                                        "Hard",
                                        "Clay",
                                        "Grass"
                                    ].map(surface => (

                                        <button
                                            key={surface}
                                            type="button"
                                            className={
                                                formData.surface === surface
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

                                    ))}

                                </div>

                            </div>


                            <div className="form-field full-width">

                                <label>
                                    🏷️ Game Format
                                </label>

                                <div className="option-group">

                                    {[
                                        "Best of 3",
                                        "Best of 5"
                                    ].map(gameFormat => (

                                        <button
                                            key={gameFormat}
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

                                    ))}

                                </div>

                            </div>

                        </div>

                    </div>


                    {error && (

                        <p className="empty-state">
                            {error}
                        </p>

                    )}

                </section>


                <aside className="summary-card">

                    <h2>
                        🏆 Match Setup Summary
                    </h2>

                    <div className="summary-divider" />


                    <div className="players-summary">

                        <div className="summary-participant">
                            {selectedPlayer?.photo ? (
                                <img
                                    className="summary-player-photo"
                                    src={selectedPlayer.photo}
                                    alt=""
                                />
                            ) : (
                                <span className="summary-player-photo summary-player-photo-placeholder">
                                    {selectedPlayer ? selectedPlayer.first_name.charAt(0) : "?"}
                                </span>
                            )}
                            <span className="summary-participant-label">Player</span>
                            <strong>
                                {selectedPlayer
                                    ? `${selectedPlayer.first_name} ${selectedPlayer.last_name}`
                                    : "Select player"}
                                {formData.format === "Doubles" && formData.partnerName && ` / ${formData.partnerName}`}
                            </strong>
                        </div>


                        <div className="vs">
                            VS
                        </div>


                        <div className="summary-participant">
                            <span className="summary-opponent-sticker">
                                {formData.opponentSticker}
                            </span>
                            <span className="summary-participant-label">Opponent</span>
                            <strong>
                                {formData.opponentName || "Opponent"}
                                {formData.format === "Doubles" && formData.opponentPartnerName && ` / ${formData.opponentPartnerName}`}
                            </strong>
                        </div>

                    </div>


                    <div className="summary-divider" />


                    <div className="summary-details">

                        <div>
                            <span>🎾 Surface:</span>
                            <strong>
                                {formData.surface}
                            </strong>
                        </div>

                        <div>
                            <span>📍 Location:</span>
                            <strong>
                                {formData.location || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>👥 Format:</span>
                            <strong>
                                {formData.format}
                            </strong>
                        </div>

                        <div>
                            <span>🏷️ Game Format:</span>
                            <strong>
                                {formData.gameFormat}
                            </strong>
                        </div>

                        <div>
                            <span>📅 Date:</span>
                            <strong>
                                {formData.date || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>🕐 Start Time:</span>
                            <strong>
                                {formData.startTime || "—"}
                            </strong>
                        </div>

                    </div>


                    <div className="summary-actions">

                        <button
                            type="button"
                            className="cancel-button"
                            onClick={cancelMatch}
                        >
                                ❌ Cancel
                        </button>


                        <button
                            type="button"
                            className="create-button"
                            onClick={handleCreateMatch}
                            disabled={creating}
                        >
                            {
                                creating
                                    ? "Creating..."
                                    : "➕ Create Match"
                            }
                        </button>

                    </div>

                </aside>

            </main>

        </div>

    );

}


export default CreateMatchPage;