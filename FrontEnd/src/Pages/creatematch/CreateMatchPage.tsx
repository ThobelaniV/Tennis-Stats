import{ useEffect, useState } from "react";
import type{ MatchFormData } from "../../types/Match";
import MatchService from "../../services/MatchService";

import "./CreateMatchPage.css";

function CreateMatchPage() {
    const matchService = new MatchService();

    const [formData, setFormData]= 
    useState<MatchFormData>({
        playerId: "",
        playerName: "",
        playerAge: 0,

        opponentName: "",
        opponentAge: 0,

        date: "",
        startTime: "",

        surface: "Hard",

        tournamentName: "",
        tournamentType: "",

        format: "Singles"

    });

    const [players, setPlayers] =
        useState<any[]> ([]);

    useEffect(() => {
        loadPlayers();
    },[]);

    async function loadPlayers() {
        try {
            const data = 
                await matchService.getPlayers();
            setPlayers(data);

        } catch (error) {
            console.log(
                "Backend  not connected yet."
            );

            setPlayers([
                {
                    id: "1",
                    name: "Anele Ngxongo",
                    age: 22

                },
                {
                    id: "2",
                    name: "Samkelo Mlotshwa",
                    age: 22

                },

                {
                    id: "3",
                    name: "Luvuyo Shandu",
                    age: 21

                }
            ]);
        }
    }
    
    function handleChange(

        field: keyof MatchFormData,
        value: string | number
    ) {
        setFormData(
            previous => ({
                ...previous,
                [field]: value
            })
        );
    }

    function handlePlayerSelect(
        playerId: string
    ){
        const selectedPlayer = 
        players.find(
            player =>
                player.id === playerId
        );

        if (!selectedPlayer){
            return;
        }

        setFormData(
            previous => ({
                ...previous,

                playerId:
                selectedPlayer.id,

                playerName:
                selectedPlayer.name,

                playerAge:
                selectedPlayer.age
            })
        );
    }

    async function createMatch() {
        console.log(
            "Creating match:",
            formData
        );

        try {
            await matchService.createMatch(
                formData
            );

            alert("Match created successfully!");

        } catch(error) {
            console.log(
                "Backend not connected:",
                error
            );

            alert(
                "Match information captured successfully."
            );
        }
    }

     function cancelMatch() {

        console.log(
            "Create match cancelled"
        );

        setFormData({
            playerId: "",
            playerName: "",
            playerAge: 0,

            opponentName: "",
            opponentAge: 0,

            date: "",
            startTime: "",

            surface: "Hard",

            tournamentName: "",
            tournamentType: "",

            format: "Singles"
        });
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
                        Coach: Sarah Mokoena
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

                            {/* Player */}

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
                                            handlePlayerSelect(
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
                                                {player.name}
                                            </option>

                                        )
                                    )}

                                </select>

                            </div>


                            {/* Player Age */}

                            <div className="form-field">

                                <label>
                                    Player Age
                                </label>

                                <input
                                    type="number"
                                    value={
                                        formData.playerAge ||
                                        ""
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "playerAge",
                                                Number(
                                                    event.target.value
                                                )
                                            )
                                    }
                                />

                            </div>


                            {/* Opponent */}

                            <div className="form-field">

                                <label>
                                    Enter Opponent Name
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


                            {/* Opponent Age */}

                            <div className="form-field">

                                <label>
                                    Opponent Age
                                </label>

                                <input
                                    type="number"
                                    value={
                                        formData.opponentAge ||
                                        ""
                                    }
                                    onChange={
                                        event =>
                                            handleChange(
                                                "opponentAge",
                                                Number(
                                                    event.target.value
                                                )
                                            )
                                    }
                                />

                            </div>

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


                            {/* Format */}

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
                            {formData.playerName ||
                                "Select player"}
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
                            className="cancel-button"
                            onClick={
                                cancelMatch
                            }
                        >
                            Cancel
                        </button>

                        <button
                            className="create-button"
                            onClick={
                                createMatch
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
