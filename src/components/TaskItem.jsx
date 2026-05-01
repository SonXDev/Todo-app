import { useState } from "react";

export default function TaskItem({ task, onDelete, onComplete, onEdit }) {
  const { text, completed, date, time, tag } = task;
  const hasMeta = Boolean(date) || Boolean(time);
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState(text);

  return (
    <li className={`task ${completed ? "task-completed" : ""}`}>
      <div>
        {isEditing ? (
          <input
            className="input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            aria-label="Edit task text"
          />
        ) : (
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span className="task-text">{text}</span>
            {tag ? (
              <span
                className="tag"
                style={{
                  fontSize: 12,
                  padding: "2px 8px",
                  borderRadius: 999,
                  background: "rgba(15, 23, 42, 0.08)",
                  border: "1px solid rgba(15, 23, 42, 0.12)",
                  color: "rgba(15, 23, 42, 0.8)",
                  whiteSpace: "nowrap",
                }}
              >
                {tag}
              </span>
            ) : null}
          </div>
        )}
        {hasMeta ? (
          <div
            className="task-meta"
            style={{
              marginTop: 4,
              fontSize: 12,
              color: "rgba(15, 23, 42, 0.65)",
            }}
          >
            {date ? `📅 ${date}` : null}
            {date && time ? " " : null}
            {time ? `⏰ ${time}` : null}
          </div>
        ) : null}
      </div>

      <div className="task-actions">
        {isEditing ? (
          <>
            <button
              className="btn btn-primary"
              type="button"
              onClick={() => {
                const value = draft.trim();
                if (!value) return;
                onEdit?.(value);
                setIsEditing(false);
              }}
              disabled={!draft.trim()}
              aria-disabled={!draft.trim()}
            >
              Save
            </button>
            <button
              className="btn"
              type="button"
              onClick={() => {
                setDraft(text);
                setIsEditing(false);
              }}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            className="btn"
            type="button"
            onClick={() => {
              setDraft(text);
              setIsEditing(true);
            }}
            disabled={completed}
            style={{
              opacity: completed ? 0.5 : 1,
              cursor: completed ? 'not-allowed' : 'pointer'
            }}
          >
            ✏️ Edit
          </button>
        )}
        <button
          className={`btn btn-toggle ${completed ? 'btn-completed' : 'btn-complete'}`}
          type="button"
          onClick={onComplete}
          aria-pressed={completed}
        >
          {completed ? 'Completed ✓' : 'Mark as Done'}
        </button>

        <button className="btn btn-danger" type="button" onClick={onDelete}>
          🗑 Delete
        </button>
      </div>
    </li>
  );
}

