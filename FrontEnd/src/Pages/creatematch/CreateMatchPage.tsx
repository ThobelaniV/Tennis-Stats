import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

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
    // Set when the coach picked a "Previous opponents" chip rather than
    // typing a fresh name -- links the new match straight to that cached
    // Opponent record instead of leaving the backend to re-resolve it
    // purely from the name. Cleared whenever the name is edited by hand.
    opponentId: string;
    // null uses a known age; an empty string explicitly leaves age unknown.
    opponentAge: string | null;
    opponentSex: string | null;
    opponentHandedness: string | null;
    opponentSticker: string;
    date: string;
    startTime: string;
    surface: "Hard" | "Clay" | "Grass";
    location: string;
    gameFormat: "Best of 3" | "Best of 5";
}


const emptyFormData: MatchFormData = {
    playerId: "",
    opponentName: "",
    opponentId: "",
    opponentAge: null,
    opponentSex: null,
    opponentHandedness: null,
    opponentSticker: OPPONENT_STICKERS[0],
    date: "",
    startTime: "",
    surface: "Hard",
    location: "",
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
    const { matches, getPlayer, upsertMatch } = useData();

    const [players, setPlayers] = useState<Player[]>([]);

    const [formData, setFormData] =
        useState<MatchFormData>(emptyFormData);

    const [creating, setCreating] = useState(false);
    const [error, setError] = useState("");
    const [loadingPlayers, setLoadingPlayers] = useState(true);
    const [playersError, setPlayersError] = useState("");
    const [reloadPlayers, setReloadPlayers] = useState(0);
    const submitting = useRef(false);


    useEffect(() => {
        let current = true;
        setLoadingPlayers(true);
        setPlayersError("");

        async function loadPlayers() {

            try {

                const data = await getPlayers();

                if (current) setPlayers(data);

            } catch (err) {

                console.error(err);

                if (current) setPlayersError(
                    "Could not load players."
                );
            } finally {
                if (current) setLoadingPlayers(false);
            }

        }

        loadPlayers();
        return () => { current = false; };

    }, [reloadPlayers]);


    function handleChange(
        field: keyof MatchFormData,
        value: string
    ) {

        setFormData(previous => ({
            ...previous,
            ...(field === "playerId" ? { opponentAge: null, opponentSex: null, opponentHandedness: null } : {}),
            [field]: value
        }));

    }


    const selectedPlayer = players.find(
        player =>
            player.id === Number(formData.playerId)
    );

    // Only associate a name when it uniquely identifies another roster player.
    const matchingOpponents = players.filter(player =>
        player.id !== Number(formData.playerId) &&
        opponentKey(`${player.first_name} ${player.last_name}`) === opponentKey(formData.opponentName)
    );
    const knownOpponent = matchingOpponents.length === 1 ? matchingOpponents[0] : undefined;
    const previousOpponentProfiles = formData.opponentName.trim() ? matches
        .filter(match => match.opponentProfile &&
            (formData.opponentId
                ? match.opponentId === formData.opponentId
                : opponentKey(match.playerBName ?? '') === opponentKey(formData.opponentName)))
        .slice()
        .sort((a, b) => b.playedAt.localeCompare(a.playedAt)).map(match => match.opponentProfile) : [];
    const knownOpponentAge = knownOpponent?.age ?? previousOpponentProfiles.find(profile => profile?.age !== undefined)?.age;
    const knownOpponentSex = knownOpponent?.sex ?? previousOpponentProfiles.find(profile => profile?.sex !== undefined)?.sex;
    const opponentSex = (['Female', 'Male', 'Other'] as const).find(value => value === (formData.opponentSex ?? knownOpponentSex)) ?? '';
    const knownOpponentHandedness = knownOpponent?.handedness ?? previousOpponentProfiles.find(profile => profile?.handedness !== undefined)?.handedness;
    const opponentHandedness = (['Right', 'Left', 'Ambidextrous'] as const).find(value => value === (formData.opponentHandedness ?? knownOpponentHandedness)) ?? '';
    const opponentAgeInput = formData.opponentAge ?? (knownOpponentAge === undefined ? '' : String(knownOpponentAge));
    const opponentAge = opponentAgeInput.trim() === '' ? undefined : Number(opponentAgeInput);
    const validOpponentAge = opponentAge === undefined || (Number.isInteger(opponentAge) && opponentAge >= 1 && opponentAge <= 120);
    const opponentForm = matches.filter(match =>
        match.status === 'completed' && !!match.state.winner &&
        (knownOpponent && (match.playerAId === String(knownOpponent.id) || match.playerBId === String(knownOpponent.id)) ||
         (formData.opponentId ? match.opponentId === formData.opponentId : opponentKey(match.playerBName ?? '') === opponentKey(formData.opponentName)))
    ).slice().sort((a, b) => a.playedAt.localeCompare(b.playedAt)).slice(-5).map(match => {
        const isA = knownOpponent && match.playerAId === String(knownOpponent.id);
        return (match.state.winner === (isA ? 'A' : 'B') ? 'W' : 'L') as 'W' | 'L';
    });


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
        if (submitting.current || loadingPlayers || playersError) return;
        if (!validOpponentAge) {
            setError("Opponent age must be a whole number between 1 and 120, or left blank.");
            return;
        }

        const opponentName =
            formData.opponentName.trim();

        const location =
            formData.location.trim();


        if (
            !selectedPlayer ||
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
            submitting.current = true;
            setCreating(true);
            setError("");


            const createdMatch = await createMatch({

                player_id:
                    Number(formData.playerId),

                opponent_id:
                    formData.opponentId
                        ? Number(formData.opponentId)
                        : undefined,

                opponent_name:
                    opponentName,

                partner_name:
                    null,

                opponent_partner_name:
                    null,

                match_type:
                    "Singles",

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

                live_state: {
                    opponent_profile: {
                        ...(knownOpponent ? { player_id: knownOpponent.id } : {}),
                        ...(opponentAge !== undefined ? { age: opponentAge } : {}),
                        sex: opponentSex || null,
                        handedness: opponentHandedness || null,
                        form: opponentForm,
                    },
                },

                status:
                    "SCHEDULED"

            });

            // A browser-storage failure must not turn a successful creation
            // into a retry that creates a duplicate match.
            try {
                saveOpponentSticker(createdMatch.id, formData.opponentSticker);
            } catch (storageError) {
                console.warn("Could not save opponent picture preference", storageError);
            }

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
                err instanceof Error ? err.message : "Could not create match. Please try again."
            );

        } finally {
            submitting.current = false;
            setCreating(false);

        }

    }


    function cancelMatch() {

        navigate("/matches");

    }


    return (

        <div className="create-match-page">

            <header className="top-bar">

                <div>
                    <Link className="create-match-back" to="/matches">← Back to Matches</Link>
                    <h1>New Match</h1>
                    <p className="create-match-subtitle">Set up your next match and get ready to track every point.</p>
                </div>

                <PageHelp />

            </header>

            <FirstVisitTutorial
                pageKey="create-match"
                title="Schedule a new match"
                description="Pick a player and format, then enter the opponent -- reuse one of their previous opponents with one click, or type a new name. Add the date, time, surface and court, then create the match."
                screenshot="/tutorial/create-match.png"
            />

            {loadingPlayers && <p className="create-match-message" role="status">Loading your players…</p>}
            {playersError && <div className="create-match-message create-match-error" role="alert">{playersError} <button type="button" onClick={() => setReloadPlayers(value => value + 1)}>Retry</button></div>}
            {!loadingPlayers && !playersError && players.length === 0 && <p className="create-match-message">Add a player before creating a match. <Link to="/players">Go to Players</Link></p>}

            <form onSubmit={event => { event.preventDefault(); void handleCreateMatch(); }}>
            <fieldset className="match-layout" disabled={creating || loadingPlayers || !!playersError || players.length === 0}>

                <section className="form-area">

                    <div className="form-card">

                        <h2>
                            Players
                        </h2>


                        <div className="form-grid">

                            <div className="form-field">

                                <label htmlFor="create-player">
                                    Select Player
                                </label>

                                <select
                                    id="create-player"
                                    required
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

                                <span className="create-field-label">
                                    Opponent picture
                                </span>

                                <div
                                    className="opponent-sticker-options"
                                    role="group"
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


                            {opponentHistory.length > 0 && (

                                <div className="form-field">

                                    <label htmlFor="create-previous-opponent">
                                        Previous opponents
                                    </label>

                                    <select
                                        id="create-previous-opponent"
                                        value={
                                            opponentHistory.some(entry => entry.key === opponentKey(formData.opponentName))
                                                ? opponentKey(formData.opponentName)
                                                : ""
                                        }
                                        onChange={event => {
                                            const entry = opponentHistory.find(
                                                candidate => candidate.key === event.target.value
                                            );

                                            if (entry) {
                                                setFormData(previous => ({
                                                    ...previous,
                                                    opponentName: entry.name,
                                                    opponentId: entry.opponentId ?? "",
                                                    opponentAge: null,
                                                    opponentSex: null,
                                                    opponentHandedness: null,
                                                }));
                                            }
                                        }}
                                    >

                                        <option value="">
                                            Pick a previous opponent
                                        </option>

                                        {opponentHistory.map(entry => (

                                            <option
                                                key={entry.key}
                                                value={entry.key}
                                            >
                                                {entry.name} ({entry.matchCount}{" "}
                                                {entry.matchCount === 1 ? "match" : "matches"})
                                            </option>

                                        ))}

                                    </select>

                                </div>

                            )}


                            <div className="form-field">

                                <label htmlFor="create-opponent">
                                    Enter Opponent Name
                                </label>

                                <input
                                    id="create-opponent"
                                    list="known-opponent-players"
                                    required
                                    maxLength={150}
                                    type="text"
                                    placeholder="Opponent name, or pick one above"
                                    value={formData.opponentName}
                                    onChange={event =>
                                        setFormData(previous => ({
                                            ...previous,
                                            opponentName: event.target.value,
                                            opponentId: "",
                                            opponentAge: null,
                                            opponentSex: null,
                                            opponentHandedness: null,
                                        }))
                                    }
                                />
                                <datalist id="known-opponent-players">
                                    {players.filter(player => player.id !== Number(formData.playerId)).map(player =>
                                        <option key={player.id} value={`${player.first_name} ${player.last_name}`} />
                                    )}
                                </datalist>

                            </div>

                            <div className="form-field">
                                <label htmlFor="create-opponent-age">Opponent age (optional)</label>
                                <input
                                    id="create-opponent-age"
                                    type="number"
                                    min={1}
                                    max={120}
                                    step={1}
                                    placeholder="Enter age"
                                    value={opponentAgeInput}
                                    aria-describedby="create-opponent-age-help"
                                    onChange={event => handleChange("opponentAge", event.target.value)}
                                />
                                <small id="create-opponent-age-help" className="create-match-footnote">
                                    Enter an age or use the arrows. Known ages are filled in automatically; leave blank if unknown.
                                </small>
                            </div>

                            <div className="form-field">
                                <label htmlFor="create-opponent-sex">Opponent sex (optional)</label>
                                <select
                                    id="create-opponent-sex"
                                    value={opponentSex}
                                    onChange={event => handleChange("opponentSex", event.target.value)}
                                >
                                    <option value="">Not specified</option>
                                    <option value="Female">Female</option>
                                    <option value="Male">Male</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="form-field">
                                <label htmlFor="create-opponent-handedness">Opponent handedness (optional)</label>
                                <select
                                    id="create-opponent-handedness"
                                    value={opponentHandedness}
                                    onChange={event => handleChange("opponentHandedness", event.target.value)}
                                >
                                    <option value="">Not specified</option>
                                    <option value="Right">Right-handed</option>
                                    <option value="Left">Left-handed</option>
                                    <option value="Ambidextrous">Ambidextrous</option>
                                </select>
                            </div>

                        </div>

                    </div>


                    <div className="form-card">

                        <h2>
                            Match Details
                        </h2>


                        <div className="form-grid">

                            <div className="form-field">

                                <label htmlFor="create-date">
                                    Date of Match
                                </label>

                                <input
                                    id="create-date"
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

                                <label htmlFor="create-time">
                                    Start Time
                                </label>

                                <input
                                    id="create-time"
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

                                <label htmlFor="create-location">
                                    Location
                                </label>

                                <input
                                    id="create-location"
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

                                <span className="create-field-label">
                                    Court Surface
                                </span>

                                <div className="option-group">

                                    {[
                                        "Hard",
                                        "Clay",
                                        "Grass"
                                    ].map(surface => (

                                        <button
                                            key={surface}
                                            aria-pressed={formData.surface === surface}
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

                                <span className="create-field-label">
                                    Game Format
                                </span>

                                <div className="option-group">

                                    {[
                                        "Best of 3",
                                        "Best of 5"
                                    ].map(gameFormat => (

                                        <button
                                            key={gameFormat}
                                            aria-pressed={formData.gameFormat === gameFormat}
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

                        <p className="create-match-message create-match-error" role="alert">
                            {error}
                        </p>

                    )}

                </section>


                <aside className="summary-card">

                    <h2>
                        Match Preview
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
                            </strong>
                            <span className="summary-participant-label">{opponentAge !== undefined && validOpponentAge ? `Age ${opponentAge}` : 'Age unknown'}</span>
                            <span className="summary-participant-label">{opponentSex || 'Sex not specified'}</span>
                            <span className="summary-participant-label">{opponentHandedness === 'Right' ? 'Right-handed' : opponentHandedness === 'Left' ? 'Left-handed' : opponentHandedness || 'Handedness not specified'}</span>
                            <span className="summary-participant-label">{opponentForm.length ? `Form: ${opponentForm.join(' · ')}` : 'No recorded form'}</span>
                        </div>

                    </div>


                    <div className="summary-divider" />


                    <div className="summary-details">

                        <div>
                            <span>Surface:</span>
                            <strong>
                                {formData.surface}
                            </strong>
                        </div>

                        <div>
                            <span>Location:</span>
                            <strong>
                                {formData.location || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Game Format:</span>
                            <strong>
                                {formData.gameFormat}
                            </strong>
                        </div>

                        <div>
                            <span>Date:</span>
                            <strong>
                                {formData.date || "—"}
                            </strong>
                        </div>

                        <div>
                            <span>Start Time:</span>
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
                                Cancel
                        </button>


                        <button
                            type="submit"
                            className="create-button"
                            disabled={creating}
                        >
                            {
                                creating
                                    ? "Creating..."
                                    : "Create Match"
                            }
                        </button>

                    </div>
                    <p className="create-match-footnote">The match will be saved to Upcoming. Open it when you’re ready to start scoring.</p>

                </aside>

            </fieldset>
            </form>

        </div>

    );

}


export default CreateMatchPage;
