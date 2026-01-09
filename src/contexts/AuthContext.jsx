import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext(undefined);

const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:4000";

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
};

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Restore session from localStorage
        const stored = localStorage.getItem("chatapp_session");
        if (stored) {
            try {
                const { user: u, token: t } = JSON.parse(stored);
                setUser(u);
                setToken(t);
            } catch (e) {
                console.error("Failed to parse session", e);
            }
        }
        setIsLoading(false);
    }, []);

    const saveSession = (u, t) => {
        setUser(u);
        setToken(t);
        try {
            localStorage.setItem("chatapp_session", JSON.stringify({ user: u, token: t }));
        } catch (e) {}
    };

    const clearSession = () => {
        setUser(null);
        setToken(null);
        try {
            localStorage.removeItem("chatapp_session");
        } catch (e) {}
    };

    const request = async (path, options = {}) => {
        const headers = { "Content-Type": "application/json", ...(options.headers || {}) };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) return { error: data.error || data.message || 'Request failed', status: res.status };
        return { data };
    };

    const login = async (email, password) => {
        try {
            const res = await fetch(`${API_BASE}/api/auth/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const json = await res.json();
            if (!res.ok) return { error: json.error || 'Login failed' };
            const { user: u, token: t } = json;
            saveSession(u, t);
            return {};
        } catch (e) {
            return { error: 'Network error' };
        }
    };

    const signup = async (email, password, name) => {
        try {
            const res = await fetch(`${API_BASE}/api/auth/signup`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password, name })
            });
            const json = await res.json();
            if (!res.ok) return { error: json.error || 'Signup failed' };
            // Signup returns token and user but requires email verification to login
            const { user: u, token: t } = json;
            saveSession(u, t);
            return {};
        } catch (e) {
            return { error: 'Network error' };
        }
    };

    const logout = () => {
        clearSession();
    };

    return (
        <AuthContext.Provider value={{ user, token, login, signup, logout, isLoading, request }}>
            {children}
        </AuthContext.Provider>
    );
};
