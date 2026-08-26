import "./LoginPage.css";

function LoginPage() {
    return (
        <div className="login-page">
            <div className="login-brand">
                <h1>
                    <span>Match</span>Stats
                </h1>

                <p>
                    Turn every match into actionable insights - Kamva Poswa
                </p>
            </div>

        <div className="login-card">
            <h2>login</h2>

            <div className="input-group">
                <label>Email</label>

                <input
                    type="email"
                    placeholder="Enter your email"
                />
            </div>

            <div className="input-group">
                <label>Password</label>

                <input
                   type="password"
                   placeholder="Enter your password"

                />
            </div>

            <div className="forgot-password">
                Forgot Password?
            </div>

            <button className="login-button">
                LOGIN
            </button>

            <div className="signup-text">
                Dont have an account?
                <span>SIGN UP</span>
            </div>

        </div>

    </div>
    );
}

export default LoginPage;