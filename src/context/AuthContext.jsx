/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from "react";

const AuthContext = createContext();
const USERS_KEY = "accessgram-users";
const CURRENT_USER_KEY = "accessgram-current-user";
const DEFAULT_FOLLOWERS = 248;
const DEFAULT_FOLLOWING = 389;

function withProfileDefaults(user) {
  if (!user) {
    return null;
  }

  return {
    ...user,
    followers: Number(user.followers) > 0 ? user.followers : DEFAULT_FOLLOWERS,
    following: Number(user.following) > 0 ? user.following : DEFAULT_FOLLOWING,
  };
}

function readUsers() {
  try {
    return (JSON.parse(window.localStorage.getItem(USERS_KEY)) || []).map(withProfileDefaults);
  } catch {
    return [];
  }
}

function readCurrentUser() {
  try {
    return withProfileDefaults(JSON.parse(window.localStorage.getItem(CURRENT_USER_KEY)) || null);
  } catch {
    return null;
  }
}

function saveUsers(users) {
  window.localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

function saveCurrentUser(user) {
  if (user) {
    window.localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(user));
  } else {
    window.localStorage.removeItem(CURRENT_USER_KEY);
  }
}

export function AuthProvider({ children }) {
  const [users, setUsers] = useState(readUsers);
  const [currentUser, setCurrentUser] = useState(readCurrentUser);

  const register = ({ name, phone, email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();

    if (users.some((user) => user.email === normalizedEmail)) {
      return { ok: false, message: "This email is already registered. Please login instead." };
    }

    const user = {
      id: crypto.randomUUID(),
      name: name.trim(),
      phone: phone.trim(),
      email: normalizedEmail,
      password,
      bio: "New to AccessGram. Edit your bio from the profile page.",
      followers: DEFAULT_FOLLOWERS,
      following: DEFAULT_FOLLOWING,
    };
    const nextUsers = [...users, user];

    setUsers(nextUsers);
    setCurrentUser(user);
    saveUsers(nextUsers);
    saveCurrentUser(user);

    return { ok: true, message: `Registration complete. Welcome, ${user.name}.` };
  };

  const login = ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase();
    const user = users.find((item) => item.email === normalizedEmail && item.password === password);

    if (!user) {
      return { ok: false, message: "Login failed. Check your email and password, or register first." };
    }

    setCurrentUser(user);
    saveCurrentUser(user);
    return { ok: true, message: `Logged in as ${user.name}.` };
  };

  const logout = () => {
    setCurrentUser(null);
    saveCurrentUser(null);
  };

  const updateProfile = (updates) => {
    if (!currentUser) {
      return null;
    }

    const updatedUser = { ...currentUser, ...updates };
    const nextUsers = users.map((user) => (user.id === updatedUser.id ? updatedUser : user));

    setUsers(nextUsers);
    setCurrentUser(updatedUser);
    saveUsers(nextUsers);
    saveCurrentUser(updatedUser);

    return updatedUser;
  };

  const value = {
    users,
    currentUser,
    register,
    login,
    logout,
    updateProfile,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
