import { useEffect, useState } from 'react';

const TOKEN_KEY = 'ecnc-admin-token';
const USERNAME_KEY = 'ecnc-admin-username';
const ROLE_KEY = 'ecnc-admin-role';

export function useAuth() {
  const [token, setToken] = useState(localStorage.getItem(TOKEN_KEY));
  const [username, setUsername] = useState(localStorage.getItem(USERNAME_KEY));
  const [role, setRole] = useState(localStorage.getItem(ROLE_KEY));

  useEffect(() => {
    const handleStorage = () => {
      setToken(localStorage.getItem(TOKEN_KEY));
      setUsername(localStorage.getItem(USERNAME_KEY));
      setRole(localStorage.getItem(ROLE_KEY));
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const login = ({ token: nextToken, username: nextUsername, role: nextRole }) => {
    localStorage.setItem(TOKEN_KEY, nextToken);
    localStorage.setItem(USERNAME_KEY, nextUsername);
    localStorage.setItem(ROLE_KEY, nextRole);
    setToken(nextToken);
    setUsername(nextUsername);
    setRole(nextRole);
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USERNAME_KEY);
    localStorage.removeItem(ROLE_KEY);
    setToken(null);
    setUsername(null);
    setRole(null);
  };

  return {
    token,
    username,
    role,
    isAuthenticated: Boolean(token),
    login,
    logout,
  };
}
