import React from "react";

const DebugPanel = ({ fileType, debugInfo, readyMap, netMap }) => (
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
);

export default DebugPanel;
