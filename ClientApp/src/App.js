import { AnalysisStart } from "./components/AnalysisStart/AnalysisStart";
import { Route, Routes } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="/analysis-start" element={<AnalysisStart />} />
      {/* ...existing code... */}
    </Routes>
  );
}

export default App;