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

        /*
         * bcrypt accepts a maximum of 72 UTF-8 bytes.
         * This check matches the backend validation.
         */
        const passwordBytes =
            new TextEncoder()
                .encode(value)
                .length;

        if (passwordBytes > 72) {
            return "Password is too long.";
        }

        return null;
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


            try {
                setSubmitting(
                    true,
                );


                /*
                 * AuthContext sends:
                 *
                 * POST /auth/signup
                 *
                 * {
                 *   name,
                 *   email,
                 *   password
                 * }
                 */
                await signup(
                    cleanName,
                    cleanEmail,
                    password,
                );


                /*
                 * The backend returns a JWT when signup
                 * succeeds, so the new coach is already
                 * authenticated.
                 */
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
        <div className="signup-page">

            <div className="signup-brand">

                <h1>
                    <span>
                        Match
                    </span>
                    Stats
                </h1>

                <p>
                    Turn every match into actionable insights - Kamva Poswa
                </p>

            </div>


            <form
                className="signup-card"
                onSubmit={
                    handleSubmit
                }
            >

                <h2>
                    Sign up
                </h2>


                {error && (
                    <div
                        role="alert"
                        style={{
                            marginBottom: "1rem",
                            color: "#b42318",
                            fontSize: "0.9rem",
                        }}
                    >
                        {error}
                    </div>
                )}


                <div className="input-group">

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


                <div className="input-group">

                    <label
                        htmlFor="signup-email"
                    >
                        Email
                    </label>

                    <input
                        id="signup-email"
                        type="email"
                        placeholder="Enter your email"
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


                <div className="input-group">

                    <label
                        htmlFor="signup-password"
                    >
                        Password
                    </label>

                    <input
                        id="signup-password"
                        type="password"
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

                    <small>
                        8+ characters with uppercase, lowercase, number and special character.
                    </small>

                </div>


                <div className="input-group">

                    <label
                        htmlFor="signup-confirm-password"
                    >
                        Confirm password
                    </label>

                    <input
                        id="signup-confirm-password"
                        type="password"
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
                    className="signup-button-submit"
                    type="submit"
                    disabled={
                        submitting
                    }
                >
                    {
                        submitting
                            ? "CREATING ACCOUNT..."
                            : "CREATE ACCOUNT"
                    }
                </button>


                <div className="login-text">

                    <span>
                        Already have an account?
                    </span>

                    <button
                        type="button"
                        className="login-link"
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
                        LOGIN
                    </button>

                </div>

            </form>

        </div>
    );
}


export default SignupPage;