import React from "react";

const MotionElementTable = ({ elements, removeElement, handleSubmit, result }) => (
    <>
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
    </>
);

export default MotionElementTable;
