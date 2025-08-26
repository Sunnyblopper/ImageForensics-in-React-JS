import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./signup.css";

const Signup = () => {
  const [formData, setFormData] = useState({
    name: "",
    username: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [isError, setIsError] = useState(false);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const togglePassword = () => {
    setShowPassword(!showPassword);
  };

  const passwordLengthValid = () => formData.password.length >= 8;
  const passwordHasLetter = () => /[a-zA-Z]/.test(formData.password);
  const passwordHasNumberOrSymbol = () => /[0-9]/.test(formData.password);

  const validateForm = () => {
    return (
      formData.name &&
      formData.username &&
      /\S+@\S+\.\S+/.test(formData.email) &&
      passwordLengthValid() &&
      passwordHasLetter() &&
      passwordHasNumberOrSymbol()
    );
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setMessage("Form is invalid");
      setIsError(true);
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const res = await axios.post(
        "http://localhost:3000/api/user/register",
        formData
      );

      setMessage("Signup successful!");
      setIsError(false);
      setFormData({ name: "", username: "", email: "", password: "" });
      setLoading(false);

      setTimeout(() => {
        navigate("/login");
      }, 2000);
    } catch (err) {
      setMessage(err.response?.data?.message || "Signup failed.");
      setIsError(true);
      setLoading(false);
    }
  };

  return (
    <main>
      <div className="background">
        <div className="card">
          {message && (
            <div className={`message-box ${isError ? "error" : ""}`}>
              {message}
            </div>
          )}

          <h1>Sign Up</h1>

          <form onSubmit={onSubmit} noValidate>
            <input
              type="text"
              name="name"
              placeholder="Name"
              value={formData.name}
              onChange={handleChange}
            />

            <input
              type="text"
              name="username"
              placeholder="Username"
              value={formData.username}
              onChange={handleChange}
            />

            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
            />

            <div className="password-container">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
              />
              <button
                type="button"
                className="toggle-password"
                onClick={togglePassword}
              >
                <span className="material-symbols-outlined">
                  {showPassword ? "visibility_off" : "visibility"}
                </span>
              </button>
            </div>

            <div className="password-requirements">
              <p
                className={`requirement ${
                  passwordLengthValid() ? "valid" : ""
                }`}
              >
                At least 8 characters long
              </p>
              <p
                className={`requirement ${passwordHasLetter() ? "valid" : ""}`}
              >
                Contains at least one letter
              </p>
              <p
                className={`requirement ${
                  passwordHasNumberOrSymbol() ? "valid" : ""
                }`}
              >
                Contains at least one number
              </p>
            </div>

            <button
              type="submit"
              className="sign-in-btn"
              disabled={!validateForm() || loading}
            >
              {!loading ? (
                <span>Sign Up</span>
              ) : (
                <span className="loader"></span>
              )}
            </button>
          </form>

          <div className="signup-link">
            <Link to="/login">Already have an account?</Link>
          </div>
        </div>
      </div>
    </main>
  );
};

export default Signup;
