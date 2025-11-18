export const AUTH_KEY = "campusevent_auth";
export const TOKEN_KEY = "authToken";

export type UserRole = "student" | "admin" | "superadmin";

export interface AuthUser {
  id?: string;
  email: string;
  role: UserRole;
  token?: string;
}

/**
 * Check if user is authenticated (has valid token)
 */
export const isAuthenticated = (): boolean => {
  try {
    const token = localStorage.getItem(TOKEN_KEY);
    return !!token;
  } catch {
    return false;
  }
};

/**
 * Get current authenticated user
 */
export const getAuthUser = (): AuthUser | null => {
  try {
    const raw = localStorage.getItem(AUTH_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as AuthUser;
  } catch {
    return null;
  }
};

/**
 * Get current user role
 */
export const getRole = (): UserRole | null => {
  const user = getAuthUser();
  return user?.role ?? null;
};

/**
 * Get JWT token
 */
export const getToken = (): string | null => {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
};

/**
 * Login user with backend
 */
export const login = async (email: string, password: string): Promise<{ success: boolean; error?: string }> => {
  try {
    const API_BASE = import.meta.env.VITE_API_BASE_URL as string;
    if (!API_BASE) {
      return { success: false, error: "API_BASE not configured" };
    }

    const res = await fetch(`${API_BASE}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    if (!res.ok) {
      const error = await res.text();
      return { success: false, error };
    }

    const data = await res.json();
    // Backend returns { token, user: { id, email, full_name, role } }
    const token = data.token;
    const backendUser = data.user ?? data; // fallback if backend returns flat shape
    const user: AuthUser = {
      id: backendUser.id,
      email: backendUser.email,
      role: backendUser.role,
      token,
    };

    // Store token and user info
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
};

/**
 * Register new user with backend
 */
export const register = async (
  email: string,
  password: string,
  role: UserRole = "student"
): Promise<{ success: boolean; error?: string }> => {
  try {
    const API_BASE = import.meta.env.VITE_API_BASE_URL as string;
    if (!API_BASE) {
      return { success: false, error: "API_BASE not configured" };
    }

    const res = await fetch(`${API_BASE}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password, role }),
    });

    if (!res.ok) {
      const error = await res.text();
      return { success: false, error };
    }

    const data = await res.json();
    // Backend returns { token, user: { id, email, full_name, role } }
    const token = data.token;
    const backendUser = data.user ?? data;
    const user: AuthUser = {
      id: backendUser.id,
      email: backendUser.email,
      role: backendUser.role,
      token,
    };

    // Store token and user info
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));

    return { success: true };
  } catch (error) {
    return { success: false, error: String(error) };
  }
};

/**
 * Store user session (called after login/register)
 */
export const storeUser = (user: AuthUser, token: string): boolean => {
  try {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(AUTH_KEY, JSON.stringify(user));
    return true;
  } catch {
    return false;
  }
};

/**
 * Logout user
 */
export const logout = (): boolean => {
  try {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(AUTH_KEY);
    return true;
  } catch {
    return false;
  }
};
