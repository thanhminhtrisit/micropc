import React, { createContext, useCallback, useEffect, useRef, useState } from "react";
import keycloak from "../config/keycloak";

interface AuthUser {
  id: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  fullName: string;
  roles: string[];
}

interface AuthContextValue {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: AuthUser | null;
  token: string | null;
  login: () => void;
  logout: () => void;
  register: () => void;
  getToken: () => Promise<string | null>;
  hasRole: (role: string) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

function extractUser(): AuthUser | null {
  if (!keycloak.tokenParsed) return null;
  const tp = keycloak.tokenParsed as Record<string, unknown>;
  const realmAccess = tp["realm_access"] as { roles?: string[] } | undefined;
  return {
    id: (tp["sub"] as string) ?? "",
    username: (tp["preferred_username"] as string) ?? "",
    email: (tp["email"] as string) ?? "",
    firstName: (tp["given_name"] as string) ?? "",
    lastName: (tp["family_name"] as string) ?? "",
    fullName: (tp["name"] as string) ?? "",
    roles: realmAccess?.roles ?? [],
  };
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const initialized = useRef(false); // Chặn React StrictMode init 2 lần

  useEffect(() => {
    if (token) {
      localStorage.setItem("access_token", token);
    } else {
      localStorage.removeItem("access_token");
    }
  }, [token]);

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;

    const storedToken = localStorage.getItem("access_token");
    if (storedToken) {
      setToken(storedToken);
      setIsAuthenticated(true);
      setUser(extractUser());
    }

    keycloak
      .init({
        onLoad: "check-sso",
        checkLoginIframe: false,
        pkceMethod: "S256",
      })
      .then((authenticated) => {
        setIsAuthenticated(authenticated);
        if (authenticated) {
          setUser(extractUser());
          setToken(keycloak.token ?? null);
        }
      })
      .catch(console.error)
      .finally(() => {
        setIsLoading(false);

        // Dọn dẹp URL hash nếu Keycloak bỏ lại state báo lỗi (invalid_state/pkce)
        if (window.location.hash.includes('state=')) {
          window.history.replaceState({}, document.title, window.location.pathname + window.location.search);
        }

        // Dọn dẹp các kc-callback-* rác do lỗi vòng lặp trước đây để lại
        try {
          Object.keys(localStorage).forEach((key) => {
            if (key.startsWith('kc-callback-')) {
              localStorage.removeItem(key);
            }
          });
        } catch (err) {
          console.error('Lỗi khi xóa kc-callback rác', err);
        }
      });

    // Auto refresh mỗi 55 giây
    const interval = setInterval(() => {
      keycloak.updateToken(60).then((refreshed) => {
        if (refreshed) {
          setToken(keycloak.token ?? null);
          setUser(extractUser());
        }
      }).catch(() => {
        setIsAuthenticated(false);
        setUser(null);
        setToken(null);
      });
    }, 55_000);

    // Refresh khi token sắp hết hạn
    keycloak.onTokenExpired = () => {
      keycloak.updateToken(60).then((refreshed) => {
        if (refreshed) {
          setToken(keycloak.token ?? null);
          setUser(extractUser());
        }
      }).catch(() => {
        setIsAuthenticated(false);
        setUser(null);
        setToken(null);
      });
    };

    return () => clearInterval(interval);
  }, []);

  const login = useCallback(() => {
    localStorage.setItem('post_login_redirect', window.location.pathname + window.location.search);
    keycloak.login({ redirectUri: window.location.origin + '/login' });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("post_login_redirect");
    // Xóa thêm bất kỳ rác nào khác nếu có
    try {
      Object.keys(localStorage).forEach((key) => {
        if (key.startsWith('kc-callback-')) {
          localStorage.removeItem(key);
        }
      });
    } catch (e) { }

    keycloak.logout({ redirectUri: window.location.origin });
  }, []);

  const register = useCallback(() => {
    keycloak.register();
  }, []);

  const getToken = useCallback(async (): Promise<string | null> => {
    try {
      await keycloak.updateToken(60);
      setToken(keycloak.token ?? null);
      return keycloak.token ?? null;
    } catch {
      return null;
    }
  }, []);

  const hasRole = useCallback((role: string): boolean => {
    return user?.roles.includes(role) ?? false;
  }, [user]);

  return (
    <AuthContext.Provider value={{ isAuthenticated, isLoading, user, token, login, logout, register, getToken, hasRole }}>
      {children}
    </AuthContext.Provider>
  );
};
