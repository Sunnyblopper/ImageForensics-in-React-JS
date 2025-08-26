import React, { useState, useRef } from "react";
import "./home.css";

const Home = () => {
  const lensRef = useRef(null);
  const fileInputRef = useRef(null);

  const [activeTab, setActiveTab] = useState("original");
  const [imageSrc, setImageSrc] = useState(null);
  const [zoomLevel, setZoomLevel] = useState(2.5);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [elaImage, setElaImage] = useState(null);
  const [noiseImage, setNoiseImage] = useState(null);
  const [cloneMap, setCloneMap] = useState(null);
  const [aiHeatmap, setAiHeatmap] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const onDragOver = (event) => {
    event.preventDefault();
    setIsDragOver(true);
  };

  const onDragLeave = (event) => {
    event.preventDefault();
    setIsDragOver(false);
  };

  const onDrop = (event) => {
    event.preventDefault();
    setIsDragOver(false);
    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      const file = files[0];
      if (file.type.startsWith("image/")) {
        setSelectedFile(file);
        const reader = new FileReader();
        reader.onload = () => {
          setImageSrc(reader.result);
          setAnalysisResult(null);
          setElaImage(null);
          setNoiseImage(null);
          setCloneMap(null);
          setAiHeatmap(null);
        };
        reader.readAsDataURL(file);
      } else {
        alert("Please drop a valid image file.");
      }
    }
  };

  const onFileSelected = (event) => {
    const input = event.target;
    if (input.files && input.files[0]) {
      setSelectedFile(input.files[0]);
      const reader = new FileReader();
      reader.onload = () => {
        setImageSrc(reader.result);
        setAnalysisResult(null);
        setElaImage(null);
        setNoiseImage(null);
        setCloneMap(null);
        setAiHeatmap(null);
      };
      reader.readAsDataURL(input.files[0]);
    }
  };

  const analyzeImage = async () => {
    if (!selectedFile) return;

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await fetch(
        "https://hunzalarasheed1-forensic.hf.space/api/analyze_image",
        {
          method: "POST",
          body: formData,
        }
      );
      const res = await response.json();

      setIsLoading(false);
      const probability = (res.manipulation_probability * 100).toFixed(1);
      const risk =
        res.manipulation_probability > 0.7
          ? "high"
          : res.manipulation_probability > 0.4
          ? "medium"
          : "low";
      const cloneText = `Found ${
        res.clone_count
      } potential cloned regions in the image.\n${
        res.clone_count > 1000
          ? "Significant number of copy-paste regions detected, suggesting manipulation."
          : "Minor duplication detected."
      }`;

      const result = {
        ela_image: `data:image/png;base64,${res.ela_image}`,
        noise_image: `data:image/png;base64,${res.noise_image}`,
        clone_map: `data:image/png;base64,${res.clone_image}`,
        ai_heatmap: `data:image/png;base64,${res.heatmap_image}`,
        overall: `${probability}% likelihood of manipulation`,
        probability: probability,
        clone_text: cloneText,
        exif_text: res.exif_text || "No EXIF metadata found",
        summary:
          res.summary ||
          (risk === "high"
            ? "Strong indicators of possible manipulation detected."
            : risk === "medium"
            ? "Some inconsistencies detected that might indicate limited manipulation."
            : "No strong signs of manipulation."),
        risk: res.risk || risk,
        final_conclusion: "No obvious manipulation indicators",
      };

      setAnalysisResult(result);
      setElaImage(result.ela_image);
      setNoiseImage(result.noise_image);
      setCloneMap(result.clone_map);
      setAiHeatmap(result.ai_heatmap);
    } catch (err) {
      alert("Analysis failed. Please try again.");
      setIsLoading(false);
    }
  };

  const riskLabel = (risk) => {
    switch (risk) {
      case "high":
        return "High Risk";
      case "medium":
        return "Medium Risk";
      case "low":
        return "Low Risk";
      default:
        return "";
    }
  };

  const selectTab = (tab) => {
    setActiveTab(tab);
  };

  const getTabLabel = (tabKey) => {
    return tabKey
      .split(" ")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  const getTabImage = (tab) => {
    if (!analysisResult) return null;
    switch (tab) {
      case "Error Level Analysis":
        return analysisResult.ela_image;
      case "Noise analysis":
        return analysisResult.noise_image;
      case "Clone detection":
        return analysisResult.clone_map;
      case "AI detection heatmap":
        return analysisResult.ai_heatmap;
      default:
        return null;
    }
  };

  const increaseZoom = () => {
    if (zoomLevel < 5) setZoomLevel(zoomLevel + 0.5);
  };

  const decreaseZoom = () => {
    if (zoomLevel > 1) setZoomLevel(zoomLevel - 0.5);
  };

  const moveLens = (event, imgEl) => {
    const lensEl = lensRef.current;
    if (!imgEl || !lensEl) return;

    const rect = imgEl.getBoundingClientRect();
    let x = event.clientX - rect.left;
    let y = event.clientY - rect.top;

    const lensWidth = lensEl.offsetWidth;
    const lensHeight = lensEl.offsetHeight;
    const zoom = zoomLevel;

    const minX = lensWidth / 2;
    const minY = lensHeight / 2;
    const maxX = rect.width - lensWidth / 2;
    const maxY = rect.height - lensHeight / 2;

    x = Math.max(minX, Math.min(x, maxX));
    y = Math.max(minY, Math.min(y, maxY));

    lensEl.style.visibility = "visible";
    lensEl.style.left = `${x - lensWidth / 2}px`;
    lensEl.style.top = `${y - lensHeight / 2}px`;

    const imageUrl =
      activeTab === "original" ? imageSrc : getTabImage(activeTab);
    lensEl.style.backgroundImage = `url('${imageUrl}')`;
    lensEl.style.backgroundPosition = `-${x * zoom - lensWidth / 2}px -${
      y * zoom - lensHeight / 2
    }px`;
    lensEl.style.backgroundSize = `${imgEl.width * zoom}px ${
      imgEl.height * zoom
    }px`;
  };

  const hideLens = () => {
    if (lensRef.current) {
      lensRef.current.style.visibility = "hidden";
    }
  };

  return (
    <div className="card-content pt-6">
      {/* Loader Overlay */}
      {isLoading && (
        <div className="loader-overlay">
          <div className="loader-box">
            <div className="loader"></div>
            <p style={{ margin: 0, fontWeight: 500, color: "#333" }}>
              Processing
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col md:flex-row gap-8 main-layout">
        {/* Left Column */}
        <div className="flex flex-col gap-6 md:w-1/3 w-full left-column">
          {/* Upload Area */}
          <div className="upload-area upload-section index-1">
            <div
              className={`upload-box ${isDragOver ? "drag-over" : ""}`}
              onClick={() => fileInputRef.current.click()}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
            >
              <div className="upload-box-inner flex flex-col items-center justify-center text-center">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "32px", color: "#F39C12" }}
                >
                  upload_file
                </span>
                <div className="mt-2 text-gray-600" style={{ lineHeight: 1.2 }}>
                  Drop Image Here
                  <br />- or -<br />
                  <span className="text-mashreq-orange font-medium">
                    Click to Upload
                  </span>
                </div>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={onFileSelected}
              />
            </div>
          </div>

          {/* Analyze Button (Only After Upload) */}
          {selectedFile && (
            <div className="flex justify-center mb-2 analyze-button-container index-2">
              <button
                className="btn-primary bg-mashreq-orange flex items-center gap-2 mx-auto"
                onClick={analyzeImage}
              >
                Analyze Image
              </button>
            </div>
          )}

          {/* Results Card (Only After Upload) */}
          {imageSrc && (
            <div className="results-card bg-white p-4 rounded-lg shadow-md results-section space-y-3 index-4">
              <h2 className="text-xl font-bold">
                Manipulation Analysis Results
              </h2>

              {/* Summary Banner with Risk Color */}
              <div className="mt-3">
                <div
                  className={`summary-banner mb-4 low-risk-banner ${
                    (analysisResult?.risk || "low") === "low"
                      ? "bg-green-50 text-green-800"
                      : analysisResult?.risk === "medium"
                      ? "bg-yellow-50 text-yellow-800"
                      : analysisResult?.risk === "high"
                      ? "bg-red-50 text-red-800"
                      : ""
                  }`}
                >
                  <div className="banner-icon mr-2">
                    <span
                      className="material-symbols-outlined"
                      style={{
                        color:
                          (analysisResult?.risk || "low") === "low"
                            ? "#27ae60"
                            : analysisResult?.risk === "medium"
                            ? "#f39c12"
                            : analysisResult?.risk === "high"
                            ? "#e74c3c"
                            : "#333",
                      }}
                    >
                      {!analysisResult
                        ? "check_circle"
                        : analysisResult.risk === "low"
                        ? "info"
                        : analysisResult.risk === "medium"
                        ? "info"
                        : "warning"}
                    </span>
                  </div>
                  <div className="banner-text">
                    <p className="font-bold">
                      {!analysisResult
                        ? "No significant indicators of manipulation detected."
                        : analysisResult.summary}
                    </p>
                  </div>
                </div>
              </div>

              {/* Overall Assessment */}
              <div className="result-section">
                <h3 className="section-header text-sm font-medium mb-1">
                  Overall Assessment:
                </h3>
                {analysisResult?.probability !== undefined &&
                  analysisResult?.risk && (
                    <span className="indicator-value text-sm">
                      <span
                        style={{ fontWeight: "bold" }}
                        className={
                          analysisResult.risk === "low"
                            ? "text-green-800"
                            : analysisResult.risk === "medium"
                            ? "text-yellow-800"
                            : analysisResult.risk === "high"
                            ? "text-red-800"
                            : ""
                        }
                      >
                        {riskLabel(analysisResult.risk)}
                      </span>
                      <span className="text-black">
                        {` (${analysisResult.probability}% likelihood of manipulation)`}
                      </span>
                    </span>
                  )}
              </div>

              {/* Manipulation Probability */}
              <div className="result-section">
                <h3 className="section-header text-sm font-medium mb-1">
                  Manipulation Probability
                </h3>
                <div className="flex items-center gap-2 text-sm">
                  <span className="text-gray-600">0</span>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={(analysisResult?.probability || 0) / 100}
                    disabled
                    className="prob-slider w-full"
                  />
                  <span className="text-mashreq-orange font-bold">
                    {analysisResult?.probability || 0}%
                  </span>
                </div>
              </div>

              {/* Clone Detection */}
              <div className="result-section">
                <h3 className="section-header text-sm font-medium mb-1">
                  Clone Detection Analysis:
                </h3>
                {analysisResult?.clone_text && (
                  <>
                    <p
                      className="text-sm mt-3"
                      style={{ fontSize: "17px", lineHeight: 1 }}
                    >
                      {analysisResult.clone_text.split("\n")[0]}
                      {analysisResult.clone_text.split("\n")[1]}
                    </p>
                    <p
                      className="mt-2"
                      style={{
                        fontSize: "14px",
                        color: "#4b5563",
                        lineHeight: 1,
                      }}
                    >
                      {analysisResult.clone_text.split("\n")[1]}
                    </p>
                  </>
                )}
              </div>

              {/* EXIF Metadata */}
              <div className="result-section result-section-critical">
                <h3 className="section-header text-sm font-medium mb-1">
                  EXIF Metadata Analysis:
                </h3>
                <p className="text-sm">{analysisResult?.exif_text}</p>
              </div>

              {/* Final Message */}
              <div className="result-section">
                <p
                  className={`text-sm text-gray-600 ${
                    analysisResult ? "analysis-text-active" : ""
                  }`}
                >
                  {analysisResult?.final_conclusion ||
                    "No manipulation indicators detected in this image."}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right Column */}
        <div className="flex-1 w-full right-column image-section index-3">
          <div className="flex border-b border-gray-200 mb-4 tab-bar-container">
            <button
              className={`tab-btn ${activeTab === "original" ? "active" : ""}`}
              onClick={() => selectTab("original")}
            >
              Original Image
            </button>
            <button
              className={`tab-btn ${
                activeTab === "Error Level Analysis" ? "active" : ""
              }`}
              onClick={() => selectTab("Error Level Analysis")}
            >
              Error Level Analysis (ELA)
            </button>
            <button
              className={`tab-btn ${
                activeTab === "Noise analysis" ? "active" : ""
              }`}
              onClick={() => selectTab("Noise analysis")}
            >
              Noise Analysis
            </button>
            <button
              className={`tab-btn ${
                activeTab === "Clone detection" ? "active" : ""
              }`}
              onClick={() => selectTab("Clone detection")}
            >
              Clone Detection
            </button>
            <button
              className={`tab-btn ${
                activeTab === "AI detection heatmap" ? "active" : ""
              }`}
              onClick={() => selectTab("AI detection heatmap")}
            >
              AI Detection Heatmap
            </button>
          </div>

          {/* Tabs Section */}
          <div
            className="tab-content-container"
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            {/* Original Image Tab */}
            {activeTab === "original" && imageSrc && (
              <div className="w-full">
                <div className="flex flex-col items-center original-flex">
                  <h3
                    className="text-lg font-medium mb-2"
                    style={{ fontSize: "20px" }}
                  >
                    Original Image
                  </h3>
                  <div
                    className="zoom-container"
                    style={{ position: "relative" }}
                  >
                    <img
                      src={imageSrc}
                      onMouseMove={(e) => moveLens(e, e.target)}
                      onMouseLeave={hideLens}
                      alt="Uploaded image"
                      className="zoom-image max-w-full max-h-[80vh] object-contain"
                      style={{ cursor: "zoom-in" }}
                    />
                    <div ref={lensRef} className="img-lens"></div>
                  </div>
                  {/* Zoom Controls */}
                  {imageSrc && (
                    <div className="fixed-zoom-controls mt-4">
                      <div className="zoom-controls">
                        <div className="flex items-center justify-between">
                          <div className="zoom-label">Image Zoom</div>
                          <div className="zoom items-center gap-4">
                            <button
                              title="Decrease Zoom"
                              className="zoom-btn"
                              onClick={decreaseZoom}
                            >
                              −
                            </button>
                            <div className="zoom-level">{zoomLevel}x</div>
                            <button
                              title="Increase Zoom"
                              className="zoom-btn"
                              onClick={increaseZoom}
                            >
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Other Tabs */}
            {activeTab !== "original" && imageSrc && (
              <div
                className="w-full text-center mt-6"
                style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <div className="mb-4 w-full">
                  <h3
                    className="text-lg font-semibold text-center"
                    style={{ fontSize: "20px" }}
                  >
                    {getTabLabel(activeTab)}
                  </h3>
                </div>
                {getTabImage(activeTab) && (
                  <div
                    className="zoom-container"
                    style={{ position: "relative" }}
                  >
                    <img
                      src={getTabImage(activeTab)}
                      onMouseMove={(e) => moveLens(e, e.target)}
                      onMouseLeave={hideLens}
                      alt={`${getTabLabel(activeTab)} Image`}
                      className="zoom-image max-w-full max-h-[80vh] object-contain"
                      style={{ cursor: "zoom-in" }}
                    />
                    <div ref={lensRef} className="img-lens"></div>
                  </div>
                )}
                {getTabImage(activeTab) && (
                  <div className="fixed-zoom-controls mt-4">
                    <div className="zoom-controls">
                      <div className="flex items-center justify-between">
                        <div className="zoom-label">Image Zoom</div>
                        <div className="zoom items-center gap-4">
                          <button
                            title="Decrease Zoom"
                            className="zoom-btn"
                            onClick={decreaseZoom}
                          >
                            −
                          </button>
                          <div className="zoom-level">{zoomLevel}x</div>
                          <button
                            title="Increase Zoom"
                            className="zoom-btn"
                            onClick={increaseZoom}
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Placeholder Text if image not available */}
            {imageSrc &&
              activeTab !== "original" &&
              !getTabImage(activeTab) && (
                <div className="w-full text-center">
                  <p
                    className="text-sm text-gray-400"
                    style={{ marginTop: "-13px" }}
                  >
                    {getTabLabel(activeTab)} result will appear here after
                    analysis.
                  </p>
                </div>
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Home;
