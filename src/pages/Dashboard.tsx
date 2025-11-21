import React from "react";

const Dashboard: React.FC = () => {
  return (
    <div className="page">
      <h1>RWIS Dashboard</h1>
      <p>
        Welcome to the Real-World Workflow Intelligence System.
        Use the sidebar to upload documents, build workflows, and run simulations.
      </p>
      <ul>
        <li>📂 Upload real-world documents (PDFs, screenshots, emails)</li>
        <li>🧭 Generate structured workflows from messy processes</li>
        <li>🧪 Simulate timelines and constraints</li>
        <li>🔁 Adapt when steps change or get rejected</li>
      </ul>
    </div>
  );
};

export default Dashboard;
