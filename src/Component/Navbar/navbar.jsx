import React, { useEffect, useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import "./navbar.css";

const Navbar = () => {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showNavbar, setShowNavbar] = useState(true);

  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    checkLoginStatus();

    if (["/login", "/signup"].includes(location.pathname)) {
      setShowNavbar(false);
    } else {
      setShowNavbar(true);
    }
  }, [location]);

  const checkLoginStatus = () => {
    setIsLoggedIn(!!localStorage.getItem("token"));
  };

  const logout = () => {
    localStorage.removeItem("token");
    window.dispatchEvent(new Event("loginStatusChanged"));
    checkLoginStatus();
    navigate("/");
  };

  if (!showNavbar) return null;

  return (
    <div className="main">
      <div className="header">
        <div className="logo-container">
          <img
            src="/image/companylogo (1).svg"
            alt="Company Logo"
            className="logo"
          />
          <p className="company-title">
            Image Forensics &amp; Fraud Detection Tool
          </p>
        </div>

        <div className="auth-buttons">
          {!isLoggedIn ? (
            <>
              <Link to="/login">
                <button className="btn btn-login">Login</button>
              </Link>
              <Link to="/signup">
                <button className="btn btn-signup">Sign Up</button>
              </Link>
            </>
          ) : (
            <button className="btn btn-logout" onClick={logout}>
              Logout
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Navbar;
