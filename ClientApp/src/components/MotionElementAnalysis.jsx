import React, { useRef, useState, useEffect } from "react";
import axios from "axios";
import VideoPlayer from "./VideoPlayer";
import TimelineSelector from "./TimelineSelector";
import SegmentManager from "./SegmentManager";
import MotionElementTable from "./MotionElementTable";
import DebugPanel from "./DebugPanel";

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

        // PREVIEW MODE: restrict playback strictly to previewRange (selection or single saved segment)
        if (previewRange) {
            if (v.currentTime >= previewRange.end - 0.01) {
                v.pause();
                v.currentTime = previewRange.start;
                setPreviewRange(null); // end preview
            }
            return; // skip normal segment queue/loop logic during preview
        }

        // Normal saved segment playback (loop / queue) only when not previewing
        if (activeSegmentRef.current) {
            const seg = segments.find(s => s.id === activeSegmentRef.current);
            if (seg && v.currentTime >= seg.end - 0.01) {
                if (loopSegmentId === seg.id) {
                    v.currentTime = seg.start;
                    v.play();
                } else if (queueRef.current && queueRef.current.length > 0) {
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
        setPreviewRange(null); // clear preview on new file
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
            const newStart = Math.min(maxStart, Math.max(0, t));
            setSegmentStart(newStart);
            if (videoRef.current) {
                videoRef.current.currentTime = newStart;         // sync video to start handle
                setCurrentTime(newStart);
            }
        } else {
            const dur = debugInfo.duration ? Number(debugInfo.duration) : 0;
            const minEnd = segmentStart + MIN_SEG_GAP;
            const newEnd = Math.min(dur, Math.max(minEnd, t));
            setSegmentEnd(newEnd);
            if (videoRef.current) {
                videoRef.current.currentTime = newEnd;           // sync video to end handle
                setCurrentTime(newEnd);
            }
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
    // NEW: previewing current unsaved selection
    const [previewRange, setPreviewRange] = useState(null); // {start,end,type:'selection'|'segment'} or null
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
        // cancel any preview
        if (previewRange) setPreviewRange(null);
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
        if (previewRange) setPreviewRange(null);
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
        setPreviewRange(null); // also stop any preview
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

    const previewSelection = () => {
        if (segmentEnd - segmentStart <= MIN_SEG_GAP) {
            alert("Selection too short to preview.");
            return;
        }
        if (!videoRef.current) return;
        // cancel segment playback / loops / queue
        setActiveSegmentId(null);
        setLoopSegmentId(null);
        queueRef.current = null;
        setPreviewRange({ start: segmentStart, end: segmentEnd, type: 'selection' });
        videoRef.current.currentTime = segmentStart;
        videoRef.current.play();
    };

    const previewSavedSegment = (seg) => {
        if (!videoRef.current) return;
        setLoopSegmentId(null);
        queueRef.current = null;
        setActiveSegmentId(seg.id); // show it active
        setPreviewRange({ start: seg.start, end: seg.end, type: 'segment', id: seg.id });
        videoRef.current.currentTime = seg.start;
        videoRef.current.play();
    };

    return (
        <div style={{ display: "flex", gap: 32, maxWidth: 1200, margin: "0 auto" }}>
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <h2 style={{ marginBottom: 12 }}>Video</h2>
                <VideoPlayer
                    videoRef={videoRef}
                    videoUrl={videoUrl}
                    handleVideoChange={handleVideoChange}
                    isPlaying={isPlaying}
                    togglePlay={togglePlay}
                    videoSpeed={videoSpeed}
                    setVideoSpeed={setVideoSpeed}
                    markStart={markStart}
                    markEnd={markEnd}
                    zoomLevel={zoomLevel}
                    zoomIn={zoomIn}
                    zoomOut={zoomOut}
                    resetZoom={resetZoom}
                    pan={pan}
                    setPan={setPan}
                    zoomRef={zoomRef}
                    panRef={panRef}
                    isDraggingRef={isDraggingRef}
                    dragStartRef={dragStartRef}
                    currentTime={currentTime}
                    debugInfo={debugInfo}
                    setCurrentTime={setCurrentTime}
                />

                {/* Seek bar retained inside VideoPlayer earlier – if you prefer external keep the old range here */}

                <TimelineSelector
                    debugInfo={debugInfo}
                    currentTime={currentTime}
                    segmentStart={segmentStart}
                    segmentEnd={segmentEnd}
                    setSegmentStart={setSegmentStart}
                    setSegmentEnd={setSegmentEnd}
                    segmentZoom={segmentZoom}
                    incSegmentZoom={incSegmentZoom}
                    decSegmentZoom={decSegmentZoom}
                    resetSegmentZoom={resetSegmentZoom}
                    segments={segments}
                    activeSegmentId={activeSegmentId}
                    activateSegmentOnTimeline={activateSegmentOnTimeline}
                    previewRange={previewRange}
                    previewSelection={previewSelection}
                    MIN_SEG_GAP={MIN_SEG_GAP}
                    useSelectionForCurrent={useSelectionForCurrent}
                />

                <SegmentManager
                    segmentName={segmentName}
                    setSegmentName={setSegmentName}
                    addSegment={addSegment}
                    playAllSegments={playAllSegments}
                    stopSegment={stopSegment}
                    segments={segments}
                    activeSegmentId={activeSegmentId}
                    loopSegmentId={loopSegmentId}
                    handleSegmentRowClick={handleSegmentRowClick}
                    playSegment={playSegment}
                    loopSegment={loopSegment}
                    previewRange={previewRange}
                    previewSavedSegment={previewSavedSegment}
                    convertSegmentToElement={convertSegmentToElement}
                    removeSegment={removeSegment}
                />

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
                <div style={{ marginTop: 8, fontSize: 14 }}>
                    Start: {currentElement.start !== null ? currentElement.start.toFixed(2) : "--"}s,{" "}
                    End: {currentElement.end !== null ? currentElement.end.toFixed(2) : "--"}s,{" "}
                    Duration: {currentElement.duration !== null ? currentElement.duration : "--"}s
                </div>

                <DebugPanel
                    fileType={fileType}
                    debugInfo={debugInfo}
                    readyMap={readyMap}
                    netMap={netMap}
                />
            </div>

            <div style={{ flex: 1 }}>
                <h2>Motion Element Table</h2>
                <MotionElementTable
                    elements={elements}
                    removeElement={removeElement}
                    handleSubmit={handleSubmit}
                    result={result}
                />
            </div>
        </div>
    );
};

export default MotionElementAnalysis;
