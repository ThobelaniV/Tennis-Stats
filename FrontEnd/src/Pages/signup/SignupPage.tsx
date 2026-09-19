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

import "./SignupPage.css";


function SignupPage() {

    const {
        signup,
    } = useAuth();

    const navigate =
        useNavigate();


    const [
        fullName,
        setFullName,
    ] = useState("");


    const [
        email,
        setEmail,
    ] = useState("");


    const [
        password,
        setPassword,
    ] = useState("");


    const [
        confirmPassword,
        setConfirmPassword,
    ] = useState("");


    const [
        showPassword,
        setShowPassword,
    ] = useState(false);


    const [
        showConfirmPassword,
        setShowConfirmPassword,
    ] = useState(false);


    const [
        agreeToTerms,
        setAgreeToTerms,
    ] = useState(false);


    const [
        error,
        setError,
    ] = useState("");


    const [
        submitting,
        setSubmitting,
    ] = useState(false);


    const validatePassword = (
        value: string,
    ): string | null => {

        if (value.length < 8) {

            return "Password must be at least 8 characters long.";
        }


        if (!/[A-Z]/.test(value)) {

            return "Password must contain at least one uppercase letter.";
        }


        if (!/[a-z]/.test(value)) {

            return "Password must contain at least one lowercase letter.";
        }


        if (!/[0-9]/.test(value)) {

            return "Password must contain at least one number.";
        }


        if (!/[^A-Za-z0-9]/.test(value)) {

            return "Password must contain at least one special character.";
        }


        const passwordBytes =
            new TextEncoder()
                .encode(value)
                .length;


        if (passwordBytes > 72) {

            return "Password is too long.";
        }


        return null;
    };


    const passwordChecks = {

        length:
            password.length >= 8,

        uppercase:
            /[A-Z]/.test(password),

        lowercase:
            /[a-z]/.test(password),

        number:
            /[0-9]/.test(password),

        special:
            /[^A-Za-z0-9]/.test(password),
    };


    const handleSubmit =
        async (
            event: FormEvent,
        ) => {

            event.preventDefault();

            setError("");


            const cleanName =
                fullName.trim();

            const cleanEmail =
                email.trim();


            if (!cleanName) {

                setError(
                    "Please enter your full name.",
                );

                return;
            }


            if (!cleanEmail) {

                setError(
                    "Please enter your email address.",
                );

                return;
            }


            const passwordError =
                validatePassword(
                    password,
                );


            if (passwordError) {

                setError(
                    passwordError,
                );

                return;
            }


            if (
                password !==
                confirmPassword
            ) {

                setError(
                    "Passwords do not match.",
                );

                return;
            }


            if (!agreeToTerms) {

                setError(
                    "Please agree to the Terms of Service and Privacy Policy.",
                );

                return;
            }


            try {

                setSubmitting(
                    true,
                );


                await signup(
                    cleanName,
                    cleanEmail,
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
                        "Unable to create your account. Please try again.",
                    );
                }

            } finally {

                setSubmitting(
                    false,
                );
            }
        };


    return (

        <main className="signup-page">

            {/* =====================================
                LEFT HERO
            ====================================== */}

            <section className="signup-hero">

                <div className="signup-hero-overlay" />


                <div className="signup-hero-content">

                    <div className="signup-logo">

                        <div className="signup-logo-ball" />


                        <div className="signup-logo-copy">

                            <strong>
                                MatchPoint
                            </strong>

                            <span>
                                TRACK. ANALYSE. IMPROVE.
                            </span>

                        </div>

                    </div>


                    <div className="signup-hero-message">

                        <h1>

                            Build Better

                            <span>
                                Players.</span>

                        </h1>


                        <p>
                            Turn every match into insights,
                            progress and better performance.
                        </p>

                    </div>


                    <div className="signup-features">

                        <div className="signup-feature">

                            <div className="signup-feature-icon">

                                <span className="signup-bars">

                                    <i />
                                    <i />
                                    <i />

                                </span>

                            </div>


                            <strong>
                                Track
                            </strong>

                            <p>
                                Capture every
                                <br />
                                important point
                            </p>

                        </div>


                        <div className="signup-feature">

                            <div className="signup-feature-icon">
                                ↗
                            </div>

                            <strong>
                                Analyse
                            </strong>

                            <p>
                                Discover
                                <br />
                                match patterns
                            </p>

                        </div>


                        <div className="signup-feature">

                            <div className="signup-feature-icon">
                                ◎
                            </div>

                            <strong>
                                Improve
                            </strong>

                            <p>
                                Turn insights
                                <br />
                                into progress
                            </p>

                        </div>

                    </div>


                    <div className="signup-hero-quote">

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


            {/* =====================================
                RIGHT SIGNUP PANEL
            ====================================== */}

            <section className="signup-panel">

                <div className="signup-panel-inner">

                    <div className="signup-login-top">

                        <span>
                            Already have an account?
                        </span>


                        <button
                            type="button"
                            onClick={
                                () =>
                                    navigate(
                                        "/login",
                                    )
                            }
                            disabled={
                                submitting
                            }
                        >
                            Log in
                        </button>

                    </div>


                    <form
                        className="signup-card"
                        onSubmit={
                            handleSubmit
                        }
                    >

                        <div className="signup-card-heading">

                            <h2>
                                Create your account
                            </h2>

                            <p>
                                Start tracking matches,
                                analysing performance and
                                building better players.
                            </p>

                        </div>


                        {error && (

                            <div
                                className="signup-error"
                                role="alert"
                            >

                                <span>
                                    !
                                </span>

                                {error}

                            </div>

                        )}


                        {/* FULL NAME */}

                        <div className="signup-input-group">

                            <div className="signup-input-icon">

                                <svg
                                    viewBox="0 0 24 24"
                                    aria-hidden="true"
                                >
                                    <circle
                                        cx="12"
                                        cy="8"
                                        r="4"
                                    />

                                    <path
                                        d="M4 21a8 8 0 0 1 16 0"
                                    />
                                </svg>

                            </div>


                            <div className="signup-input-content">

                                <label
                                    htmlFor="signup-name"
                                >
                                    Full name
                                </label>

                                <input
                                    id="signup-name"
                                    type="text"
                                    placeholder="Enter your full name"
                                    value={
                                        fullName
                                    }
                                    onChange={
                                        event =>
                                            setFullName(
                                                event.target.value,
                                            )
                                    }
                                    autoComplete="name"
                                    required
                                    disabled={
                                        submitting
                                    }
                                />

                            </div>

                        </div>


                        {/* EMAIL */}

                        <div className="signup-input-group">

                            <div className="signup-input-icon">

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


                            <div className="signup-input-content">

                                <label
                                    htmlFor="signup-email"
                                >
                                    Email address
                                </label>

                                <input
                                    id="signup-email"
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

                        <div className="signup-input-group">

                            <div className="signup-input-icon">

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


                            <div className="signup-input-content">

                                <label
                                    htmlFor="signup-password"
                                >
                                    Password
                                </label>

                                <input
                                    id="signup-password"
                                    type={
                                        showPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Create a password"
                                    value={
                                        password
                                    }
                                    onChange={
                                        event =>
                                            setPassword(
                                                event.target.value,
                                            )
                                    }
                                    autoComplete="new-password"
                                    required
                                    minLength={
                                        8
                                    }
                                    disabled={
                                        submitting
                                    }
                                />

                            </div>


                            <button
                                className="signup-password-toggle"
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
                                ◉
                            </button>

                        </div>


                        {/* PASSWORD REQUIREMENTS */}

                        {password && (

                            <div className="password-requirements">

                                <span
                                    className={
                                        passwordChecks.length
                                            ? "valid"
                                            : ""
                                    }
                                >
                                    ✓ 8+ characters
                                </span>

                                <span
                                    className={
                                        passwordChecks.uppercase &&
                                        passwordChecks.lowercase
                                            ? "valid"
                                            : ""
                                    }
                                >
                                    ✓ Upper & lowercase
                                </span>

                                <span
                                    className={
                                        passwordChecks.number
                                            ? "valid"
                                            : ""
                                    }
                                >
                                    ✓ Number
                                </span>

                                <span
                                    className={
                                        passwordChecks.special
                                            ? "valid"
                                            : ""
                                    }
                                >
                                    ✓ Special character
                                </span>

                            </div>

                        )}


                        {/* CONFIRM PASSWORD */}

                        <div className="signup-input-group">

                            <div className="signup-input-icon">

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


                            <div className="signup-input-content">

                                <label
                                    htmlFor="signup-confirm-password"
                                >
                                    Confirm password
                                </label>

                                <input
                                    id="signup-confirm-password"
                                    type={
                                        showConfirmPassword
                                            ? "text"
                                            : "password"
                                    }
                                    placeholder="Confirm your password"
                                    value={
                                        confirmPassword
                                    }
                                    onChange={
                                        event =>
                                            setConfirmPassword(
                                                event.target.value,
                                            )
                                    }
                                    autoComplete="new-password"
                                    required
                                    disabled={
                                        submitting
                                    }
                                />

                            </div>


                            <button
                                className="signup-password-toggle"
                                type="button"
                                aria-label={
                                    showConfirmPassword
                                        ? "Hide password"
                                        : "Show password"
                                }
                                onClick={
                                    () =>
                                        setShowConfirmPassword(
                                            current =>
                                                !current,
                                        )
                                }
                                disabled={
                                    submitting
                                }
                            >
                                ◉
                            </button>

                        </div>


                        {/* TERMS */}

                        <label className="signup-terms">

                            <input
                                type="checkbox"
                                checked={
                                    agreeToTerms
                                }
                                onChange={
                                    event =>
                                        setAgreeToTerms(
                                            event.target.checked,
                                        )
                                }
                                disabled={
                                    submitting
                                }
                            />

                            <span className="signup-checkbox">
                                ✓
                            </span>

                            <span>
                                I agree to the{" "}
                                <strong>
                                    Terms of Service
                                </strong>
                                {" "}and{" "}
                                <strong>
                                    Privacy Policy
                                </strong>
                            </span>

                        </label>


                        {/* SUBMIT */}

                        <button
                            className="signup-button-submit"
                            type="submit"
                            disabled={
                                submitting
                            }
                        >

                            <span>

                                {
                                    submitting
                                        ? "Creating account..."
                                        : "Create account"
                                }

                            </span>


                            {!submitting && (

                                <span className="signup-arrow">
                                    →
                                </span>

                            )}

                        </button>


                        <div className="signup-bottom">

                            <span />

                            <p>
                                “Every great player starts
                                with a single point.”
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


export default SignupPage;