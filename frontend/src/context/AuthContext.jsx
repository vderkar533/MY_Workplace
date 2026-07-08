import { createContext, useContext, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { authApi } from '../api/services';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    const raw = localStorage.getItem('hr_user');
    return raw ? JSON.parse(raw) : null;
  });
  const [loading, setLoading] = useState(false);

  const saveSession = (result) => {
    const profile = result.employee || result.user || result.profile;
    const normalizedProfile = {
      ...profile,
      roleName: profile?.roleName || profile?.RoleName || profile?.role || 'Employee'
    };
    localStorage.setItem('hr_token', result.token || result.jwt || result.accessToken);
    localStorage.setItem('hr_user', JSON.stringify(normalizedProfile));
    if (result.refreshToken) localStorage.setItem('hr_refresh_token', result.refreshToken);
    setUser(normalizedProfile);
  };

  const login = async (payload, mode = 'sso') => {
    setLoading(true);
    try {
      const response = mode === 'sso' ? await authApi.ssoLogin(payload) : await authApi.profileLogin(payload);
      saveSession(response.data);
      toast.success('Login successful');
      return response.data.employee || response.data.user || response.data.profile;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    const refreshToken = localStorage.getItem('hr_refresh_token');
    try {
      if (refreshToken) await authApi.logout(refreshToken);
    } catch {
      // Local logout should still complete if SSO logout is unavailable.
    }
    localStorage.removeItem('hr_token');
    localStorage.removeItem('hr_user');
    localStorage.removeItem('hr_refresh_token');
    setUser(null);
  };

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: Boolean(user),
    role: user?.roleName,
    login,
    logout
  }), [user, loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => useContext(AuthContext);
