const USERS_KEY = "todo.users";
const SESSION_KEY = "todo.currentUser";

const getUsers = () => JSON.parse(localStorage.getItem(USERS_KEY) || "[]");
const saveUsers = (users) =>
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
const getCurrentUserEmail = () => localStorage.getItem(SESSION_KEY);
const setCurrentUserEmail = (email) => localStorage.setItem(SESSION_KEY, email);
const clearCurrentUser = () => localStorage.removeItem(SESSION_KEY);

const normalizeEmail = (email) => email.trim().toLowerCase();

async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hashBuffer))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

async function findUser(email) {
  const normalized = normalizeEmail(email);
  return getUsers().find((user) => user.email === normalized);
}

async function validateCredentials(email, password) {
  const user = await findUser(email);
  if (!user) return null;
  const passwordHash = await hashPassword(password);
  return user.passwordHash === passwordHash ? user : null;
}

async function registerUser(name, email, password) {
  const normalized = normalizeEmail(email);
  const users = getUsers();
  if (users.some((user) => user.email === normalized)) {
    throw new Error("This email is already registered.");
  }

  const passwordHash = await hashPassword(password);
  const newUser = {
    name: name.trim(),
    email: normalized,
    passwordHash,
  };

  users.push(newUser);
  saveUsers(users);
  setCurrentUserEmail(normalized);
  return newUser;
}

function getCurrentUser() {
  const email = getCurrentUserEmail();
  if (!email) return null;
  return getUsers().find((user) => user.email === email) || null;
}

function requireAuth() {
  if (!getCurrentUserEmail()) {
    window.location.href = "/login.html";
  }
}

function redirectIfAuthenticated() {
  if (getCurrentUserEmail()) {
    window.location.href = "/";
  }
}

function populateUserInfo() {
  const user = getCurrentUser();
  const display = document.getElementById("currentUserDisplay");
  if (display && user) {
    display.textContent = `Signed in as ${user.name || user.email}`;
  }
}

function attachLogoutButton() {
  const logoutButton = document.getElementById("logoutButton");
  if (!logoutButton) return;
  logoutButton.addEventListener("click", () => {
    clearCurrentUser();
    window.location.href = "/login.html";
  });
}

function initAuthForms() {
  const loginForm = document.getElementById("loginForm");
  const signupForm = document.getElementById("signupForm");
  const message = document.getElementById("message");

  if (loginForm) {
    loginForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const email = event.target.email.value;
      const password = event.target.password.value;
      const user = await validateCredentials(email, password);
      if (!user) {
        message.textContent = "Invalid email or password.";
        return;
      }
      setCurrentUserEmail(user.email);
      window.location.href = "/";
    });
  }

  if (signupForm) {
    signupForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      const name = event.target.name.value;
      const email = event.target.email.value;
      const password = event.target.password.value;
      const confirmPassword = event.target.confirmPassword.value;

      if (!name.trim() || !email.trim() || !password) {
        message.textContent = "Please fill in all fields.";
        return;
      }
      if (password !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        return;
      }
      if (password.length < 6) {
        message.textContent = "Password must be at least 6 characters.";
        return;
      }

      try {
        await registerUser(name, email, password);
        window.location.href = "/";
      } catch (error) {
        message.textContent = error.message;
      }
    });
  }
}

function initPage() {
  const authPage = document.body.dataset.authPage;
  if (authPage === "protected") {
    requireAuth();
    populateUserInfo();
    attachLogoutButton();
  }
  if (authPage === "login" || authPage === "signup") {
    redirectIfAuthenticated();
    initAuthForms();
  }
}

window.addEventListener("DOMContentLoaded", initPage);
