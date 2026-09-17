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


                /*
                 * AuthContext now sends:
                 *
                 * POST /auth/login
                 *
                 * {
                 *   email,
                 *   password
                 * }
                 */
                await login(
                    email.trim(),
                    password,
                );


                /*
                 * Only navigate after FastAPI confirms
                 * that the credentials are correct.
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
        <div className="login-page">

            <div className="login-brand">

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
                className="login-card"
                onSubmit={
                    handleSubmit
                }
            >

                <h2>
                    Login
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
                        htmlFor="login-email"
                    >
                        Email
                    </label>

                    <input
                        id="login-email"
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
                        htmlFor="login-password"
                    >
                        Password
                    </label>

                    <input
                        id="login-password"
                        type="password"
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
                    className="login-button"
                    type="submit"
                    disabled={
                        submitting
                    }
                >
                    {
                        submitting
                            ? "LOGGING IN..."
                            : "LOGIN"
                    }
                </button>


                <div className="signup-text">

                    <span>
                        Don&apos;t have an account?
                    </span>

                    <button
                        type="button"
                        className="signup-button"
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
                        SIGN UP
                    </button>

                </div>

            </form>

        </div>
    );
}


export default LoginPage;