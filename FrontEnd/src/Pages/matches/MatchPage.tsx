import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

import {
    getMatches,
    updateMatch,
    type Match
} from "../../services/matchService";

import {
    getPlayers,
    type Player
} from "../../services/playerService";

import PageHelp from "../../routes/PageHelp";
import { FirstVisitTutorial } from "../../Components/common/FirstVisitTutorial";

import "./MatchPage.css";


type MatchTab =
    | "All Matches"
    | "Completed"
    | "Live"
    | "Scheduled";


function MatchesPage() {

    const navigate = useNavigate();
    const location = useLocation();

    const requestedFilter =
        (location.state as { filter?: string } | null)?.filter;

    const [matches, setMatches] =
        useState<Match[]>([]);

    const [players, setPlayers] =
        useState<Player[]>([]);

    const [selectedTab, setSelectedTab] =
        useState<MatchTab>(
            requestedFilter === "Upcoming"
                ? "Scheduled"
                : "All Matches"
        );

    const [search, setSearch] = useState("");

    const [playerFilter, setPlayerFilter] =
        useState("all");

    const [opponentFilter, setOpponentFilter] =
        useState("all");

    const [surfaceFilter, setSurfaceFilter] =
        useState("all");

    const [typeFilter, setTypeFilter] =
        useState("all");

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState("");

    const [startingId, setStartingId] =
        useState<number | null>(null);

    const [calendarMonth, setCalendarMonth] =
        useState(() => new Date());

    const [
        selectedCalendarDate,
        setSelectedCalendarDate
    ] = useState(() => new Date());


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

                setError(
                    "Could not load matches."
                );

            } finally {

                setLoading(false);

            }
        }

        loadData();

    }, []);


    const outcomeById = useMemo(() => {

        const map =
            new Map<string, "win" | "loss">();

        for (const match of matches) {

            const winner =
                match.live_state?.winner;

            if (
                winner === "A" ||
                winner === "B"
            ) {

                map.set(
                    String(match.id),
                    winner === "A"
                        ? "win"
                        : "loss"
                );
            }
        }

        return map;

    }, [matches]);


    function getPlayer(
        playerId: number
    ) {

        return players.find(
            player =>
                player.id === playerId
        );
    }


    function getPlayerName(
        playerId: number
    ) {

        const player =
            getPlayer(playerId);

        if (!player) {

            return "Unknown Player";
        }

        return `${player.first_name} ${player.last_name}`;
    }


    function createMatch() {

        navigate("/create-match");
    }


    function viewMatchAnalytics(
        matchId: number
    ) {

        navigate(
            `/analytics/${matchId}`
        );
    }


    function openLiveMatch(
        matchId: number
    ) {

        navigate(
            `/match/${matchId}/live`
        );
    }


    async function startMatch(
        match: Match
    ) {

        const alreadyLive =
            matches.find(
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

            const updated =
                await updateMatch(
                    match.id,
                    {
                        status: "LIVE"
                    }
                );

            setMatches(
                current =>
                    current.map(
                        item =>
                            item.id ===
                            updated.id
                                ? updated
                                : item
                    )
            );

            navigate(
                `/match/${updated.id}/live`
            );

        } catch (err) {

            console.error(err);

            setError(
                "Could not start match."
            );

        } finally {

            setStartingId(null);

        }
    }


    const completedMatches =
        useMemo(
            () =>
                matches.filter(
                    match =>
                        match.status ===
                        "COMPLETED"
                ),
            [matches]
        );


    const wins =
        completedMatches.filter(
            match =>
                outcomeById.get(
                    String(match.id)
                ) === "win"
        ).length;


    const winRate =
        completedMatches.length > 0
            ? Math.round(
                (
                    wins /
                    completedMatches.length
                ) * 100
            )
            : 0;


    const setsWon =
        completedMatches.reduce(
            (total, match) => {

                const sets =
                    match.live_state?.sets;

                if (!Array.isArray(sets)) {

                    return total;
                }

                return total +
                    sets.filter(
                        set => {

                            if (
                                !set ||
                                typeof set !==
                                "object"
                            ) {

                                return false;
                            }

                            const typedSet =
                                set as {
                                    a?: number;
                                    b?: number;
                                };

                            return (
                                typeof typedSet.a ===
                                "number" &&
                                typeof typedSet.b ===
                                "number" &&
                                typedSet.a >
                                typedSet.b
                            );
                        }
                    ).length;
            },
            0
        );


    const totalPlayMinutes =
        completedMatches.reduce(
            (total, match) => {

                const state =
                    match.live_state;

                if (
                    !state ||
                    typeof state !==
                    "object"
                ) {

                    return total;
                }

                const duration =
                    "duration_minutes" in state
                        ? state.duration_minutes
                        : undefined;

                return total +
                    (
                        typeof duration ===
                        "number"
                            ? duration
                            : 0
                    );
            },
            0
        );


    const totalPlayTime =
        totalPlayMinutes > 0
            ? `${Math.floor(
                totalPlayMinutes / 60
            )}h ${
                totalPlayMinutes % 60
            }m`
            : "—";


    const playerOptions =
        useMemo(
            () =>
                [...players].sort(
                    (a, b) =>
                        `${a.first_name} ${a.last_name}`
                            .localeCompare(
                                `${b.first_name} ${b.last_name}`
                            )
                ),
            [players]
        );


    const opponentOptions =
        useMemo(
            () =>
                Array.from(
                    new Set(
                        matches
                            .map(
                                match =>
                                    match.opponent_name
                            )
                            .filter(Boolean)
                    )
                ).sort(),
            [matches]
        );


    const surfaceOptions =
        useMemo(
            () =>
                Array.from(
                    new Set(
                        matches
                            .map(
                                match =>
                                    match.court_surface
                            )
                            .filter(Boolean)
                    )
                ).sort(),
            [matches]
        );


    const typeOptions =
        useMemo(
            () =>
                Array.from(
                    new Set(
                        matches
                            .map(
                                match =>
                                    match.match_type
                            )
                            .filter(Boolean)
                    )
                ).sort(),
            [matches]
        );


    const filteredMatches =
        useMemo(() => {

            const query =
                search
                    .trim()
                    .toLowerCase();

            return matches
                .filter(match => {

                    if (
                        selectedTab ===
                        "Completed" &&
                        match.status !==
                        "COMPLETED"
                    ) {

                        return false;
                    }

                    if (
                        selectedTab ===
                        "Live" &&
                        match.status !==
                        "LIVE"
                    ) {

                        return false;
                    }

                    if (
                        selectedTab ===
                        "Scheduled" &&
                        match.status !==
                        "SCHEDULED"
                    ) {

                        return false;
                    }

                    if (
                        playerFilter !==
                        "all" &&
                        String(
                            match.player_id
                        ) !== playerFilter
                    ) {

                        return false;
                    }

                    if (
                        opponentFilter !==
                        "all" &&
                        match.opponent_name !==
                        opponentFilter
                    ) {

                        return false;
                    }

                    if (
                        surfaceFilter !==
                        "all" &&
                        match.court_surface !==
                        surfaceFilter
                    ) {

                        return false;
                    }

                    if (
                        typeFilter !==
                        "all" &&
                        match.match_type !==
                        typeFilter
                    ) {

                        return false;
                    }

                    if (query) {

                        const haystack = [
                            getPlayerName(
                                match.player_id
                            ),
                            match.opponent_name,
                            match.location ?? "",
                            match.court_surface,
                            match.match_type
                        ]
                            .join(" ")
                            .toLowerCase();

                        if (
                            !haystack.includes(
                                query
                            )
                        ) {

                            return false;
                        }
                    }

                    return true;

                })
                .sort((a, b) => {

                    const aDate =
                        `${a.match_date ?? ""}T${a.start_time ?? "00:00:00"}`;

                    const bDate =
                        `${b.match_date ?? ""}T${b.start_time ?? "00:00:00"}`;

                    return bDate.localeCompare(
                        aDate
                    );
                });

        }, [
            matches,
            selectedTab,
            search,
            playerFilter,
            opponentFilter,
            surfaceFilter,
            typeFilter,
            players
        ]);


    const recentActivity =
        useMemo(
            () =>
                filteredMatches.slice(
                    0,
                    4
                ),
            [filteredMatches]
        );


    const calendarDays =
        useMemo(() => {

            const year =
                calendarMonth.getFullYear();

            const month =
                calendarMonth.getMonth();

            const firstDay =
                new Date(
                    year,
                    month,
                    1
                );

            const start =
                new Date(
                    year,
                    month,
                    1 -
                    firstDay.getDay()
                );

            return Array.from(
                { length: 42 },
                (_, index) => {

                    const date =
                        new Date(start);

                    date.setDate(
                        start.getDate() +
                        index
                    );

                    return date;
                }
            );

        }, [calendarMonth]);


    function dateKey(
        date: Date
    ) {

        const month =
            String(
                date.getMonth() + 1
            ).padStart(2, "0");

        const day =
            String(
                date.getDate()
            ).padStart(2, "0");

        return `${date.getFullYear()}-${month}-${day}`;
    }


    const matchesByDate =
        useMemo(() => {

            const grouped =
                new Map<
                    string,
                    Match[]
                >();

            matches.forEach(
                match => {

                    if (
                        !match.match_date
                    ) {

                        return;
                    }

                    const current =
                        grouped.get(
                            match.match_date
                        ) ?? [];

                    current.push(match);

                    grouped.set(
                        match.match_date,
                        current
                    );
                }
            );

            return grouped;

        }, [matches]);


    const selectedDateKey =
        dateKey(
            selectedCalendarDate
        );


    const selectedDayMatches =
        matchesByDate.get(
            selectedDateKey
        ) ?? [];


    const upcomingMatch =
        useMemo(() => {

            return matches
                .filter(
                    match =>
                        match.status ===
                        "SCHEDULED"
                )
                .slice()
                .sort(
                    (a, b) => {

                        const aDate =
                            `${a.match_date ?? "9999-12-31"}T${a.start_time ?? "23:59:59"}`;

                        const bDate =
                            `${b.match_date ?? "9999-12-31"}T${b.start_time ?? "23:59:59"}`;

                        return aDate.localeCompare(
                            bDate
                        );
                    }
                )[0];

        }, [matches]);


    const hasLiveMatch =
        matches.some(
            match =>
                match.status ===
                "LIVE"
        );


    function formatDate(
        match: Match
    ) {

        if (!match.match_date) {

            return "Date TBD";
        }

        return new Date(
            `${match.match_date}T00:00:00`
        ).toLocaleDateString(
            undefined,
            {
                month: "short",
                day: "numeric",
                year: "numeric"
            }
        );
    }


    function getScore(
        match: Match
    ) {

        const sets =
            match.live_state?.sets;

        if (
            !Array.isArray(sets) ||
            sets.length === 0
        ) {

            return "—";
        }

        const score =
            sets
                .map(set => {

                    if (
                        !set ||
                        typeof set !==
                        "object"
                    ) {

                        return "";
                    }

                    const typedSet =
                        set as {
                            a?: number;
                            b?: number;
                        };

                    if (
                        typeof typedSet.a !==
                        "number" ||
                        typeof typedSet.b !==
                        "number"
                    ) {

                        return "";
                    }

                    return `${typedSet.a}-${typedSet.b}`;
                })
                .filter(Boolean)
                .join(", ");

        return score || "—";
    }


    function statusLabel(
        match: Match
    ) {

        if (
            match.status ===
            "COMPLETED"
        ) {

            const outcome =
                outcomeById.get(
                    String(match.id)
                );

            if (
                outcome === "win"
            ) {

                return "Won";
            }

            if (
                outcome === "loss"
            ) {

                return "Lost";
            }

            return "Completed";
        }

        if (
            match.status ===
            "SCHEDULED"
        ) {

            return "Scheduled";
        }

        if (
            match.status ===
            "LIVE"
        ) {

            return "Live";
        }

        return match.status;
    }


    function statusClass(
        match: Match
    ) {

        if (
            match.status ===
            "COMPLETED"
        ) {

            const outcome =
                outcomeById.get(
                    String(match.id)
                );

            if (
                outcome === "win"
            ) {

                return "won";
            }

            if (
                outcome === "loss"
            ) {

                return "lost";
            }

            return "completed";
        }

        return match.status
            .toLowerCase();
    }


    if (loading) {

        return (
            <div className="matches-page">

                <div className="matches-state-card">
                    Loading matches...
                </div>

            </div>
        );
    }


    return (

        <div className="matches-page">

            <header className="matches-header">

                <div className="matches-title-row">

                    <span
                        className="matches-title-icon"
                        aria-hidden="true"
                    >
                        ◫
                    </span>

                    <div>

                        <h1>
                            Matches
                        </h1>

                        <p>
                            View, manage and analyse all your matches. Every match tells a story.
                        </p>

                    </div>

                </div>


                <div className="matches-header-actions">

                    <label className="matches-header-search">

                        <span>
                            ⌕
                        </span>

                        <input
                            value={search}
                            onChange={
                                event =>
                                    setSearch(
                                        event.target.value
                                    )
                            }
                            placeholder="Search matches..."
                        />

                    </label>


                    <button
                        className="create-match-button"
                        type="button"
                        onClick={createMatch}
                    >
                        <span>
                            ＋
                        </span>

                        New Match
                    </button>


                    <PageHelp />

                </div>

            </header>


            <FirstVisitTutorial
                pageKey="matches"
                title="Every match, in one place"
                description="Browse your match history, filter the list, start scheduled matches and open completed matches for analytics."
                screenshot="/tutorial/matches.png"
            />


            <section className="match-kpi-grid">

                <article className="match-kpi-card">

                    <div className="match-kpi-icon kpi-green">
                        ▣
                    </div>

                    <div>

                        <span>
                            Total Matches
                        </span>

                        <strong>
                            {matches.length}
                        </strong>

                        <small>
                            {completedMatches.length} completed
                        </small>

                    </div>

                </article>


                <article className="match-kpi-card">

                    <div className="match-kpi-icon kpi-blue">
                        ♛
                    </div>

                    <div>

                        <span>
                            Win Rate
                        </span>

                        <strong>
                            {winRate}%
                        </strong>

                        <small>
                            {wins} wins
                        </small>

                    </div>

                </article>


                <article className="match-kpi-card">

                    <div className="match-kpi-icon kpi-yellow">
                        ◉
                    </div>

                    <div>

                        <span>
                            Sets Won
                        </span>

                        <strong>
                            {setsWon}
                        </strong>

                        <small>
                            Across completed matches
                        </small>

                    </div>

                </article>


                <article className="match-kpi-card">

                    <div className="match-kpi-icon kpi-purple">
                        ◷
                    </div>

                    <div>

                        <span>
                            Total Play Time
                        </span>

                        <strong>
                            {totalPlayTime}
                        </strong>

                        <small>
                            Recorded match time
                        </small>

                    </div>

                </article>

            </section>


            <nav
                className="match-tabs"
                aria-label="Match status"
            >

                {(
                    [
                        "All Matches",
                        "Completed",
                        "Live",
                        "Scheduled"
                    ] as MatchTab[]
                ).map(tab => (

                    <button
                        key={tab}
                        type="button"
                        className={
                            selectedTab === tab
                                ? "active"
                                : ""
                        }
                        onClick={() =>
                            setSelectedTab(tab)
                        }
                    >

                        {tab}

                        <span>

                            {
                                tab ===
                                "All Matches"
                                    ? matches.length

                                    : tab ===
                                    "Completed"
                                        ? matches.filter(
                                            match =>
                                                match.status ===
                                                "COMPLETED"
                                        ).length

                                        : tab ===
                                        "Live"
                                            ? matches.filter(
                                                match =>
                                                    match.status ===
                                                    "LIVE"
                                            ).length

                                            : matches.filter(
                                                match =>
                                                    match.status ===
                                                    "SCHEDULED"
                                            ).length
                            }

                        </span>

                    </button>

                ))}

            </nav>


            <section className="match-filter-bar">

                <label className="match-search-box">

                    <span>
                        ⌕
                    </span>

                    <input
                        value={search}
                        onChange={
                            event =>
                                setSearch(
                                    event.target.value
                                )
                        }
                        placeholder="Search player or opponent..."
                    />

                </label>


                <select
                    value={playerFilter}
                    onChange={
                        event =>
                            setPlayerFilter(
                                event.target.value
                            )
                    }
                >

                    <option value="all">
                        All Players
                    </option>

                    {playerOptions.map(
                        player => (

                            <option
                                key={player.id}
                                value={String(
                                    player.id
                                )}
                            >
                                {player.first_name}{" "}
                                {player.last_name}
                            </option>

                        )
                    )}

                </select>


                <select
                    value={opponentFilter}
                    id="opponents"
                    aria-label="Filter matches by opponent"
                    onChange={
                        event =>
                            setOpponentFilter(
                                event.target.value
                            )
                    }
                >

                    <option value="all">
                        All Opponents
                    </option>

                    {opponentOptions.map(
                        opponent => (

                            <option
                                key={opponent}
                                value={opponent}
                            >
                                {opponent}
                            </option>

                        )
                    )}

                </select>


                <select
                    value={surfaceFilter}
                    onChange={
                        event =>
                            setSurfaceFilter(
                                event.target.value
                            )
                    }
                >

                    <option value="all">
                        All Surfaces
                    </option>

                    {surfaceOptions.map(
                        surface => (

                            <option
                                key={surface}
                                value={surface}
                            >
                                {surface}
                            </option>

                        )
                    )}

                </select>


                <select
                    value={typeFilter}
                    onChange={
                        event =>
                            setTypeFilter(
                                event.target.value
                            )
                    }
                >

                    <option value="all">
                        All Match Types
                    </option>

                    {typeOptions.map(
                        type => (

                            <option
                                key={type}
                                value={type}
                            >
                                {type}
                            </option>

                        )
                    )}

                </select>

            </section>


            {error && (

                <div className="matches-error">
                    {error}
                </div>

            )}


            <div className="matches-layout">

                <main className="matches-table-panel">

                    <div className="matches-panel-heading">

                        <div>

                            <h2>
                                Match History
                            </h2>

                            <p>
                                {filteredMatches.length} matches shown
                            </p>

                        </div>

                    </div>


                    <div className="matches-table-wrap">

                        <table className="matches-table">

                            <thead>

                                <tr>

                                    <th>
                                        Date
                                    </th>

                                    <th>
                                        Player
                                    </th>

                                    <th>
                                        Opponent
                                    </th>

                                    <th>
                                        Score
                                    </th>

                                    <th>
                                        Surface
                                    </th>

                                    <th>
                                        Type
                                    </th>

                                    <th>
                                        Status
                                    </th>

                                    <th aria-label="Actions" />

                                </tr>

                            </thead>


                            <tbody>

                                {filteredMatches.map(
                                    match => {

                                        const player =
                                            getPlayer(
                                                match.player_id
                                            );

                                        const isScheduled =
                                            match.status ===
                                            "SCHEDULED";

                                        const isLive =
                                            match.status ===
                                            "LIVE";

                                        return (

                                            <tr
                                                key={match.id}
                                                onClick={() => {

                                                    if (
                                                        isLive
                                                    ) {

                                                        openLiveMatch(
                                                            match.id
                                                        );

                                                    } else if (
                                                        match.status ===
                                                        "COMPLETED"
                                                    ) {

                                                        viewMatchAnalytics(
                                                            match.id
                                                        );
                                                    }
                                                }}
                                                className={
                                                    isLive ||
                                                    match.status ===
                                                    "COMPLETED"
                                                        ? "clickable-row"
                                                        : ""
                                                }
                                            >

                                                <td>

                                                    <div className="match-date-cell">

                                                        <strong>
                                                            {formatDate(
                                                                match
                                                            )}
                                                        </strong>

                                                        <span>
                                                            {
                                                                match.start_time
                                                                    ?.slice(
                                                                        0,
                                                                        5
                                                                    ) ??
                                                                "Time TBD"
                                                            }
                                                        </span>

                                                    </div>

                                                </td>


                                                <td>

                                                    <div className="match-person-cell">

                                                        <span className="match-person-avatar">

                                                            {
                                                                player?.photo
                                                                    ? (
                                                                        <img
                                                                            src={
                                                                                player.photo
                                                                            }
                                                                            alt=""
                                                                        />
                                                                    )
                                                                    : getPlayerName(
                                                                        match.player_id
                                                                    ).charAt(
                                                                        0
                                                                    )
                                                            }

                                                        </span>

                                                        <strong>
                                                            {getPlayerName(
                                                                match.player_id
                                                            )}
                                                        </strong>

                                                    </div>

                                                </td>


                                                <td>

                                                    <div className="match-person-cell">

                                                        <span className="match-opponent-avatar">
                                                            {
                                                                match.opponent_name
                                                                    .charAt(
                                                                        0
                                                                    )
                                                                    .toUpperCase()
                                                            }
                                                        </span>

                                                        <strong>
                                                            {match.opponent_name}
                                                        </strong>

                                                    </div>

                                                </td>


                                                <td>

                                                    <strong className="match-score-text">
                                                        {getScore(
                                                            match
                                                        )}
                                                    </strong>

                                                </td>


                                                <td>

                                                    <span
                                                        className={
                                                            `surface-badge surface-${
                                                                match.court_surface
                                                                    .toLowerCase()
                                                                    .replace(
                                                                        /\s+/g,
                                                                        "-"
                                                                    )
                                                            }`
                                                        }
                                                    >
                                                        {match.court_surface}
                                                    </span>

                                                </td>


                                                <td>

                                                    <span className="match-type-text">
                                                        {match.match_type}
                                                    </span>

                                                </td>


                                                <td>

                                                    <span
                                                        className={
                                                            `status-badge status-${statusClass(
                                                                match
                                                            )}`
                                                        }
                                                    >

                                                        <i />

                                                        {statusLabel(
                                                            match
                                                        )}

                                                    </span>

                                                </td>


                                                <td>

                                                    {
                                                        isScheduled
                                                            ? (

                                                                <button
                                                                    type="button"
                                                                    className="table-start-button"
                                                                    disabled={
                                                                        startingId ===
                                                                        match.id ||
                                                                        hasLiveMatch
                                                                    }
                                                                    onClick={
                                                                        event => {

                                                                            event.stopPropagation();

                                                                            startMatch(
                                                                                match
                                                                            );
                                                                        }
                                                                    }
                                                                >
                                                                    {
                                                                        startingId ===
                                                                        match.id
                                                                            ? "Starting..."
                                                                            : "Start"
                                                                    }
                                                                </button>

                                                            )
                                                            : (

                                                                <button
                                                                    type="button"
                                                                    className="table-more-button"
                                                                    aria-label="Open match"
                                                                    onClick={
                                                                        event => {

                                                                            event.stopPropagation();

                                                                            if (
                                                                                isLive
                                                                            ) {

                                                                                openLiveMatch(
                                                                                    match.id
                                                                                );

                                                                            } else {

                                                                                viewMatchAnalytics(
                                                                                    match.id
                                                                                );
                                                                            }
                                                                        }
                                                                    }
                                                                >
                                                                    ⋯
                                                                </button>

                                                            )
                                                    }

                                                </td>

                                            </tr>

                                        );
                                    }
                                )}

                            </tbody>

                        </table>


                        {
                            filteredMatches.length ===
                            0 && (

                                <div className="matches-empty">

                                    <span>
                                        ◫
                                    </span>

                                    <strong>
                                        No matches found
                                    </strong>

                                    <p>
                                        Try changing the filters or create a new match.
                                    </p>

                                </div>

                            )
                        }

                    </div>

                </main>


                <aside className="matches-side-column">

                    <section className="matches-side-card calendar-card">

                        <div className="side-card-heading">

                            <div>

                                <h2>
                                    Match Calendar
                                </h2>

                                <p>
                                    {
                                        calendarMonth.toLocaleDateString(
                                            undefined,
                                            {
                                                month: "long",
                                                year: "numeric"
                                            }
                                        )
                                    }
                                </p>

                            </div>


                            <div className="calendar-controls">

                                <button
                                    type="button"
                                    onClick={() =>
                                        setCalendarMonth(
                                            current =>
                                                new Date(
                                                    current.getFullYear(),
                                                    current.getMonth() -
                                                    1,
                                                    1
                                                )
                                        )
                                    }
                                >
                                    ‹
                                </button>


                                <button
                                    type="button"
                                    onClick={() =>
                                        setCalendarMonth(
                                            current =>
                                                new Date(
                                                    current.getFullYear(),
                                                    current.getMonth() +
                                                    1,
                                                    1
                                                )
                                        )
                                    }
                                >
                                    ›
                                </button>

                            </div>

                        </div>


                        <div className="mini-calendar-weekdays">

                            {
                                [
                                    "S",
                                    "M",
                                    "T",
                                    "W",
                                    "T",
                                    "F",
                                    "S"
                                ].map(
                                    (
                                        day,
                                        index
                                    ) => (

                                        <span
                                            key={
                                                `${day}-${index}`
                                            }
                                        >
                                            {day}
                                        </span>

                                    )
                                )
                            }

                        </div>


                        <div className="mini-calendar-grid">

                            {
                                calendarDays.map(
                                    day => {

                                        const key =
                                            dateKey(day);

                                        const dayMatches =
                                            matchesByDate.get(
                                                key
                                            ) ?? [];

                                        const isCurrentMonth =
                                            day.getMonth() ===
                                            calendarMonth.getMonth();

                                        const selected =
                                            key ===
                                            selectedDateKey;

                                        return (

                                            <button
                                                key={key}
                                                type="button"
                                                className={
                                                    [
                                                        "mini-calendar-day",
                                                        !isCurrentMonth
                                                            ? "outside"
                                                            : "",
                                                        selected
                                                            ? "selected"
                                                            : "",
                                                        dayMatches.length >
                                                        0
                                                            ? "has-match"
                                                            : ""
                                                    ]
                                                        .filter(
                                                            Boolean
                                                        )
                                                        .join(
                                                            " "
                                                        )
                                                }
                                                onClick={() =>
                                                    setSelectedCalendarDate(
                                                        day
                                                    )
                                                }
                                            >

                                                {day.getDate()}

                                                {
                                                    dayMatches.length >
                                                    0 && (
                                                        <i />
                                                    )
                                                }

                                            </button>

                                        );
                                    }
                                )
                            }

                        </div>


                        {
                            selectedDayMatches.length >
                            0 && (

                                <div className="selected-day-match">

                                    <span>
                                        Selected date
                                    </span>

                                    <strong>
                                        {
                                            getPlayerName(
                                                selectedDayMatches[0]
                                                    .player_id
                                            )
                                        }{" "}
                                        vs{" "}
                                        {
                                            selectedDayMatches[0]
                                                .opponent_name
                                        }
                                    </strong>

                                </div>

                            )
                        }

                    </section>


                    <section className="matches-side-card next-match-card">

                        <div className="side-card-heading">

                            <div>

                                <h2>
                                    Next Match
                                </h2>

                                <p>
                                    Upcoming schedule
                                </p>

                            </div>

                            <span className="next-match-icon">
                                ◷
                            </span>

                        </div>


                        {
                            upcomingMatch
                                ? (
                                    <>

                                        <div className="next-match-date">

                                            <strong>
                                                {formatDate(
                                                    upcomingMatch
                                                )}
                                            </strong>

                                            <span>
                                                {
                                                    upcomingMatch
                                                        .start_time
                                                        ?.slice(
                                                            0,
                                                            5
                                                        ) ??
                                                    "Time TBD"
                                                }
                                            </span>

                                        </div>


                                        <div className="next-match-versus">

                                            <div>

                                                <span className="mini-avatar">
                                                    {
                                                        getPlayerName(
                                                            upcomingMatch.player_id
                                                        ).charAt(
                                                            0
                                                        )
                                                    }
                                                </span>

                                                <strong>
                                                    {
                                                        getPlayerName(
                                                            upcomingMatch.player_id
                                                        )
                                                    }
                                                </strong>

                                            </div>


                                            <span>
                                                VS
                                            </span>


                                            <div>

                                                <span className="mini-avatar opponent">
                                                    {
                                                        upcomingMatch
                                                            .opponent_name
                                                            .charAt(
                                                                0
                                                            )
                                                            .toUpperCase()
                                                    }
                                                </span>

                                                <strong>
                                                    {
                                                        upcomingMatch
                                                            .opponent_name
                                                    }
                                                </strong>

                                            </div>

                                        </div>


                                        <div className="next-match-meta">

                                            <span>
                                                {
                                                    upcomingMatch
                                                        .court_surface
                                                }
                                            </span>

                                            <span>
                                                {
                                                    upcomingMatch
                                                        .match_type
                                                }
                                            </span>

                                        </div>


                                        <button
                                            type="button"
                                            className="next-match-start"
                                            disabled={
                                                startingId ===
                                                upcomingMatch.id ||
                                                hasLiveMatch
                                            }
                                            onClick={() =>
                                                startMatch(
                                                    upcomingMatch
                                                )
                                            }
                                        >
                                            {
                                                startingId ===
                                                upcomingMatch.id
                                                    ? "Starting..."
                                                    : "Start Match"
                                            }
                                        </button>

                                    </>
                                )
                                : (

                                    <div className="side-empty">
                                        No scheduled match.
                                    </div>

                                )
                        }

                    </section>


                    <section className="matches-side-card activity-card">

                        <div className="side-card-heading">

                            <div>

                                <h2>
                                    Recent Activity
                                </h2>

                                <p>
                                    Latest match updates
                                </p>

                            </div>

                        </div>


                        <div className="activity-list">

                            {
                                recentActivity.map(
                                    match => (

                                        <button
                                            type="button"
                                            key={match.id}
                                            className="activity-item"
                                            onClick={() => {

                                                if (
                                                    match.status ===
                                                    "LIVE"
                                                ) {

                                                    openLiveMatch(
                                                        match.id
                                                    );

                                                } else if (
                                                    match.status ===
                                                    "COMPLETED"
                                                ) {

                                                    viewMatchAnalytics(
                                                        match.id
                                                    );
                                                }
                                            }}
                                        >

                                            <span
                                                className={
                                                    `activity-dot ${statusClass(
                                                        match
                                                    )}`
                                                }
                                            />

                                            <span>

                                                <strong>
                                                    {
                                                        getPlayerName(
                                                            match.player_id
                                                        )
                                                    }{" "}
                                                    vs{" "}
                                                    {
                                                        match.opponent_name
                                                    }
                                                </strong>

                                                <small>
                                                    {
                                                        statusLabel(
                                                            match
                                                        )
                                                    }{" "}
                                                    ·{" "}
                                                    {
                                                        formatDate(
                                                            match
                                                        )
                                                    }
                                                </small>

                                            </span>

                                        </button>

                                    )
                                )
                            }


                            {
                                recentActivity.length ===
                                0 && (

                                    <div className="side-empty">
                                        No recent activity.
                                    </div>

                                )
                            }

                        </div>

                    </section>


                    <blockquote className="match-quote-card">
                        “Every match tells a story. Track the details,
                        learn from the patterns, and take the next point.”
                    </blockquote>

                </aside>

            </div>

        </div>
    );
}


export default MatchesPage;
