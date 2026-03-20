import React, { useRef, useState, useEffect } from "react";

/**
 * SignatureField — reusable signature widget with two modes:
 *   1. Draw  — HTML5 canvas pad (mouse + touch)
 *   2. Upload — image file picker (jpg/png/gif)
 *
 * Props:
 *   label        {string}   — displayed above the widget
 *   value        {string}   — base64 dataURL / file dataURL  (controlled)
 *   onChange     {fn}       — called with the new dataURL string
 *   required     {bool}
 */
const SignatureField = ({ label, value, onChange, required }) => {
    const [mode, setMode] = useState("draw"); // "draw" | "upload"
    const canvasRef = useRef(null);
    const drawing = useRef(false);
    const lastPos = useRef(null);

    /* ── Restore canvas from value when switching back to draw ── */
    useEffect(() => {
        if (mode !== "draw") return;
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext("2d");
        if (value && value.startsWith("data:image")) {
            const img = new Image();
            img.onload = () => ctx.drawImage(img, 0, 0);
            img.src = value;
        } else {
            ctx.clearRect(0, 0, canvas.width, canvas.height);
        }
    }, [mode]); // eslint-disable-line

    /* ── Helpers ── */
    const getPos = (e, canvas) => {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        if (e.touches) {
            return {
                x: (e.touches[0].clientX - rect.left) * scaleX,
                y: (e.touches[0].clientY - rect.top) * scaleY,
            };
        }
        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY,
        };
    };

    const startDraw = (e) => {
        e.preventDefault();
        drawing.current = true;
        lastPos.current = getPos(e, canvasRef.current);
    };

    const draw = (e) => {
        e.preventDefault();
        if (!drawing.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext("2d");
        const pos = getPos(e, canvas);
        ctx.beginPath();
        ctx.moveTo(lastPos.current.x, lastPos.current.y);
        ctx.lineTo(pos.x, pos.y);
        ctx.strokeStyle = "#0a2540";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.stroke();
        lastPos.current = pos;
    };

    const endDraw = (e) => {
        e.preventDefault();
        if (!drawing.current) return;
        drawing.current = false;
        onChange(canvasRef.current.toDataURL());
    };

    const clearCanvas = () => {
        const canvas = canvasRef.current;
        canvas.getContext("2d").clearRect(0, 0, canvas.width, canvas.height);
        onChange("");
    };

    const handleUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => onChange(ev.target.result);
        reader.readAsDataURL(file);
    };

    /* ── Render ── */
    return (
        <div className="sig-field">
            {label && <label className="sig-label">{label}{required && <span style={{ color: "#e53935" }}> *</span>}</label>}

            {/* Mode tabs */}
            <div className="sig-tabs">
                <button
                    type="button"
                    className={`sig-tab${mode === "draw" ? " active" : ""}`}
                    onClick={() => setMode("draw")}
                >
                    ✍️ Draw Signature
                </button>
                <button
                    type="button"
                    className={`sig-tab${mode === "upload" ? " active" : ""}`}
                    onClick={() => setMode("upload")}
                >
                    📷 Upload Signature
                </button>
            </div>

            {/* Draw mode */}
            {mode === "draw" && (
                <div className="sig-draw-area">
                    <canvas
                        ref={canvasRef}
                        className="sig-canvas"
                        width={480}
                        height={120}
                        onMouseDown={startDraw}
                        onMouseMove={draw}
                        onMouseUp={endDraw}
                        onMouseLeave={endDraw}
                        onTouchStart={startDraw}
                        onTouchMove={draw}
                        onTouchEnd={endDraw}
                    />
                    <div className="sig-canvas-hint">Sign above using mouse or finger</div>
                    <button type="button" className="sig-clear-btn" onClick={clearCanvas}>
                        🗑 Clear
                    </button>
                </div>
            )}

            {/* Upload mode */}
            {mode === "upload" && (
                <div className="sig-upload-area">
                    <label className="sig-upload-label" htmlFor={`sig-upload-${label}`}>
                        {value ? (
                            <img src={value} alt="uploaded signature" className="sig-preview" />
                        ) : (
                            <>
                                <span className="sig-upload-icon">📂</span>
                                <span>Click to upload a signature image<br /><small>JPG, PNG, GIF accepted</small></span>
                            </>
                        )}
                    </label>
                    <input
                        id={`sig-upload-${label}`}
                        type="file"
                        accept="image/*"
                        style={{ display: "none" }}
                        onChange={handleUpload}
                    />
                    {value && (
                        <button type="button" className="sig-clear-btn" onClick={() => onChange("")}>
                            🗑 Remove
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default SignatureField;
