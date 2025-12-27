import { createContext, useState, useEffect } from 'react';
import api from '../api/axios';
import { useNavigate } from 'react-router-dom';
import { jwtDecode } from 'jwt-decode';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      const decoded = jwtDecode(token);
      setCurrentUser({ token, email: decoded.sub, role: decoded.role });
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
  try {
    const formData = new URLSearchParams();
    formData.append('username', email);
    formData.append('password', password);

    const res = await api.post('/auth/login', formData, {
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
    });

    const token = res.data.access_token;
    localStorage.setItem('token', token);

    const decoded = jwtDecode(token);

    const userData = {
      email: decoded.sub,
      role: decoded.role,
      token: token,
    };

    setCurrentUser(userData);

    // ✅ ROLE-BASED REDIRECT
    if (decoded.role === 'admin') {
      navigate('/admin');        // Analytics page
    } else {
      navigate('/dashboard');    // User dashboard
    }
  } catch (err) {
    console.error('Login failed:', err.response?.data || err.message);
  }
};


  const register = async (name, email, password, role) => {  // Added role param
    await api.post('/users/register', { name, email, password, role });
    navigate('/login');
  };

  const logout = () => {
    localStorage.removeItem('token');
    setCurrentUser(null);
    navigate('/login');
  };

  return (
    <AuthContext.Provider value={{ currentUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
};