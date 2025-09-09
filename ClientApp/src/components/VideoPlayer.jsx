import React, { useEffect } from "react";

const VideoPlayer = ({
    videoRef,
    videoUrl,
    handleVideoChange,
    isPlaying,
    togglePlay,
    videoSpeed,
    setVideoSpeed,
    markStart,
    markEnd,
    zoomLevel,
    zoomIn,
    zoomOut,
    resetZoom,
    pan,
    setPan,
    zoomRef,
    panRef,
    isDraggingRef,
    dragStartRef,
    currentTime,
    debugInfo,
    setCurrentTime
}) => {
    // wheel zoom + drag pan logic (moved here)
    const containerRef = React.useRef(null);

    useEffect(() => { panRef.current = pan; }, [pan, panRef]);
    useEffect(() => { zoomRef.current = zoomLevel; }, [zoomLevel, zoomRef]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const onWheel = (e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.2 : -0.2;
            const oldZoom = zoomRef.current;
            let newZoom = +(oldZoom + delta).toFixed(2);
            newZoom = Math.min(6, Math.max(0.5, newZoom));
            if (newZoom === oldZoom) return;
            const rect = el.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            setPan(prev => ({
                x: x - (x - prev.x) * (newZoom / oldZoom),
                y: y - (y - prev.y) * (newZoom / oldZoom)
            }));
            // update state upstream (passed zoom controls handle rest)
        };
        el.addEventListener("wheel", onWheel, { passive: false });
        return () => el.removeEventListener("wheel", onWheel);
    }, [setPan, zoomRef]);

    useEffect(() => {
        const el = containerRef.current;
        if (!el) return;
        const onDown = (e) => {
            if (zoomRef.current <= 1) return;
            isDraggingRef.current = true;
            dragStartRef.current = { x: e.clientX, y: e.clientY, panX: panRef.current.x, panY: panRef.current.y };
            el.style.cursor = "grabbing";
        };
        const onMove = (e) => {
            if (!isDraggingRef.current) return;
            const ds = dragStartRef.current;
            setPan({ x: ds.panX + (e.clientX - ds.x), y: ds.panY + (e.clientY - ds.y) });
        };
        const end = () => {
            if (!isDraggingRef.current) return;
            isDraggingRef.current = false;
            el.style.cursor = zoomRef.current > 1 ? "grab" : "default";
        };
        el.addEventListener("mousedown", onDown);
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", end);
        el.addEventListener("mouseleave", end);
        return () => {
            el.removeEventListener("mousedown", onDown);
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", end);
            el.removeEventListener("mouseleave", end);
        };
    }, [setPan, panRef, isDraggingRef, dragStartRef, zoomRef]);

    const handleSeek = (e) => {
        const val = Number(e.target.value);
        if (videoRef.current) {
            videoRef.current.currentTime = val;
            setCurrentTime(val);
        }
    };

    return (
        <>
            <input
                type="file"
                accept="video/mp4,video/*"
                onChange={handleVideoChange}
                style={{ marginBottom: 12 }}
            />
            {videoUrl && (
                <>
                    <div
                        ref={containerRef}
                        style={{
                            width: "100%",
                            maxWidth: 640,
                            height: 360,
                            overflow: "hidden",
                            border: "1px solid #ccc",
                            borderRadius: 8,
                            position: "relative",
                            cursor: zoomLevel > 1 ? "grab" : "default",
                            background: "#000",
                            touchAction: "none",
                            userSelect: "none"
                        }}
                    >
                        <div
                            style={{
                                width: 640,
                                height: 360,
                                transform: (zoomLevel !== 1 || pan.x !== 0 || pan.y !== 0)
                                    ? `translate(${pan.x}px, ${pan.y}px) scale(${zoomLevel})`
                                    : "none",
                                transformOrigin: "0 0",
                                transition: isDraggingRef.current ? "none" : "transform 0.12s ease-out"
                            }}
                        >
                            <video
                                ref={videoRef}
                                src={videoUrl}
                                controls
                                playsInline
                                preload="metadata"
                                style={{ width: 640, height: 360, display: "block", background: "#000" }}
                            />
                        </div>
                        {zoomLevel > 1 && (
                            <div style={{
                                position: "absolute",
                                left: "50%",
                                top: "50%",
                                width: 14,
                                height: 14,
                                marginLeft: -7,
                                marginTop: -7,
                                pointerEvents: "none",
                                border: "1px solid rgba(255,255,255,0.5)",
                                borderRadius: "50%"
                            }} />
                        )}
                    </div>

                    <div style={{
                        marginTop: 8,
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        width: "100%",
                        maxWidth: 640
                    }}>
                        <span style={{ fontSize: 12, width: 55, textAlign: "right" }}>
                            {currentTime.toFixed(2)}s
                        </span>
                        <input
                            type="range"
                            min={0}
                            max={debugInfo.duration ? Number(debugInfo.duration) : 0}
                            step="0.01"
                            value={currentTime}
                            onChange={handleSeek}
                            style={{ flex: 1 }}
                        />
                        <span style={{ fontSize: 12, width: 55 }}>
                            {debugInfo.duration || "--"}s
                        </span>
                    </div>

                    <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8, marginTop: 12 }}>
                        <button type="button" onClick={togglePlay}>
                            {isPlaying ? "Pause" : "Play"}
                        </button>
                        <label htmlFor="speedSelect" style={{ fontSize: 13 }}>Speed</label>
                        <select
                            id="speedSelect"
                            value={videoSpeed}
                            onChange={e => setVideoSpeed(Number(e.target.value))}
                            style={{ width: 90 }}
                        >
                            {[0.25, 0.5, 0.75, 1, 1.25, 1.5, 2].map(s => <option key={s} value={s}>{s}x</option>)}
                        </select>
                        <button type="button" onClick={markStart}>Mark Start</button>
                        <button type="button" onClick={markEnd}>Mark End</button>
                        <button type="button" onClick={zoomOut}>- Zoom</button>
                        <button type="button" onClick={zoomIn}>+ Zoom</button>
                        <button type="button" onClick={resetZoom}>Reset ({zoomLevel}x)</button>
                    </div>
                </>
            )}
        </>
    );
};

export default VideoPlayer;
