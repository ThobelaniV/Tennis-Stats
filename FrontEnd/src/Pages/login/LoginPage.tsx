import {
    useState,
    type FormEvent,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    useAuth,
} from "../../context/AuthContext";

import "./LoginPage.css";


function LoginPage() {

    const {
        login,
    } = useAuth();

    const navigate =
        useNavigate();


    const [
        email,
        setEmail,
    ] = useState("");


    const [
        password,
        setPassword,
    ] = useState("");


    const [
        showPassword,
        setShowPassword,
    ] = useState(false);


    const [
        rememberMe,
        setRememberMe,
    ] = useState(false);


    const [
        error,
        setError,
    ] = useState("");


    const [
        submitting,
        setSubmitting,
    ] = useState(false);


    const handleSubmit =
        async (
            event: FormEvent,
        ) => {

            event.preventDefault();

            setError("");


            if (
                !email.trim() ||
                !password
            ) {

                setError(
                    "Please enter your email and password.",
                );

                return;
            }


            try {

                setSubmitting(
                    true,
                );


                await login(
                    email.trim(),
                    password,
                );


                navigate(
                    "/dashboard",
                    {
                        replace: true,
                    },
                );

            } catch (error) {

                if (
                    error instanceof Error
                ) {

                    setError(
                        error.message,
                    );

                } else {

                    setError(
                        "Unable to sign in. Please try again.",
                    );
                }

            } finally {

                setSubmitting(
                    false,
                );
            }
        };


    return (

        <main className="login-page">

            {/* ================================
                LEFT SIDE
            ================================= */}

            <section className="login-hero">

                <div className="login-hero-overlay" />


                <div className="login-hero-content">

                    {/* BRAND */}

                    <div className="login-logo">

                        <div className="login-logo-ball">
                            <span />
                        </div>


                        <div className="login-logo-copy">

                            <strong>
                                MatchPoint
                            </strong>

                            <span>
                                TRACK. ANALYSE. IMPROVE.
                            </span>

                        </div>

                    </div>


                    {/* HERO MESSAGE */}

                    <div className="login-hero-message">

                        <h1>

                            More Than

                            <span>
                                Match Results.
                            </span>

                        </h1>


                        <p>
                            Turn every match into insights,
                            progress and better players.
                        </p>

                    </div>


                    {/* FEATURES */}

                    <div className="login-features">

                        <div className="login-feature">

                            <div className="login-feature-icon">
                                <span className="bar bar-one" />
                                <span className="bar bar-two" />
                                <span className="bar bar-three" />
                            </div>

                            <strong>
                                Track
                            </strong>

                            <p>
                                Log matches
                                <br />
                                in real time
                            </p>

                        </div>


                        <div className="login-feature">

                            <div className="login-feature-icon">
                                <span className="trend-line">
                                    ↗
                                </span>
                            </div>

                            <strong>
                                Analyse
                            </strong>

                            <p>
                                Discover
                                <br />
                                key insights
                            </p>

                        </div>


                        <div className="login-feature">

                            <div className="login-feature-icon">
                                <span className="people-icon">
                                    ♙
                                </span>
                            </div>

                            <strong>
                                Improve
                            </strong>

                            <p>
                                Build stronger
                                <br />
                                players
                            </p>

                        </div>

                    </div>


                    {/* BOTTOM MESSAGE */}

                    <div className="login-hero-quote">

                        <span>
                            Better Players
                        </span>

                        <span>
                            Brighter Journeys.
                        </span>

                        <i />

                    </div>

                </div>

            </section>


            {/* ================================
                RIGHT SIDE
            ================================= */}

            <section className="login-panel">

                <div className="login-panel-inner">

                    {/* SIGN UP TOP */}

                    <div className="login-signup-top">

                        <span>
                            New to MatchPoint?
                        </span>


                        <button
                            type="button"
                            onClick={
                                () =>
                                    navigate(
                                        "/signup",
                                    )
                            }
                            disabled={
                                submitting
                            }
                        >
                            Create an account
                        </button>

                    </div>


                    {/* LOGIN CARD */}

                    <form
                        className="login-card"
                        onSubmit={
                            handleSubmit
                        }
                    >

                        <div className="login-card-heading">

                            <h2>
                                Welcome back
                            </h2>

                            <p>
                                Log in to continue tracking,
                                analysing and improving with
                                MatchPoint.
                            </p>

                        </div>


                        {/* ERROR */}

                        {error && (

                            <div
                                className="login-error"
                                role="alert"
                            >
                                <span>
                                    !
                                </span>

                                {error}
                            </div>

                        )}


                        {/* EMAIL */}

                        <div className="login-input-group">

                            <div className="login-input-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <path
                                        d="M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Z"
                                    />

                                    <path
                                        d="m3 7 9 6 9-6"
                                    />
                                </svg>

                            </div>


                            <div className="login-input-content">

                                <label
                                    htmlFor="login-email"
                                >
                                    Email address
                                </label>

                                <input
                                    id="login-email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={
                                        email
                                    }
                                    onChange={
                                        event =>
                                            setEmail(
                                                event.target.value,
                                            )
                                    }
                                    autoComplete="email"
                                    required
                                    disabled={
                                        submitting
                                    }
                                />

                            </div>

                        </div>


                        {/* PASSWORD */}

                        <div className="login-input-group">

                            <div className="login-input-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <rect
                                        x="5"
                                        y="10"
                                        width="14"
                                        height="11"
                                        rx="2"
                                    />

                                    <path
                                        d="M8 10V7a4 4 0 0 1 8 0v3"
                                    />
                                </svg>

                            </div>


                            <div className="login-input-content">

                                <label
                                    htmlFor="login-password"
                                >
                                    Password
                                </label>

                                <input
                                    id="login-password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Enter your password"
                                    value={
                                        password
                                    }
                                    onChange={
                                        event =>
                                            setPassword(
                                                event.target.value,
                                            )
                                    }
                                    autoComplete="current-password"
                                    required
                                    disabled={
                                        submitting
                                    }
                                />

                            </div>


                            <button
                                className="password-toggle"
                                type="button"
                                aria-label={
                                    showPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                onClick={
                                    () =>
                                        setShowPassword(
                                            current =>
                                                !current,
                                        )
                                }
                                disabled={
                                    submitting
                                }
                            >

                                {showPassword ? "●" : "◉"}

                            </button>

                        </div>


                        {/* REMEMBER */}

                        <div className="login-options">

                            <label className="remember-option">

                                <input
                                    type="checkbox"
                                    checked={
                                        rememberMe
                                    }
                                    onChange={
                                        event =>
                                            setRememberMe(
                                                event.target.checked,
                                            )
                                    }
                                />

                                <span className="custom-checkbox">
                                    ✓
                                </span>

                                <span>
                                    Remember me
                                </span>

                            </label>


                            <button
                                className="forgot-password"
                                type="button"
                            >
                                Forgot password?
                            </button>

                        </div>


                        {/* LOGIN */}

                        <button
                            className="login-button"
                            type="submit"
                            disabled={
                                submitting
                            }
                        >

                            <span>

                                {
                                    submitting
                                        ? "Logging in..."
                                        : "Log in"
                                }

                            </span>


                            {!submitting && (

                                <span className="login-arrow">
                                    →
                                </span>

                            )}

                        </button>


                        {/* BOTTOM QUOTE */}

                        <div className="login-bottom-quote">

                            <span />

                            <p>
                                “Disciplined today,
                                better tennis tomorrow.”
                            </p>

                            <strong>
                                MatchPoint
                            </strong>

                        </div>

                    </form>

                </div>

            </section>

        </main>
    );
}


export default LoginPage;