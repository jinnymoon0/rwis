import React from "react";
import { BrowserRouter, Routes, Route, Link, useLocation } from "react-router-dom";
import "./index.css";
import Dashboard from "./pages/Dashboard";
import Upload from "./pages/Upload";
import Workflows from "./pages/Workflows";
import Simulation from "./pages/Simulation";

const Shell: React.FC = () => {
  const location = useLocation();

  const isActive = (path: string) =>
    location.pathname === path ? "nav-link active" : "nav-link";

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="logo">
          <span className="logo-mark">RWIS</span>
          <span className="logo-sub">Real-World Workflow Intelligence</span>
        </div>
        <nav>
          <ul>
            <li>
              <Link to="/" className={isActive("/")}>
                🏠 Dashboard
              </Link>
            </li>
            <li>
              <Link to="/upload" className={isActive("/upload")}>
                📂 Knowledge Extractor
              </Link>
            </li>
            <li>
              <Link to="/workflows" className={isActive("/workflows")}>
                🧭 Workflows
              </Link>
            </li>
            <li>
              <Link to="/simulation" className={isActive("/simulation")}>
                🧪 Simulation Engine
              </Link>
            </li>
          </ul>
        </nav>
      </aside>

      <main className="main">
        <header className="topbar">
          <h2>RWIS Control Panel</h2>
        </header>
        <section className="content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/upload" element={<Upload />} />
            <Route path="/workflows" element={<Workflows />} />
            <Route path="/simulation" element={<Simulation />} />
          </Routes>
        </section>
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Shell />
    </BrowserRouter>
  );
};

export default App;
