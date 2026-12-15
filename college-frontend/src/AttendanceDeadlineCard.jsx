import React, { useState, useEffect } from "react";

export default function AttendanceDeadlineCard({ apiBaseUrl, onDeadlineUpdated }) {
  const [deadline, setDeadline] = useState("");
  const [savedDeadline, setSavedDeadline] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState({ type: "", text: "" });

  const cleanBase = (apiBaseUrl || "").replace(/\/api\/?$/, "").replace(/\/$/, "");
  const endpoint = `${cleanBase}/api/admin/attendance-deadline`;

  useEffect(() => {
    const fetchDeadline = async () => {
      try {
        const res = await fetch(endpoint);
        if (!res.ok) throw new Error(`Server returned ${res.status}`);
        const data = await res.json();
        setDeadline(data.extension_date || "");
        setSavedDeadline(data.extension_date || "");
        if (onDeadlineUpdated && data.extension_date) {
          onDeadlineUpdated(data.extension_date);
        }
      } catch (err) {
        setStatus({ type: "error", text: `Failed to load deadline (${err.message})` });
      } finally {
        setLoading(false);
      }
    };
    fetchDeadline();
  }, [endpoint]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!deadline) return;

    setSaving(true);
    setStatus({ type: "", text: "" });

    try {
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ extension_date: deadline }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Failed to update deadline.");
      }

      setSavedDeadline(data.extension_date);
      if (onDeadlineUpdated) onDeadlineUpdated(data.extension_date);
      setStatus({ type: "success", text: data.message });
    } catch (err) {
      setStatus({ type: "error", text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const todayStr = new Date().toISOString().split("T")[0];
  const isWindowOpen = savedDeadline && todayStr <= savedDeadline;

  return (
    <div
      style={{
        backgroundColor: "#f8fafc",
        border: "1px solid #cbd5e1",
        borderRadius: "10px",
        padding: "14px 18px",
        marginBottom: "16px",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "12px" }}>
        <div>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <strong style={{ fontSize: "14px", color: "#1e293b" }}>
              Admin Control: Attendance Backfill Deadline
            </strong>
            {!loading && savedDeadline && (
              <span
                style={{
                  fontSize: "11px",
                  fontWeight: 600,
                  padding: "2px 8px",
                  borderRadius: "999px",
                  backgroundColor: isWindowOpen ? "#dcfce7" : "#fee2e2",
                  color: isWindowOpen ? "#15803d" : "#b91c1c",
                }}
              >
                {isWindowOpen ? "Open" : "Expired"}
              </span>
            )}
          </div>
          <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>
            Faculty can submit past-date attendance only on or before this date.
          </div>
        </div>

        {loading ? (
          <span style={{ fontSize: "13px", color: "#64748b" }}>Loading...</span>
        ) : (
          <form onSubmit={handleSave} style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <input
              type="date"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              required
              style={{
                padding: "7px 10px",
                borderRadius: "6px",
                border: "1px solid #cbd5e1",
                fontSize: "13px",
                backgroundColor: "#ffffff",
              }}
            />
            <button
              type="submit"
              disabled={saving || deadline === savedDeadline}
              style={{
                padding: "8px 16px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: saving || deadline === savedDeadline ? "#94a3b8" : "#1d4ed8",
                color: "#ffffff",
                fontWeight: 600,
                fontSize: "13px",
                cursor: saving || deadline === savedDeadline ? "not-allowed" : "pointer",
              }}
            >
              {saving ? "Saving..." : "Update Deadline"}
            </button>
          </form>
        )}
      </div>

      {status.text && (
        <div
          style={{
            marginTop: "8px",
            fontSize: "12px",
            fontWeight: 500,
            color: status.type === "success" ? "#15803d" : "#b91c1c",
          }}
        >
          {status.text}
        </div>
      )}
    </div>
  );
}