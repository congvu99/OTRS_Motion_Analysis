import React from "react";

const SegmentManager = ({
    segmentName,
    setSegmentName,
    addSegment,
    playAllSegments,
    stopSegment,
    segments,
    activeSegmentId,
    loopSegmentId,
    handleSegmentRowClick,
    playSegment,
    loopSegment,
    previewRange,
    previewSavedSegment,
    convertSegmentToElement,
    removeSegment
}) => (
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
                        onClick={() => handleSegmentRowClick(seg)}
                        role="button"
                        tabIndex={0}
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
                            cursor: "pointer"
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
                                onClick={(e) => { e.stopPropagation(); playSegment(seg.id); }}
                                style={{ fontSize: 11 }}
                            >Play</button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); loopSegment(seg.id); }}
                                style={{ fontSize: 11, background: looping ? "#4caf50" : undefined, color: looping ? "#fff" : undefined }}
                            >
                                {looping ? "Looping" : "Loop"}
                            </button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); previewSavedSegment(seg); }}
                                disabled={previewRange && previewRange.type === 'segment' && previewRange.id === seg.id}
                                style={{ fontSize: 11 }}
                            >
                                {previewRange && previewRange.type === 'segment' && previewRange.id === seg.id ? "Previewing..." : "Preview"}
                            </button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); convertSegmentToElement(seg.id); }}
                                style={{ fontSize: 11 }}
                            >
                                To Element
                            </button>
                            <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); removeSegment(seg.id); }}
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
);

export default SegmentManager;
