import React from "react";
import { Link, Outlet, useLocation } from "react-router-dom";

const Layout: React.FC = () => {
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
          <Outlet />
        </section>
      </main>
    </div>
  );
};

export default Layout;
