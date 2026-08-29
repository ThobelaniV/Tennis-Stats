import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import "./LoginPage.css";

function LoginPage() {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = (event: FormEvent) => {
        event.preventDefault();
        const name = email.split("@")[0] || "Coach";
        login(name, email);
        navigate("/dashboard");
    };

    return (
        <div className="login-page">
            <div className="login-brand">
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

        <form className="login-card" onSubmit={handleSubmit}>
            <h2>login</h2>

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
                   placeholder="Enter your password"
                   value={password}
                   onChange={(event) => setPassword(event.target.value)}

                />
            </div>

            <button className="login-button" type="submit">
                LOGIN
            </button>

            <div className="signup-text">
                <span>Don&apos;t have an account?</span>
                <button type="button" className="signup-button" onClick={() => navigate("/signup")}>
                    SIGN UP
                </button>
            </div>

        </form>

    </div>
    );
}

export default LoginPage;