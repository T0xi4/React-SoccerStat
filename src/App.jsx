import React, { useEffect, useState, Suspense } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Header from "./components/Header";
import Leagues from "./pages/Leagues";
import Teams from "./pages/Teams";
import "./theme.css";

function App() {
  
  const [theme, setTheme] = useState(() => {
    const saved = localStorage.getItem("theme");
    if (saved) return saved;
    return window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";
  });

    useEffect(() => {
    document.body.setAttribute("data-theme", theme);
    localStorage.setItem("theme", theme);
    }, [theme]);

    const toggleTheme = () => setTheme(t => (t === "light" ? "dark" : "light"));

  return (
    <Router>
      <Header theme={theme} toggleTheme={toggleTheme} />
      <Suspense fallback={null}></Suspense>
      <Routes>
        {/* Делаем Leagues стартовой страницей */}
        <Route path="/" element={<Leagues />} />
        <Route path="/Leagues" element={<Leagues />} />
        <Route path="/Teams" element={<Teams />} />
      </Routes>
    </Router>
  );
}

export default App;