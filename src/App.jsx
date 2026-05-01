import { useEffect, useState } from "react";
import TaskItem from "./components/TaskItem";

// ============ CONSTANTS ============
const STORAGE_KEY = "todo.tasks.v1";
const SESSION_KEY = "todo.currentUser";
const USERS_KEY = "todo.users";

// ============ UTILITIES ============
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function getStoredUsers() {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
  } catch {
    return [];
  }
}

function saveUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function getCurrentSession() {
  try {
    const session = localStorage.getItem(SESSION_KEY);
    return session ? JSON.parse(session) : null;
  } catch {
    return null;
  }
}

function saveSession(user) {
  localStorage.setItem(SESSION_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveTasks(tasks) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // ignore write failures
  }
}

function createId() {
  if (typeof crypto !== "undefined") {
    if (crypto.randomUUID) return crypto.randomUUID();
    if (crypto.getRandomValues) {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      let out = "";
      for (const b of bytes) out += b.toString(16).padStart(2, "0");
      return out;
    }
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

// ============ LOGIN COMPONENT ============
function LoginPage({ onLoginSuccess, onSwitchToSignup }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const users = getStoredUsers();
      const normalized = email.trim().toLowerCase();
      const user = users.find((u) => u.email === normalized);

      if (!user) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }

      const passwordHash = await hashPassword(password);
      if (user.passwordHash !== passwordHash) {
        setError("Invalid email or password.");
        setLoading(false);
        return;
      }

      saveSession(user);
      onLoginSuccess(user);
    } catch (err) {
      setError("Login failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Login</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
              disabled={loading}
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <p className="auth-link">
          New here?{" "}
          <button
            type="button"
            onClick={onSwitchToSignup}
            style={{
              background: "none",
              border: "none",
              color: "#2563eb",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Create account
          </button>
        </p>
      </div>
    </div>
  );
}

// ============ SIGNUP COMPONENT ============
function SignupPage({ onSignupSuccess, onSwitchToLogin }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);

    try {
      const normalized = email.trim().toLowerCase();
      const users = getStoredUsers();

      if (users.some((u) => u.email === normalized)) {
        setError("Email already registered.");
        setLoading(false);
        return;
      }

      const passwordHash = await hashPassword(password);
      const newUser = {
        id: createId(),
        name: name.trim(),
        email: normalized,
        passwordHash,
      };

      users.push(newUser);
      saveUsers(users);
      saveSession(newUser);
      onSignupSuccess(newUser);
    } catch (err) {
      setError("Signup failed. Please try again.");
      setLoading(false);
    }
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1>Create Account</h1>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email</label>
            <input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              required
              disabled={loading}
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password</label>
            <input
              id="confirmPassword"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="••••••"
              required
              disabled={loading}
            />
          </div>

          {error && <p className="error-message">{error}</p>}

          <button type="submit" disabled={loading} className="btn btn-primary">
            {loading ? "Creating account..." : "Sign Up"}
          </button>
        </form>

        <p className="auth-link">
          Already have an account?{" "}
          <button
            type="button"
            onClick={onSwitchToLogin}
            style={{
              background: "none",
              border: "none",
              color: "#2563eb",
              cursor: "pointer",
              textDecoration: "underline",
            }}
          >
            Log in
          </button>
        </p>
      </div>
    </div>
  );
}

// ============ TASK APP COMPONENT ============
function TaskApp({ user, onLogout }) {
  const [tasks, setTasks] = useState(() => loadTasks());
  const [text, setText] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [tag, setTag] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    saveTasks(tasks);
  }, [tasks]);


  const filteredTasks = tasks.filter((task) => {
    if (filter === "completed") return task.completed;
    if (filter === "pending") return !task.completed;
    return true;
  });

  const searchedTasks = filteredTasks.filter((task) =>
    task.text.toLowerCase().includes(search.toLowerCase())
  );

  const addTask = () => {
    const value = text.trim();
    if (!value) return;
    if (value.length > 60) {
      alert("Task should be short (max 60 characters)");
      return;
    }

    const newTask = {
      id: createId(),
      text: value,
      completed: false,
      date,
      time,
      tag,
    };

    setTasks((prev) => [newTask, ...prev]);
    setText("");
    setDate("");
    setTime("");
    setTag("");
  };

  const deleteTask = (id) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const completeTask = (id) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, completed: !t.completed } : t))
    );
  };

  const editTask = (id, newText) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, text: newText } : t))
    );
  };

  const onKeyDown = (e) => {
    if (e.key === "Enter") addTask();
  };

  return (
    <div className="page">
      <div className="welcome-container">
        <div className="welcome-content">
          <div className="welcome-text">
            <h2>Welcome, {user.name || user.email} 👋</h2>
            <p className="welcome-tagline">Stay organized. Track your tasks. Get things done.</p>
          </div>
          <button
            onClick={onLogout}
            className="btn btn-logout"
          >
            Logout
          </button>
        </div>
      </div>

      <div className="container">
        <header className="header">
          <h1 className="title">To-Do List</h1>
          <p className="subtitle">Add tasks, complete them, stay on track.</p>
        </header>

        <div className="composer" role="form" aria-label="Add a task">
          <div className="composer-fields">
            <div style={{ flex: 1, minWidth: 0 }}>
              <input
                className="input composer-task"
                type="text"
                value={text}
                onChange={(e) => setText(e.target.value)}
                onKeyDown={onKeyDown}
                maxLength={60}
                placeholder="What do you need to do?"
                aria-label="Task text"
              />

              <div className="datetime-row">
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="date-input"
                  aria-label="Task date"
                />

                <input
                  type="time"
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="time-input"
                  aria-label="Task time"
                />
              </div>
            </div>
            <select
              className="input composer-compact composer-tag"
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              aria-label="Task tag"
            >
              <option value="">Tag</option>
              <option value="Work">Work</option>
              <option value="Personal">Personal</option>
              <option value="Study">Study</option>
            </select>
          </div>
          <button
            className="btn btn-primary"
            onClick={addTask}
            disabled={text.length > 60}
            type="button"
          >
            Add Task
          </button>
        </div>

        <p
          style={{
            margin: "6px 2px 0",
            color: "rgba(15, 23, 42, 0.65)",
            fontSize: 12,
          }}
        >
          {text.length}/60
        </p>

        <section className="list" aria-label="Tasks">
          <div style={{ display: "flex", gap: 10, marginTop: 12 }}>
            {["all", "completed", "pending"].map((f) => (
              <button
                key={f}
                className="btn"
                type="button"
                onClick={() => setFilter(f)}
                style={{
                  background:
                    filter === f ? "#111827" : "rgba(15, 23, 42, 0.08)",
                  color: filter === f ? "white" : "#0f172a",
                }}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>

          <input
            className="input"
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tasks…"
            aria-label="Search tasks"
            style={{ marginTop: 10 }}
          />

          {tasks.length === 0 ? (
            <div className="empty">No tasks yet</div>
          ) : searchedTasks.length === 0 ? (
            <div className="empty">No tasks found</div>
          ) : (
            <ul className="tasks">
              {searchedTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  onDelete={() => deleteTask(task.id)}
                  onComplete={() => completeTask(task.id)}
                  onEdit={(newText) => editTask(task.id, newText)}
                />
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

// ============ MAIN APP ============
export default function App() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("login");
  const [initialized, setInitialized] = useState(false);

  // Initialize ONCE on mount
  useEffect(() => {
    const session = getCurrentSession();
    if (session) {
      setUser(session);
      setPage("app");
    } else {
      setPage("login");
    }
    setInitialized(true);
  }, []); // Empty dependency array - runs ONCE

  if (!initialized) {
    return (
      <div
        style={{
          display: "grid",
          placeItems: "center",
          minHeight: "100vh",
          fontSize: "1.2rem",
          color: "#666",
        }}
      >
        Loading...
      </div>
    );
  }

  if (!user) {
    if (page === "signup") {
      return (
        <SignupPage
          onSignupSuccess={(newUser) => {
            setUser(newUser);
            setPage("app");
          }}
          onSwitchToLogin={() => setPage("login")}
        />
      );
    }

    return (
      <LoginPage
        onLoginSuccess={(loggedInUser) => {
          setUser(loggedInUser);
          setPage("app");
        }}
        onSwitchToSignup={() => setPage("signup")}
      />
    );
  }

  return (
    <TaskApp
      user={user}
      onLogout={() => {
        clearSession();
        setUser(null);
        setPage("login");
      }}
    />
  );
}
