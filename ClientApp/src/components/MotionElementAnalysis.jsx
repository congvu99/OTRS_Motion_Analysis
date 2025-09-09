import React, { useRef, useState, useEffect } from "react";
import axios from "axios";

const MotionElementAnalysis = () => {
    // VIDEO & STATE
    const videoRef = useRef(null);
    const [videoUrl, setVideoUrl] = useState("");
    const [fileType, setFileType] = useState("");
    const [elements, setElements] = useState([]);
    const [currentElement, setCurrentElement] = useState({ name: "", start: null, end: null, duration: null });
    const [result, setResult] = useState(null);
    const [videoSpeed, setVideoSpeed] = useState(1);
    const [isPlaying, setIsPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);

    // ZOOM / PAN
    const [zoomLevel, setZoomLevel] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const videoAreaRef = useRef(null);
    const panRef = useRef(pan);
    const zoomRef = useRef(zoomLevel);
    const isDraggingRef = useRef(false);
    const dragStartRef = useRef({ x: 0, y: 0, panX: 0, panY: 0 });

    useEffect(() => { panRef.current = pan; }, [pan]);
    useEffect(() => { zoomRef.current = zoomLevel; }, [zoomLevel]);

    // DEBUG
    const [debugInfo, setDebugInfo] = useState({
        readyState: 0,
        networkState: 0,
        error: null,
        duration: null
    });
    const readyMap = {
        0: "HAVE_NOTHING",
        1: "HAVE_METADATA",
        2: "HAVE_CURRENT_DATA",
        3: "HAVE_FUTURE_DATA",
        4: "HAVE_ENOUGH_DATA"
    };
    const netMap = {
        0: "NETWORK_EMPTY",
        1: "NETWORK_IDLE",
        2: "NETWORK_LOADING",
        3: "NETWORK_NO_SOURCE"
    };

    const updateDebug = () => {
        const v = videoRef.current;
        if (!v) return;
        setDebugInfo({
            readyState: v.readyState,
            networkState: v.networkState,
            error: v.error ? `${v.error.code} ${v.error.message || ""}` : null,
            duration: isFinite(v.duration) ? v.duration.toFixed(2) : null
        });
        setCurrentTime(v.currentTime);
        // segment boundary handling
        if (activeSegmentRef.current) {
            const seg = segments.find(s => s.id === activeSegmentRef.current);
            if (seg && v.currentTime >= seg.end - 0.01) {
                if (loopSegmentId === seg.id) {
                    v.currentTime = seg.start;
                    v.play();
                } else if (queueRef.current && queueRef.current.length > 0) {
                    // advance queue
                    const nextId = queueRef.current.shift();
                    if (nextId) playSegmentInternal(nextId, false, true);
                } else {
                    setActiveSegmentId(null);
                    v.pause();
                }
            }
        }
    };

    // FILE CHANGE
    const handleVideoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        const url = URL.createObjectURL(file);
        setVideoUrl(url);
        setFileType(file.type || (file.name.endsWith(".mp4") ? "video/mp4" : ""));
        setElements([]);
        setCurrentElement({ name: "", start: null, end: null, duration: null });
        setResult(null);
        setZoomLevel(1);
        setPan({ x: 0, y: 0 });
        setDebugInfo({ readyState: 0, networkState: 0, error: null, duration: null });
        setSegmentStart(0);
        setSegmentEnd(0);
    };

    // CLEANUP URL
    useEffect(() => {
        return () => { if (videoUrl) URL.revokeObjectURL(videoUrl); };
    }, [videoUrl]);

    // SYNC SPEED
    useEffect(() => {
        if (videoRef.current) videoRef.current.playbackRate = videoSpeed;
    }, [videoSpeed]);

    // ATTACH VIDEO EVENTS
    useEffect(() => {
        const v = videoRef.current;
        if (!v) return;
        const handlers = ["loadedmetadata", "loadeddata", "canplay", "canplaythrough", "error", "ratechange", "durationchange", "emptied", "stalled", "suspend", "progress", "waiting", "playing", "pause", "seeked", "seeking", "timeupdate"];
        const onPlay = () => setIsPlaying(true);
        const onPause = () => setIsPlaying(false);
        const onTime = () => setCurrentTime(v.currentTime);
        v.addEventListener("play", onPlay);
        v.addEventListener("pause", onPause);
        v.addEventListener("timeupdate", onTime);
        handlers.forEach(evt => v.addEventListener(evt, updateDebug));
        return () => {
            v.removeEventListener("play", onPlay);
            v.removeEventListener("pause", onPause);
            v.removeEventListener("timeupdate", onTime);
            handlers.forEach(evt => v.removeEventListener(evt, updateDebug));
        };
    }, [videoUrl]);

    // ZOOM HELPERS
    const applyCenteredZoom = (newZoom) => {
        const el = videoAreaRef.current;
        if (!el) return;
        const rect = el.getBoundingClientRect();
        const centerX = rect.width / 2;
        const centerY = rect.height / 2;
        const oldZoom = zoomRef.current;
        if (newZoom === oldZoom) return;
        setPan(prev => {
            const newX = centerX - (centerX - prev.x) * (newZoom / oldZoom);
            const newY = centerY - (centerY - prev.y) * (newZoom / oldZoom);
            return { x: newX, y: newY };
        });
        setZoomLevel(newZoom);
    };
    const zoomIn = () => applyCenteredZoom(Math.min(6, +(zoomLevel + 0.25).toFixed(2)));
    const zoomOut = () => applyCenteredZoom(Math.max(0.5, +(zoomLevel - 0.25).toFixed(2)));
    const resetZoom = () => { setZoomLevel(1); setPan({ x: 0, y: 0 }); };

    // WHEEL ZOOM
    useEffect(() => {
        const el = videoAreaRef.current;
        if (!el) return;
        const handleWheel = (e) => {
            e.preventDefault();
            const delta = e.deltaY < 0 ? 0.2 : -0.2;
            const oldZoom = zoomRef.current;
            let newZoom = +(oldZoom + delta).toFixed(2);
            newZoom = Math.min(6, Math.max(0.5, newZoom));
            if (newZoom === oldZoom) return;
            const rect = el.getBoundingClientRect();
            const cursorX = e.clientX - rect.left;
            const cursorY = e.clientY - rect.top;
            setPan(prev => {
                const newX = cursorX - (cursorX - prev.x) * (newZoom / oldZoom);
                const newY = cursorY - (cursorY - prev.y) * (newZoom / oldZoom);
                return { x: newX, y: newY };
            });
            setZoomLevel(newZoom);
        };
        el.addEventListener("wheel", handleWheel, { passive: false });
        return () => el.removeEventListener("wheel", handleWheel);
    }, []);

    // DRAG PAN
    useEffect(() => {
        const el = videoAreaRef.current;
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
        const endDrag = () => {
            if (!isDraggingRef.current) return;
            isDraggingRef.current = false;
            el.style.cursor = zoomRef.current > 1 ? "grab" : "default";
        };
        el.addEventListener("mousedown", onDown);
        window.addEventListener("mousemove", onMove);
        window.addEventListener("mouseup", endDrag);
        el.addEventListener("mouseleave", endDrag);
        return () => {
            el.removeEventListener("mousedown", onDown);
            window.removeEventListener("mousemove", onMove);
            window.removeEventListener("mouseup", endDrag);
            el.removeEventListener("mouseleave", endDrag);
        };
    }, []);

    // ELEMENT ACTIONS
    const getCurrentTime = () => videoRef.current ? videoRef.current.currentTime : 0;
    const playVideo = () => videoRef.current && videoRef.current.play();
    const pauseVideo = () => videoRef.current && videoRef.current.pause();

    const markStart = () => {
        const t = getCurrentTime();
        setCurrentElement(prev => ({ ...prev, start: t, end: null, duration: null }));
        playVideo();
    };
    const markEnd = () => {
        if (currentElement.start === null) return;
        const end = getCurrentTime();
        const duration = Math.max(0, +(end - currentElement.start).toFixed(2));
        setCurrentElement(prev => ({ ...prev, end, duration }));
        pauseVideo();
    };
    const handleNameChange = (e) => setCurrentElement(prev => ({ ...prev, name: e.target.value }));
    const addElement = () => {
        if (!currentElement.name || currentElement.start === null || currentElement.end === null) {
            alert("Please enter name and mark both start and end.");
            return;
        }
        setElements(prev => ([ ...prev, { ...currentElement, no: prev.length + 1 } ]));
        setCurrentElement({ name: "", start: null, end: null, duration: null });
    };
    const removeElement = (idx) => {
        setElements(prev => prev.filter((_, i) => i !== idx).map((el, i) => ({ ...el, no: i + 1 })));
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("/api/MotionElement/analyze", elements);
            setResult(res.data);
        } catch {
            alert("Error analyzing motion elements");
        }
    };

    const togglePlay = () => {
        if (!videoRef.current) return;
        if (videoRef.current.paused) videoRef.current.play();
        else videoRef.current.pause();
    };

    const handleSeek = (e) => {
        const val = Number(e.target.value);
        if (videoRef.current) {
            videoRef.current.currentTime = val;
            setCurrentTime(val);
        }
    };

    const [segmentStart, setSegmentStart] = useState(0);
    const [segmentEnd, setSegmentEnd] = useState(0);
    // NEW timeline zoom
    const [segmentZoom, setSegmentZoom] = useState(1); // 1x .. 8x
    const baseTimelineWidth = 640;

    // NEW: timeline tick generator
    const getSegmentTicks = () => {
        const dur = debugInfo.duration ? Number(debugInfo.duration) : 0;
        if (!dur) return [];
        // choose step based on zoom
        const z = segmentZoom;
        let step = 5;
        if (dur <= 30) step = 1;
        if (z >= 3) step = Math.max(0.5, step / 2);
        if (z >= 5) step = Math.max(0.25, step / 2);
        const ticks = [];
        for (let t = 0; t <= dur + 0.0001; t += step) {
            ticks.push(+t.toFixed(2));
        }
        return ticks;
    };

    // DRAG HANDLES for segment selection
    const draggingRef = useRef(null); // 'start' | 'end'
    const timelineRef = useRef(null);

    const pctToTime = (pct) => {
        const dur = debugInfo.duration ? Number(debugInfo.duration) : 0;
        return Math.min(dur, Math.max(0, (pct / 100) * dur));
    };
    const timeToPct = (time) => {
        const dur = debugInfo.duration ? Number(debugInfo.duration) : 0;
        if (!dur) return 0;
        return (time / dur) * 100;
    };

    const onTimelineMouseDown = (e, handle) => {
        if (!debugInfo.duration) return;
        draggingRef.current = handle; // 'start' or 'end'
        document.addEventListener('mousemove', onTimelineMouseMove);
        document.addEventListener('mouseup', onTimelineMouseUp);
        e.preventDefault();
    };
    const onTimelineMouseMove = (e) => {
        if (!draggingRef.current || !timelineRef.current) return;
        const rect = timelineRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const pct = (x / rect.width) * 100;
        const t = pctToTime(pct);
        if (draggingRef.current === 'start') {
            const maxStart = segmentEnd - MIN_SEG_GAP;
            setSegmentStart(Math.min(maxStart, Math.max(0, t)));
        } else {
            const dur = debugInfo.duration ? Number(debugInfo.duration) : 0;
            const minEnd = segmentStart + MIN_SEG_GAP;
            setSegmentEnd(Math.min(dur, Math.max(minEnd, t)));
        }
    };
    const onTimelineMouseUp = () => {
        draggingRef.current = null;
        document.removeEventListener('mousemove', onTimelineMouseMove);
        document.removeEventListener('mouseup', onTimelineMouseUp);
    };

    // Segment zoom controls
    const incSegmentZoom = () => setSegmentZoom(z => Math.min(8, +(z * 1.5).toFixed(2)));
    const decSegmentZoom = () => setSegmentZoom(z => Math.max(1, +(z / 1.5).toFixed(2)));
    const resetSegmentZoom = () => setSegmentZoom(1);

    const [segmentName, setSegmentName] = useState("");
    const [segments, setSegments] = useState([]);
    const [activeSegmentId, setActiveSegmentId] = useState(null);
    const [loopSegmentId, setLoopSegmentId] = useState(null);
    const queueRef = useRef(null);
    const activeSegmentRef = useRef(null);
    useEffect(() => { activeSegmentRef.current = activeSegmentId; }, [activeSegmentId]);
    const MIN_SEG_GAP = 0.05;

    useEffect(() => {
        if (debugInfo.duration && Number(debugInfo.duration) > 0 && segmentEnd === 0) {
            const dur = Number(debugInfo.duration);
            setSegmentEnd(dur);
        }
    }, [debugInfo.duration, segmentEnd]);

    const handleSegmentStartChange = (e) => {
        let val = parseFloat(e.target.value);
        if (val >= segmentEnd - MIN_SEG_GAP) val = segmentEnd - MIN_SEG_GAP;
        if (val < 0) val = 0;
        setSegmentStart(val);
    };
    const handleSegmentEndChange = (e) => {
        let val = parseFloat(e.target.value);
        if (val <= segmentStart + MIN_SEG_GAP) val = segmentStart + MIN_SEG_GAP;
        const dur = debugInfo.duration ? Number(debugInfo.duration) : val;
        if (val > dur) val = dur;
        setSegmentEnd(val);
    };

    const useSelectionForCurrent = () => {
        if (segmentEnd - segmentStart < MIN_SEG_GAP) return;
        setCurrentElement(prev => ({
            ...prev,
            start: segmentStart,
            end: segmentEnd,
            duration: +(segmentEnd - segmentStart).toFixed(2)
        }));
    };

    const addSegment = () => {
        if (segmentEnd - segmentStart <= MIN_SEG_GAP) return alert("Segment too short.");
        const name = (segmentName || "").trim() || `Segment ${segments.length + 1}`;
        setSegments(prev => [
            ...prev,
            {
                id: Date.now().toString(36) + Math.random().toString(36).slice(2),
                name,
                start: +segmentStart.toFixed(2),
                end: +segmentEnd.toFixed(2),
                duration: +(segmentEnd - segmentStart).toFixed(2)
            }
        ]);
        setSegmentName("");
    };

    const removeSegment = (id) => {
        setSegments(prev => prev.filter(s => s.id !== id));
        if (activeSegmentId === id) setActiveSegmentId(null);
        if (loopSegmentId === id) setLoopSegmentId(null);
    };

    const playSegmentInternal = (id, loop = false, fromQueue = false) => {
        const seg = segments.find(s => s.id === id);
        if (!seg || !videoRef.current) return;
        setActiveSegmentId(id);
        if (!fromQueue) queueRef.current = null;
        if (loop) setLoopSegmentId(id); else if (loopSegmentId === id) setLoopSegmentId(null);
        videoRef.current.currentTime = seg.start;
        videoRef.current.play();
    };

    const playSegment = (id) => playSegmentInternal(id, false);
    const loopSegment = (id) => {
        if (loopSegmentId === id) {
            setLoopSegmentId(null);
        } else {
            setLoopSegmentId(id);
            playSegmentInternal(id, true);
        }
    };

    const stopSegment = () => {
        setActiveSegmentId(null);
        setLoopSegmentId(null);
        queueRef.current = null;
        videoRef.current && videoRef.current.pause();
    };

    const playAllSegments = () => {
        if (segments.length === 0) return;
        // sort by start time
        const ordered = [...segments].sort((a,b)=>a.start - b.start);
        // first plays immediately; rest queued
        const [first, ...rest] = ordered;
        queueRef.current = rest.map(s => s.id);
        playSegmentInternal(first.id, false, true);
    };

    const convertSegmentToElement = (id) => {
        const seg = segments.find(s => s.id === id);
        if (!seg) return;
        setElements(prev => [
            ...prev,
            {
                no: prev.length + 1,
                name: seg.name,
                start: seg.start,
                end: seg.end,
                duration: seg.duration
            }
        ]);
    };

    // NEW: click row to activate segment
    const handleSegmentRowClick = (seg) => {
        setActiveSegmentId(prev => prev === seg.id ? null : seg.id);
        if (videoRef.current) {
            videoRef.current.currentTime = seg.start;
        }
    };

    // NEW: activate segment directly from timeline block
    const activateSegmentOnTimeline = (seg) => {
        setActiveSegmentId(seg.id);
        setSegmentStart(seg.start);
        setSegmentEnd(seg.end);
        if (videoRef.current) videoRef.current.currentTime = seg.start;
    };

    return (
        <div style={{ display: "flex", gap: 32, maxWidth: 1200, margin: "0 auto" }}>
            {/* LEFT: VIDEO */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <h2 style={{ marginBottom: 12 }}>Video</h2>
                <input
                    type="file"
                    accept="video/mp4,video/*"
                    onChange={handleVideoChange}
                    style={{ marginBottom: 12 }}
                />
                {videoUrl && (
                    <>
                        <div
                            ref={videoAreaRef}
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
                            {/* Optional center crosshair when zoomed */}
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

                        {/* NEW: Seek bar + time display */}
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

                        {/* REPLACED old SEGMENT SELECTOR with new draggable timeline */}
                        <div style={{
                            marginTop: 10,
                            width: "100%",
                            maxWidth: 640,
                            display: "flex",
                            flexDirection: "column",
                            gap: 6,
                            fontSize: 11
                        }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8 }}>
                                <strong>Segment</strong>
                                <div>
                                    <span style={{ marginRight: 8 }}>
                                        {segmentStart.toFixed(2)}s - {segmentEnd.toFixed(2)}s ({(segmentEnd - segmentStart).toFixed(2)}s)
                                    </span>
                                    <button type="button" onClick={useSelectionForCurrent} style={{ fontSize: 11 }}>Use Selection</button>
                                </div>
                            </div>

                            {/* Timeline zoom controls */}
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                                <span style={{ fontSize: 11 }}>Timeline Zoom:</span>
                                <button type="button" onClick={decSegmentZoom} disabled={segmentZoom === 1} style={{ fontSize: 11 }}>-</button>
                                <button type="button" onClick={incSegmentZoom} disabled={segmentZoom >= 8} style={{ fontSize: 11 }}>+</button>
                                <button type="button" onClick={resetSegmentZoom} disabled={segmentZoom === 1} style={{ fontSize: 11 }}>Reset</button>
                                <span style={{ fontSize: 11 }}>{segmentZoom.toFixed(2)}x</span>
                            </div>

                            {/* Scroll wrapper */}
                            <div style={{
                                overflowX: "auto",
                                paddingBottom: 4
                            }}>
                                <div
                                    ref={timelineRef}
                                    style={{
                                        position: "relative",
                                        height: 54,
                                        width: baseTimelineWidth * segmentZoom,
                                        background: "#eee",
                                        borderRadius: 6,
                                        border: "1px solid #ccc",
                                        boxSizing: "border-box",
                                        userSelect: "none"
                                    }}
                                >
                                    {/* EXISTING SAVED SEGMENTS AS CLICKABLE BLOCKS (NEW) */}
                                    {segments.map(seg => {
                                        const left = timeToPct(seg.start);
                                        const width = timeToPct(seg.end) - left;
                                        const active = seg.id === activeSegmentId;
                                        return (
                                            <div
                                                key={"segblock-" + seg.id}
                                                onClick={(e) => { e.stopPropagation(); activateSegmentOnTimeline(seg); }}
                                                title={`${seg.name} (${seg.start.toFixed(2)}s - ${seg.end.toFixed(2)}s)`}
                                                style={{
                                                    position: "absolute",
                                                    top: 20,
                                                    left: `${left}%`,
                                                    width: `${width}%`,
                                                    height: 14,
                                                    background: active ? "#4a90e2" : "#d9ecff",
                                                    border: active ? "1px solid #2d6fb3" : "1px solid #a7c8e8",
                                                    borderRadius: 4,
                                                    cursor: "pointer",
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontSize: 9,
                                                    lineHeight: 1,
                                                    color: active ? "#fff" : "#084c86",
                                                    overflow: "hidden",
                                                    whiteSpace: "nowrap",
                                                    textOverflow: "ellipsis",
                                                    padding: "0 2px",
                                                    boxShadow: active ? "0 0 2px rgba(0,0,0,0.35)" : "none"
                                                }}
                                            >
                                                {seg.name}
                                            </div>
                                        );
                                    })}

                                    {/* Selection highlight (kept) */}
                                    <div
                                        style={{
                                            position: "absolute",
                                            top: 20,
                                            left: `${timeToPct(segmentStart)}%`,
                                            width: `${timeToPct(segmentEnd) - timeToPct(segmentStart)}%`,
                                            height: 14,
                                            background: "rgba(207,232,255,0.55)",
                                            border: "1px solid #6caee6",
                                            borderRadius: 4,
                                            pointerEvents: "none",
                                            mixBlendMode: "multiply"
                                        }}
                                    />

                                    {/* Start handle */}
                                    <div
                                        onMouseDown={(e) => onTimelineMouseDown(e, 'start')}
                                        style={{
                                            position: "absolute",
                                            top: 14,
                                            left: `calc(${timeToPct(segmentStart)}% - 6px)`,
                                            width: 12,
                                            height: 28,
                                            background: "#3d8fd9",
                                            border: "1px solid #1f6fae",
                                            borderRadius: 2,
                                            cursor: "ew-resize",
                                            boxShadow: "0 0 2px rgba(0,0,0,0.4)"
                                        }}
                                        title="Drag start"
                                    />
                                    {/* End handle */}
                                    <div
                                        onMouseDown={(e) => onTimelineMouseDown(e, 'end')}
                                        style={{
                                            position: "absolute",
                                            top: 14,
                                            left: `calc(${timeToPct(segmentEnd)}% - 6px)`,
                                            width: 12,
                                            height: 28,
                                            background: "#3d8fd9",
                                            border: "1px solid #1f6fae",
                                            borderRadius: 2,
                                            cursor: "ew-resize",
                                            boxShadow: "0 0 2px rgba(0,0,0,0.4)"
                                        }}
                                        title="Drag end"
                                    />

                                    {/* Ticks */}
                                    {getSegmentTicks().map(t => {
                                        const pct = timeToPct(t);
                                        return (
                                            <div key={t} style={{ position: "absolute", left: `${pct}%`, top: 0, width: 1 }}>
                                                <div style={{
                                                    position: "absolute",
                                                    top: 0,
                                                    height: 12,
                                                    width: 1,
                                                    background: "#777"
                                                }}/>
                                                <div style={{
                                                    position: "absolute",
                                                    top: 0,
                                                    transform: "translateX(-50%)",
                                                    fontSize: 9,
                                                    color: "#333"
                                                }}>{t}</div>
                                                <div style={{
                                                    position: "absolute",
                                                    top: 20,
                                                    height: 20,
                                                    width: 1,
                                                    background: "rgba(0,0,0,0.15)"
                                                }}/>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>
                        {/* END timeline with segment blocks */}

                        {/* NEW: Multi Segment Manager */}
                        {videoUrl && (
                            <div style={{
                                marginTop: 14,
                                width: "100%",
                                maxWidth: 640,
                                background: "#fafafa",
                                border: "1px solid #ddd",
                                borderRadius: 8,
                                padding: "10px 12px"
                            }}>
                                <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                                    <input
                                        type="text"
                                        placeholder="Segment name"
                                        value={segmentName}
                                        onChange={e => setSegmentName(e.target.value)}
                                        style={{ flex: 1, minWidth: 160 }}
                                    />
                                    <button type="button" onClick={addSegment}>Add Segment</button>
                                    <button type="button" onClick={playAllSegments} disabled={!segments.length}>Play All</button>
                                    <button type="button" onClick={stopSegment} disabled={!activeSegmentId}>Stop</button>
                                </div>
                                <div style={{ marginTop: 8, maxHeight: 180, overflowY: "auto" }}>
                                    {segments.length === 0 && (
                                        <div style={{ fontSize: 12, color: "#666" }}>No saved segments</div>
                                    )}
                                    {segments.map(seg => {
                                        const active = seg.id === activeSegmentId;
                                        const looping = seg.id === loopSegmentId;
                                        return (
                                            <div
                                                key={seg.id}
                                                onClick={() => handleSegmentRowClick(seg)}            // NEW
                                                role="button"                                         // NEW
                                                tabIndex={0}                                          // NEW
                                                style={{
                                                    display: "grid",
                                                    gridTemplateColumns: "1fr auto auto auto auto auto",
                                                    gap: 6,
                                                    alignItems: "center",
                                                    fontSize: 12,
                                                    padding: "4px 6px",
                                                    borderRadius: 4,
                                                    background: active ? (looping ? "#e8ffe8" : "#eef5ff") : "#fff",
                                                    border: active ? "1px solid #4a90e2" : "1px solid #ddd",
                                                    marginBottom: 4,
                                                    cursor: "pointer"                                   // NEW
                                                }}
                                            >
                                                <div style={{ fontWeight: 500, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                                    {seg.name}
                                                </div>
                                                <div>{seg.start.toFixed(2)}s</div>
                                                <div>{seg.end.toFixed(2)}s</div>
                                                <div>{seg.duration.toFixed(2)}s</div>
                                                <div style={{ display: "flex", gap: 4 }}>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); playSegment(seg.id); }}          // UPDATED
                                                        style={{ fontSize: 11 }}
                                                    >Play</button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); loopSegment(seg.id); }}          // UPDATED
                                                        style={{ fontSize: 11, background: looping ? "#4caf50" : undefined, color: looping ? "#fff" : undefined }}
                                                    >
                                                        {looping ? "Looping" : "Loop"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); convertSegmentToElement(seg.id); }} // UPDATED
                                                        style={{ fontSize: 11 }}
                                                    >
                                                        To Element
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => { e.stopPropagation(); removeSegment(seg.id); }}        // UPDATED
                                                        style={{ fontSize: 11, color: "#b00" }}
                                                    >
                                                        X
                                                    </button>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}

                        {/* Controls */}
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

                        {/* Current element input */}
                        <div style={{ marginTop: 10 }}>
                            <input
                                type="text"
                                placeholder="Motion Element Name"
                                value={currentElement.name}
                                onChange={handleNameChange}
                                style={{ marginRight: 8 }}
                            />
                            <button onClick={addElement}>Add Element</button>
                        </div>

                        {/* Times */}
                        <div style={{ marginTop: 8, fontSize: 14 }}>
                            Start: {currentElement.start !== null ? currentElement.start.toFixed(2) : "--"}s,{" "}
                            End: {currentElement.end !== null ? currentElement.end.toFixed(2) : "--"}s,{" "}
                            Duration: {currentElement.duration !== null ? currentElement.duration : "--"}s
                        </div>

                        {/* Debug */}
                        <div style={{
                            marginTop: 12,
                            fontSize: 11,
                            background: "#f5f5f5",
                            padding: "6px 8px",
                            borderRadius: 6,
                            width: "100%",
                            maxWidth: 640,
                            lineHeight: 1.4
                        }}>
                            <strong>Debug</strong> | MIME: {fileType || "(unknown)"}
                            {" "} | readyState: {debugInfo.readyState} ({readyMap[debugInfo.readyState]})
                            {" "} | network: {debugInfo.networkState} ({netMap[debugInfo.networkState]})
                            {" "} | duration: {debugInfo.duration || "--"}
                            {debugInfo.error && (
                                <div style={{ color: "#b00020" }}>Error: {debugInfo.error}</div>
                            )}
                            {!debugInfo.error && debugInfo.readyState < 2 && (
                                <div style={{ color: "#555" }}>Loading metadata...</div>
                            )}
                            {!debugInfo.error && debugInfo.readyState >= 2 && (
                                <div style={{ color: "#0a7" }}>Playable</div>
                            )}
                        </div>
                    </>
                )}
            </div>

            {/* RIGHT: TABLE */}
            <div style={{ flex: 1 }}>
                <h2>Motion Element Table</h2>
                <form onSubmit={handleSubmit}>
                    <table style={{ width: "100%", borderCollapse: "collapse" }}>
                        <thead>
                            <tr>
                                <th style={{ border: "1px solid #ccc" }}>No.</th>
                                <th style={{ border: "1px solid #ccc" }}>Motion Element</th>
                                <th style={{ border: "1px solid #ccc" }}>Start (s)</th>
                                <th style={{ border: "1px solid #ccc" }}>End (s)</th>
                                <th style={{ border: "1px solid #ccc" }}>Duration (s)</th>
                                <th style={{ border: "1px solid #ccc" }}>Action</th>
                            </tr>
                        </thead>
                        <tbody>
                        {elements.map((el, idx) => (
                            <tr key={idx}>
                                <td style={{ border: "1px solid #ccc", textAlign: "center" }}>{el.no}</td>
                                <td style={{ border: "1px solid #ccc" }}>{el.name}</td>
                                <td style={{ border: "1px solid #ccc", textAlign: "center" }}>{el.start.toFixed(2)}</td>
                                <td style={{ border: "1px solid #ccc", textAlign: "center" }}>{el.end.toFixed(2)}</td>
                                <td style={{ border: "1px solid #ccc", textAlign: "center" }}>{el.duration}</td>
                                <td style={{ border: "1px solid #ccc", textAlign: "center" }}>
                                    <button type="button" onClick={() => removeElement(idx)}>Remove</button>
                                </td>
                            </tr>
                        ))}
                        {elements.length === 0 && (
                            <tr>
                                <td colSpan={6} style={{ textAlign: "center", color: "#888" }}>No elements</td>
                            </tr>
                        )}
                        </tbody>
                    </table>
                    <button type="submit" style={{ marginTop: 16 }}>Analyze</button>
                </form>
                {result && (
                    <div style={{ marginTop: 24 }}>
                        <h3>Analysis Result</h3>
                        <div>Total Duration: {result.totalDuration} s</div>
                        <div>Most Frequent Element: {result.mostFrequentElement}</div>
                        <div>Element Count: {result.elementCount}</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default MotionElementAnalysis;
