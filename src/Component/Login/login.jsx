import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./login.css";

const Login = () => {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.type === "email" ? "email" : "password"]: e.target.value,
    });
  };

  const togglePasswordVisibility = () => {
    setShowPassword(!showPassword);
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      setMessage("Email and Password are required");
      setIsError(true);
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await axios.post(
        "http://localhost:3000/api/user/login",
        formData
      );

      // ✅ Store token in localStorage
      localStorage.setItem("token", res.data.token);

      // ✅ Notify App that login status changed
      window.dispatchEvent(new Event("loginStatusChanged"));

      // Optional: Debug log
      console.log("User logged in. Token saved.");

      // ✅ Clear form and redirect to /home
      setMessage("Login successful!");
      setIsError(false);
      setFormData({ email: "", password: "" });
      setLoading(false);

      // ✅ Redirect
      navigate("/home");
    } catch (err) {
      setMessage(err.response?.data?.message || "Invalid email or password");
      setIsError(true);
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="background">
        <div className="card">
          <h1>Sign In</h1>

          <form onSubmit={onSubmit}>
            <input
              type="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              className={!formData.email && isError ? "invalid" : ""}
            />

            <div className="password-container">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className={!formData.password && isError ? "invalid" : ""}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={togglePasswordVisibility}
              >
                <span className="material-symbols-outlined">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>

            <div className="options"></div>

            <button
              type="submit"
              className="sign-in-btn"
              disabled={loading || !formData.email || !formData.password}
            >
              {!loading ? (
                <span>Sign In</span>
              ) : (
                <span className="loader"></span>
              )}
            </button>

            {message && (
              <div className={`message-box ${isError ? "error" : ""}`}>
                {message}
              </div>
            )}
          </form>

          <div className="signup-link">
            <Link to="/signup">Don't have an account?</Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Login;
