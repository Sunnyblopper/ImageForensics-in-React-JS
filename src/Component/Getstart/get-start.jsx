import React from "react";
import { Link } from "react-router-dom";
import "./get-start.css";

const GetStart = () => {
  return (
    <main className="main-content" style={{overflow: "hidden"}}>
      <div className="hero-section">
        <h1
          className=""
          style={{ fontWeight: 900, color: "#111", marginBottom: 0 }}
        >
          Advanced
        </h1>
        <h1
          className="mt-3 "
          style={{ fontWeight: 900, color: "#f3701a", marginTop: 0 }}
        >
          Image Forensics
        </h1>
        <p
          style={{
            color: "#6c757d",
            margin: "2rem auto 2.5rem",
            maxWidth: "700px",
            lineHeight: 1.2,
          }}
        >
          Detect manipulations, analyze metadata, and verify the authenticity of
          your images
          <br />
          with our cutting-edge forensics toolkit.
        </p>
        <Link
          to="/signup"
          className="btn btn-signup"
          style={{
            fontSize: "1.2rem",
            padding: "0.6rem 2.5rem",
            background: "#f3701a",
            color: "#fff",
            border: "none",
            marginTop: "2rem",
            display: "inline-block",
            textDecoration: "none",
          }}
        >
          Get Started
        </Link>
      </div>
    </main>
  );
};

export default GetStart;
