import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  Timestamp,
} from "firebase/firestore";

interface SourceDoc {
  id: string;
  title: string;
}

interface WorkflowStep {
  id: string;
  text: string;
  durationDays: number;
}

interface Workflow {
  id: string;
  title: string;
  sourceDocId: string;
  steps: WorkflowStep[];
  createdAt?: Timestamp;
}

const Workflows: React.FC = () => {
  const [sourceDocs, setSourceDocs] = useState<SourceDoc[]>([]);
  const [workflows, setWorkflows] = useState<Workflow[]>([]);

  const [title, setTitle] = useState("");
  const [sourceDocId, setSourceDocId] = useState("");
  const [steps, setSteps] = useState<WorkflowStep[]>([]);
  const [stepText, setStepText] = useState("");
  const [stepDuration, setStepDuration] = useState(1);

  const [saving, setSaving] = useState(false);

  // Load source documents
  useEffect(() => {
    const q = query(collection(db, "documents"), orderBy("createdAt", "desc"));
    return onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map((doc) => ({
        id: doc.id,
        title: doc.data().title,
      }));
      setSourceDocs(docs);
    });
  }, []);

  // Load workflows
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

  const addStep = () => {
    if (!stepText.trim()) return;

    const newStep: WorkflowStep = {
      id: crypto.randomUUID(),
      text: stepText.trim(),
      durationDays: stepDuration,
    };

    setSteps((prev) => [...prev, newStep]);
    setStepText("");
    setStepDuration(1);
  };

  const saveWorkflow = async () => {
    if (!title.trim() || !sourceDocId) return;

    setSaving(true);
    await addDoc(collection(db, "workflows"), {
      title: title.trim(),
      sourceDocId,
      steps,
      createdAt: Timestamp.now(),
    });

    // Reset form
    setTitle("");
    setSourceDocId("");
    setSteps([]);

    setSaving(false);
  };

  return (
    <div className="page">
      <h1>Workflow Generator</h1>
      <p>Create structured workflows based on your uploaded source documents.</p>

      {/* FORM */}
      <div
        style={{
          border: "1px solid #e5e7eb",
          padding: "1rem",
          borderRadius: 8,
          marginTop: "1.5rem",
          background: "white",
        }}
      >
        <h2>Create New Workflow</h2>

        {/* Workflow Title */}
        <div style={{ margin: "1rem 0" }}>
          <label style={{ fontWeight: 600 }}>Workflow Title</label>
          <input
            type="text"
            placeholder="e.g. BU Medical Leave Workflow"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            style={{
              width: "100%",
              padding: "0.5rem",
              marginTop: "0.3rem",
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
          />
        </div>

        {/* Source Document */}
        <div style={{ margin: "1rem 0" }}>
          <label style={{ fontWeight: 600 }}>Link to Source Document</label>
          <select
            value={sourceDocId}
            onChange={(e) => setSourceDocId(e.target.value)}
            style={{
              width: "100%",
              padding: "0.5rem",
              marginTop: "0.3rem",
              borderRadius: 6,
              border: "1px solid #d1d5db",
            }}
          >
            <option value="">Select Document</option>
            {sourceDocs.map((doc) => (
              <option key={doc.id} value={doc.id}>
                {doc.title}
              </option>
            ))}
          </select>
        </div>

        {/* Steps section */}
        <div style={{ marginTop: "1.5rem" }}>
          <h3>Workflow Steps</h3>

          <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.3rem" }}>
            <input
              type="text"
              placeholder="Step description"
              value={stepText}
              onChange={(e) => setStepText(e.target.value)}
              style={{ flex: 1, padding: "0.5rem", borderRadius: 6, border: "1px solid #d1d5db" }}
            />

            <input
              type="number"
              min={1}
              value={stepDuration}
              onChange={(e) => setStepDuration(Number(e.target.value))}
              style={{ width: "5rem", padding: "0.5rem", borderRadius: 6, border: "1px solid #d1d5db" }}
            />

            <button
              onClick={addStep}
              type="button"
              style={{
                padding: "0.5rem 1rem",
                borderRadius: 6,
                border: "none",
                background: "#2563eb",
                color: "white",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Add
            </button>
          </div>

          {/* Show added steps */}
          <ul style={{ listStyle: "none", marginTop: "1rem", padding: 0 }}>
            {steps.map((s) => (
              <li
                key={s.id}
                style={{
                  padding: "0.5rem",
                  border: "1px solid #e5e7eb",
                  borderRadius: 6,
                  marginTop: "0.3rem",
                  background: "#f9fafb",
                }}
              >
                <strong>{s.text}</strong> · {s.durationDays} days
              </li>
            ))}
          </ul>
        </div>

        {/* Save workflow button */}
        <button
          onClick={saveWorkflow}
          disabled={saving}
          style={{
            marginTop: "1rem",
            padding: "0.6rem 1.2rem",
            borderRadius: 999,
            border: "none",
            background: "#10b981",
            color: "white",
            fontWeight: 600,
            cursor: "pointer",
          }}
        >
          {saving ? "Saving..." : "Save Workflow"}
        </button>
      </div>

      {/* Saved workflows */}
      <h2 style={{ marginTop: "2rem" }}>Saved Workflows</h2>

      {workflows.map((wf) => (
        <div
          key={wf.id}
          style={{
            border: "1px solid #e5e7eb",
            borderRadius: 8,
            padding: "1rem",
            background: "white",
            marginTop: "1rem",
          }}
        >
          <h3>{wf.title}</h3>
          <p style={{ fontSize: "0.85rem", color: "#6b7280" }}>
            Linked Document ID: {wf.sourceDocId}
          </p>

          <ol style={{ paddingLeft: "1.5rem" }}>
            {wf.steps.map((s) => (
              <li key={s.id}>
                {s.text} <span style={{ color: "#6b7280" }}>({s.durationDays} days)</span>
              </li>
            ))}
          </ol>
        </div>
      ))}
    </div>
  );
};

export default Workflows;
