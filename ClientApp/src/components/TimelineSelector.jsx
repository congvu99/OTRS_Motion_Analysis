import React, { useRef, useEffect } from "react";

const baseTimelineWidth = 640;

const TimelineSelector = ({
    debugInfo,
    currentTime,
    segmentStart,
    segmentEnd,
    setSegmentStart,
    setSegmentEnd,
    segmentZoom,
    incSegmentZoom,
    decSegmentZoom,
    resetSegmentZoom,
    segments,
    activeSegmentId,
    activateSegmentOnTimeline,
    previewRange,
    previewSelection,
    MIN_SEG_GAP,
    useSelectionForCurrent
}) => {
    const timelineRef = useRef(null);
    const draggingRef = useRef(null);

    const dur = debugInfo.duration ? Number(debugInfo.duration) : 0;
    const timeToPct = (t) => dur ? (t / dur) * 100 : 0;
    const pctToTime = (pct) => dur ? Math.min(dur, Math.max(0, (pct / 100) * dur)) : 0;

    const getTicks = () => {
        if (!dur) return [];
        let step = 5;
        if (dur <= 30) step = 1;
        if (segmentZoom >= 3) step = Math.max(0.5, step / 2);
        if (segmentZoom >= 5) step = Math.max(0.25, step / 2);
        const arr = [];
        for (let t = 0; t <= dur + 0.0001; t += step) arr.push(+t.toFixed(2));
        return arr;
    };

    const onMouseDown = (e, handle) => {
        if (!dur) return;
        draggingRef.current = handle;
        document.addEventListener("mousemove", onMouseMove);
        document.addEventListener("mouseup", onMouseUp);
        e.preventDefault();
    };
    const onMouseMove = (e) => {
        if (!draggingRef.current || !timelineRef.current) return;
        const rect = timelineRef.current.getBoundingClientRect();
        const pct = ((e.clientX - rect.left) / rect.width) * 100;
        const t = pctToTime(pct);
        if (draggingRef.current === "start") {
            const maxStart = segmentEnd - MIN_SEG_GAP;
            setSegmentStart(Math.min(maxStart, Math.max(0, t)));
        } else {
            const minEnd = segmentStart + MIN_SEG_GAP;
            setSegmentEnd(Math.min(dur, Math.max(minEnd, t)));
        }
    };
    const onMouseUp = () => {
        draggingRef.current = null;
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
    };

    useEffect(() => () => {
        document.removeEventListener("mousemove", onMouseMove);
        document.removeEventListener("mouseup", onMouseUp);
    }, []);

    return (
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
                    <button
                        type="button"
                        onClick={previewSelection}
                        disabled={(previewRange && previewRange.type === 'selection') || (segmentEnd - segmentStart <= MIN_SEG_GAP)}
                        style={{ fontSize: 11, marginLeft: 4 }}
                    >
                        {previewRange && previewRange.type === 'selection' ? "Previewing..." : "Preview"}
                    </button>
                </div>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 11 }}>Timeline Zoom:</span>
                <button type="button" onClick={decSegmentZoom} disabled={segmentZoom === 1} style={{ fontSize: 11 }}>-</button>
                <button type="button" onClick={incSegmentZoom} disabled={segmentZoom >= 8} style={{ fontSize: 11 }}>+</button>
                <button type="button" onClick={resetSegmentZoom} disabled={segmentZoom === 1} style={{ fontSize: 11 }}>Reset</button>
                <span style={{ fontSize: 11 }}>{segmentZoom.toFixed(2)}x</span>
            </div>

            <div style={{ overflowX: "auto", paddingBottom: 4 }}>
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
                    <div
                        style={{
                            position: "absolute",
                            top: 0,
                            left: `${timeToPct(currentTime)}%`,
                            width: 2,
                            height: "100%",
                            background: "#ff2d75",
                            pointerEvents: "none",
                            boxShadow: "0 0 2px rgba(0,0,0,0.4)"
                        }}
                    />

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

                    <div
                        onMouseDown={(e) => onMouseDown(e, 'start')}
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
                    <div
                        onMouseDown={(e) => onMouseDown(e, 'end')}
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

                    {getTicks().map(t => {
                        const pct = timeToPct(t);
                        return (
                            <div key={t} style={{ position: "absolute", left: `${pct}%`, top: 0, width: 1 }}>
                                <div style={{ position: "absolute", top: 0, height: 12, width: 1, background: "#777" }}/>
                                <div style={{ position: "absolute", top: 0, transform: "translateX(-50%)", fontSize: 9, color: "#333" }}>{t}</div>
                                <div style={{ position: "absolute", top: 20, height: 20, width: 1, background: "rgba(0,0,0,0.15)" }}/>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
};

export default TimelineSelector;
