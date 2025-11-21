import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  onSnapshot,
  orderBy,
  query,
  Timestamp,
} from "firebase/firestore";

interface WorkflowStep {
  id: string;
  text: string;
  durationDays: number;
}

interface Workflow {
  id: string;
  title: string;
  steps: WorkflowStep[];
  createdAt?: Timestamp;
}

interface SimulatedStep {
  id: string;
  text: string;
  durationDays: number;
  startDate: Date;
  endDate: Date;
}

const Simulation: React.FC = () => {
  const [workflows, setWorkflows] = useState<Workflow[]>([]);
  const [selectedWorkflowId, setSelectedWorkflowId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [simulatedSteps, setSimulatedSteps] = useState<SimulatedStep[]>([]);
  const [totalDuration, setTotalDuration] = useState<number | null>(null);
  const [bottleneckStep, setBottleneckStep] = useState<SimulatedStep | null>(
    null
  );

  // Load workflows from Firestore
  useEffect(() => {
    const q = query(collection(db, "workflows"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      const flows = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...(doc.data() as Workflow),
      }));
      setWorkflows(flows);
    });
  }, []);

  const handleRunSimulation = () => {
    const wf = workflows.find((w) => w.id === selectedWorkflowId);
    if (!wf || !startDate) {
      setSimulatedSteps([]);
      setTotalDuration(null);
      setBottleneckStep(null);
      return;
    }

    // Base start date
    const baseDate = new Date(startDate);
    if (Number.isNaN(baseDate.getTime())) {
      alert("Invalid start date");
      return;
    }

    let currentStart = new Date(baseDate);
    const sims: SimulatedStep[] = [];

    wf.steps.forEach((step) => {
      const stepStart = new Date(currentStart);
      const stepEnd = new Date(stepStart);
      stepEnd.setDate(stepEnd.getDate() + step.durationDays);

      sims.push({
        id: step.id,
        text: step.text,
        durationDays: step.durationDays,
        startDate: stepStart,
        endDate: stepEnd,
      });

      // Next step starts the day after this one ends
      currentStart = new Date(stepEnd);
    });

    setSimulatedSteps(sims);

    if (sims.length > 0) {
      const total = sims.reduce((sum, s) => sum + s.durationDays, 0);
      setTotalDuration(total);

      let max = sims[0];
      sims.forEach((s) => {
        if (s.durationDays > max.durationDays) {
          max = s;
        }
      });
      setBottleneckStep(max);
    } else {
      setTotalDuration(null);
      setBottleneckStep(null);
    }
  };

  const formatDate = (d: Date) =>
    d.toLocaleDateString(undefined, {
      year: "numeric",
      month: "short",
      day: "numeric",
    });

  return (
    <div className="page">
      <h1>Simulation Engine</h1>
      <p>
        Choose a workflow and a start date. RWIS will calculate the expected
        schedule, total duration, and the bottleneck step.
      </p>

      {/* Controls */}
      <div
        style={{
          border: "1px solid #e5e7eb",
          borderRadius: 8,
          padding: "1rem",
          marginTop: "1rem",
          background: "white",
        }}
      >
        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontWeight: 600 }}>Workflow</label>
          <select
            value={selectedWorkflowId}
            onChange={(e) => setSelectedWorkflowId(e.target.value)}
            style={{
              width: "100%",
              padding: "0.5rem",
              marginTop: "0.3rem",
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
          >
            <option value="">Select workflow</option>
            {workflows.map((wf) => (
              <option key={wf.id} value={wf.id}>
                {wf.title}
              </option>
            ))}
          </select>
        </div>

        <div style={{ marginBottom: "1rem" }}>
          <label style={{ fontWeight: 600 }}>Start Date</label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            style={{
              width: "100%",
              padding: "0.5rem",
              marginTop: "0.3rem",
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
          />
        </div>

        <button
          type="button"
          onClick={handleRunSimulation}
          style={{
            padding: "0.6rem 1.2rem",
            borderRadius: 999,
            border: "none",
            background: "#4f46e5",
            color: "white",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          Run Simulation
        </button>
      </div>

      {/* Results */}
      {totalDuration !== null && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            borderRadius: 8,
            border: "1px solid #d1d5db",
            background: "#eef2ff",
          }}
        >
          <h2>Simulation Summary</h2>
          <p>
            Total duration: <strong>{totalDuration} days</strong>
          </p>
          {bottleneckStep && (
            <p>
              Bottleneck step:{" "}
              <strong>
                {bottleneckStep.text} ({bottleneckStep.durationDays} days)
              </strong>
            </p>
          )}
        </div>
      )}

      {/* Steps table */}
      {simulatedSteps.length > 0 && (
        <div
          style={{
            marginTop: "1.5rem",
            padding: "1rem",
            borderRadius: 8,
            border: "1px solid #e5e7eb",
            background: "white",
          }}
        >
          <h2>Step-by-Step Schedule</h2>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "0.5rem",
            }}
          >
            <thead>
              <tr>
                <th
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid #e5e7eb",
                    padding: "0.5rem",
                  }}
                >
                  Step
                </th>
                <th
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid #e5e7eb",
                    padding: "0.5rem",
                  }}
                >
                  Duration (days)
                </th>
                <th
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid #e5e7eb",
                    padding: "0.5rem",
                  }}
                >
                  Start
                </th>
                <th
                  style={{
                    textAlign: "left",
                    borderBottom: "1px solid #e5e7eb",
                    padding: "0.5rem",
                  }}
                >
                  End
                </th>
              </tr>
            </thead>
            <tbody>
              {simulatedSteps.map((s) => (
                <tr key={s.id}>
                  <td
                    style={{
                      borderBottom: "1px solid #f3f4f6",
                      padding: "0.5rem",
                    }}
                  >
                    {s.text}
                  </td>
                  <td
                    style={{
                      borderBottom: "1px solid #f3f4f6",
                      padding: "0.5rem",
                    }}
                  >
                    {s.durationDays}
                  </td>
                  <td
                    style={{
                      borderBottom: "1px solid #f3f4f6",
                      padding: "0.5rem",
                    }}
                  >
                    {formatDate(s.startDate)}
                  </td>
                  <td
                    style={{
                      borderBottom: "1px solid #f3f4f6",
                      padding: "0.5rem",
                    }}
                  >
                    {formatDate(s.endDate)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedWorkflowId && simulatedSteps.length === 0 && (
        <p style={{ marginTop: "1rem", color: "#6b7280" }}>
          This workflow has no steps yet. Add steps in the Workflow Generator page.
        </p>
      )}
    </div>
  );
};

export default Simulation;
