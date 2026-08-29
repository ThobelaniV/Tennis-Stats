import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./SignupPage.css";

function SignupPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();

        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        const name = fullName.trim() || "Coach";
        login(name, email);
        navigate("/dashboard");
    };

    return (
        <div className="signup-page">
            <div className="signup-brand">
                <div className="brand-mark">
                    <img src="/tennis-brand.svg" alt="MatchPoint logo" />
                </div>
                <h1>
                    <span>Match</span>Stats
                </h1>

                <p>
                    Turn every match into actionable insights - Kamva Poswa
                </p>
            </div>

            <form className="signup-card" onSubmit={handleSubmit}>
                <h2>sign up</h2>

                <div className="input-group">
                    <label>Full name</label>
                    <input
                        type="text"
                        placeholder="Enter your full name"
                        value={fullName}
                        onChange={(event) => setFullName(event.target.value)}
                    />
                </div>

                <div className="input-group">
                    <label>Email</label>
                    <input
                        type="email"
                        placeholder="Enter your email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                    />
                </div>

                <div className="input-group">
                    <label>Password</label>
                    <input
                        type="password"
                        placeholder="Create a password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                    />
                </div>

                <div className="input-group">
                    <label>Confirm password</label>
                    <input
                        type="password"
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(event) => setConfirmPassword(event.target.value)}
                    />
                </div>

                <button className="signup-button-submit" type="submit">
                    CREATE ACCOUNT
                </button>

                <div className="login-text">
                    <span>Already have an account?</span>
                    <button type="button" className="login-link" onClick={() => navigate("/login")}>
                        LOGIN
                    </button>
                </div>
            </form>
        </div>
    );
}

export default SignupPage;
