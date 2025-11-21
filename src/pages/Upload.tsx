import React, { useState, useEffect } from "react";
import { collection, addDoc, onSnapshot, query, orderBy, Timestamp } from "firebase/firestore";
import { db } from "../firebase";

interface RwisDocument {
  id: string;
  title: string;
  sourceType: string;
  rawText: string;
  createdAt?: Timestamp | null;
}

const Upload: React.FC = () => {
  const [title, setTitle] = useState("");
  const [sourceType, setSourceType] = useState("email");
  const [rawText, setRawText] = useState("");
  const [documents, setDocuments] = useState<RwisDocument[]>([]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // 🔹 Load documents in real-time from Firestore
  useEffect(() => {
    const q = query(collection(db, "documents"), orderBy("createdAt", "desc"));

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const docs: RwisDocument[] = snapshot.docs.map((doc) => {
          const data = doc.data() as Omit<RwisDocument, "id">;
          return {
            id: doc.id,
            ...data,
          };
        });
        setDocuments(docs);
      },
      (err) => {
        console.error("Error listening to documents:", err);
        setError("Failed to load documents. Check console for details.");
      }
    );

    return () => unsubscribe();
  }, []);

  // 🔹 Handle form submit: save to Firestore
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim() || !rawText.trim()) {
      setError("Title and content are required.");
      return;
    }

    setIsSaving(true);
    try {
      await addDoc(collection(db, "documents"), {
        title: title.trim(),
        sourceType,
        rawText: rawText.trim(),
        createdAt: Timestamp.now(),
      });

      // Clear form
      setTitle("");
      setSourceType("email");
      setRawText("");
    } catch (err) {
      console.error("Error saving document:", err);
      setError("Failed to save document.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="page">
      <h1>Knowledge Extractor – Upload Center</h1>
      <p>
        Instead of uploading files, paste the text from emails, PDFs, BU pages, 
        CATO logs, etc. RWIS will treat these as source documents for workflow extraction.
      </p>

      <form onSubmit={handleSubmit} style={{ marginTop: "1rem", marginBottom: "2rem" }}>
        <div style={{ marginBottom: "0.75rem" }}>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.25rem" }}>
            Title
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., BU Medical Leave Instructions Email"
            style={{ width: "100%", padding: "0.5rem", borderRadius: 4, border: "1px solid #d1d5db" }}
          />
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.25rem" }}>
            Source Type
          </label>
          <select
            value={sourceType}
            onChange={(e) => setSourceType(e.target.value)}
            style={{ width: "100%", padding: "0.5rem", borderRadius: 4, border: "1px solid #d1d5db" }}
          >
            <option value="email">Email</option>
            <option value="pdf">PDF</option>
            <option value="screenshot">Screenshot</option>
            <option value="portal">Portal Page (BU / Gov / Company)</option>
            <option value="log">CATO / System Log</option>
            <option value="other">Other</option>
          </select>
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label style={{ display: "block", fontWeight: 600, marginBottom: "0.25rem" }}>
            Raw Text
          </label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Paste the content here. For example, BU website instructions, an email from the registrar, or device posture logs."
            rows={8}
            style={{ width: "100%", padding: "0.5rem", borderRadius: 4, border: "1px solid #d1d5db", fontFamily: "monospace" }}
          />
        </div>

        {error && (
          <p style={{ color: "red", marginBottom: "0.75rem" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSaving}
          style={{
            padding: "0.6rem 1.2rem",
            borderRadius: 999,
            border: "none",
            background: "#2563eb",
            color: "white",
            fontWeight: 600,
            cursor: isSaving ? "default" : "pointer",
            opacity: isSaving ? 0.7 : 1,
          }}
        >
          {isSaving ? "Saving..." : "Save Document to RWIS"}
        </button>
      </form>

      <hr />

      <h2>Saved Source Documents</h2>
      {documents.length === 0 && (
        <p style={{ color: "#6b7280" }}>No documents yet. Add one above to get started.</p>
      )}

      <ul style={{ listStyle: "none", padding: 0, marginTop: "1rem" }}>
        {documents.map((doc) => (
          <li
            key={doc.id}
            style={{
              border: "1px solid #e5e7eb",
              borderRadius: 8,
              padding: "0.75rem 1rem",
              marginBottom: "0.75rem",
              background: "white",
            }}
          >
            <div style={{ fontWeight: 600 }}>{doc.title}</div>
            <div style={{ fontSize: "0.85rem", color: "#6b7280" }}>
              Type: {doc.sourceType}{" "}
              {doc.createdAt && (
                <>
                  · {doc.createdAt.toDate().toLocaleString()}
                </>
              )}
            </div>
            <pre
              style={{
                marginTop: "0.5rem",
                whiteSpace: "pre-wrap",
                fontSize: "0.85rem",
                background: "#f9fafb",
                padding: "0.5rem",
                borderRadius: 4,
                maxHeight: 200,
                overflow: "auto",
              }}
            >
              {doc.rawText}
            </pre>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Upload;
