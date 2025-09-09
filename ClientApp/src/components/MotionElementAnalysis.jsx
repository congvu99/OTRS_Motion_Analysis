import React, {useRef, useState, useEffect} from "react";
import axios from "axios";

const MotionElementAnalysis = () => {
    const videoRef = useRef(null);
    const [videoUrl, setVideoUrl] = useState("");
    const [elements, setElements] = useState([]);
    const [currentElement, setCurrentElement] = useState({ name: "", start: null, end: null, duration: null });
    const [result, setResult] = useState(null);
    const [videoSpeed, setVideoSpeed] = useState(1);

    // Handle video file upload
    const handleVideoChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (videoUrl) URL.revokeObjectURL(videoUrl);
        setVideoUrl(URL.createObjectURL(file));
        setElements([]);
        setCurrentElement({ name: "", start: null, end: null, duration: null });
        setResult(null);
    };

    // Sync playback speed
    useEffect(() => {
        if (videoRef.current) {
            videoRef.current.playbackRate = videoSpeed;
        }
    }, [videoSpeed]);

    // Cleanup object URL on unmount
    useEffect(() => {
        return () => {
            if (videoUrl) URL.revokeObjectURL(videoUrl);
        };
    }, [videoUrl]);

    // Mark start time
    const markStart = () => {
        if (!videoRef.current) return;
        setCurrentElement(prev => ({ ...prev, start: videoRef.current.currentTime, end: null, duration: null }));
        videoRef.current.play();
    };

    // Mark end time and calculate duration
    const markEnd = () => {
        if (!videoRef.current || currentElement.start === null) return;
        const end = videoRef.current.currentTime;
        const duration = Math.max(0, +(end - currentElement.start).toFixed(2));
        setCurrentElement(prev => ({ ...prev, end, duration }));
        videoRef.current.pause();
    };

    // Handle name change
    const handleNameChange = (e) => {
        const { value } = e.target;
        setCurrentElement(prev => ({ ...prev, name: value }));
    };

    // Add element
    const addElement = () => {
        if (!currentElement.name || currentElement.start === null || currentElement.end === null) {
            alert("Please enter name and mark both start and end.");
            return;
        }
        setElements(prev => ([ ...prev, { ...currentElement, no: prev.length + 1 } ]));
        setCurrentElement({ name: "", start: null, end: null, duration: null });
    };

    // Remove element
    const removeElement = (idx) => {
        setElements(prev => prev.filter((_, i) => i !== idx).map((el, i) => ({ ...el, no: i + 1 })));
    };

    // Submit
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await axios.post("/api/MotionElement/analyze", elements);
            setResult(res.data);
        } catch {
            alert("Error analyzing motion elements");
        }
    };

    return (
        <div style={{ display: "flex", gap: 32, maxWidth: 1100, margin: "0 auto" }}>
            {/* Left: Video */}
            <div style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center" }}>
                <h2>Video</h2>
                <input type="file" accept="video/*" onChange={handleVideoChange} style={{ marginBottom: 16 }} />
                {videoUrl && (
                    <>
                        <div style={{ width: "100%", maxWidth: 480 }}>
                            <video
                                ref={videoRef}
                                src={videoUrl}
                                controls
                                style={{ width: "100%", border: "1px solid #ccc", borderRadius: 8 }}
                            />
                        </div>
                        {/* Speed selector now sits next to Mark Start */}
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 8, marginTop: 12 }}>
                            <label htmlFor="speedSelect" style={{ fontSize: 13 }}>Speed</label>
                            <select
                                id="speedSelect"
                                value={videoSpeed}
                                onChange={e => setVideoSpeed(Number(e.target.value))}
                                style={{ width: 80 }}
                            >
                                {[0.25, 0.5, 1, 1.5, 2].map(speed => (
                                    <option key={speed} value={speed}>{speed}x</option>
                                ))}
                            </select>
                            <button onClick={markStart}>Mark Start</button>
                            <button onClick={markEnd}>Mark End</button>
                            <span style={{ fontSize: 13 }}>{videoSpeed}x</span>
                        </div>
                        <div style={{ marginTop: 8 }}>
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
                    </>
                )}
            </div>
            {/* Right: Motion Element Table */}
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
