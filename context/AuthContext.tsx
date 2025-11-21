
import React, { createContext, useContext, useState, useEffect } from 'react';
import { User } from '../types';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (email: string, pass: string) => Promise<void>;
  loginAsGuest: () => void;
  register: (email: string, pass: string, name: string, company: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
  isLoading: boolean;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Simulate checking session on load
  useEffect(() => {
    const session = localStorage.getItem('app_session');
    if (session) {
      try {
        setUser(JSON.parse(session));
      } catch (e) {
        console.error("Failed to parse session", e);
        localStorage.removeItem('app_session');
      }
    }
    setIsLoading(false);
  }, []);

  const clearError = () => setError(null);

  const loginAsGuest = () => {
    const guestUser: User = {
      id: 'guest',
      email: 'invitado@demo.com',
      name: 'Visitante',
      company: 'Modo Solo Lectura',
      role: 'viewer',
      avatar: 'https://ui-avatars.com/api/?name=Visitante&background=64748b&color=fff'
    };
    setUser(guestUser);
    localStorage.setItem('app_session', JSON.stringify(guestUser));
  };

  const login = async (email: string, pass: string) => {
    setError(null);
    setIsLoading(true);
    
    // 1. Instant check for Demo Account (No Promise/Timeout for reliability)
    if (email.toLowerCase().trim() === 'demo@sap.com' && pass === 'demo') {
         const demoUser: User = { 
           id: '1', 
           email: 'demo@sap.com', 
           name: 'Demo User', 
           company: 'SAP Demo Corp', 
           role: 'admin',
           avatar: 'https://ui-avatars.com/api/?name=Demo+User&background=0D8ABC&color=fff'
         };
         setUser(demoUser);
         localStorage.setItem('app_session', JSON.stringify(demoUser));
         setIsLoading(false);
         return Promise.resolve();
    }

    return new Promise<void>((resolve, reject) => {
      setTimeout(() => {
        // 2. Check Local Storage Users
        const users = JSON.parse(localStorage.getItem('app_users') || '[]');
        const foundUser = users.find((u: any) => u.email.toLowerCase() === email.toLowerCase() && u.password === pass);

        if (foundUser) {
          const { password, ...safeUser } = foundUser;
          setUser(safeUser);
          localStorage.setItem('app_session', JSON.stringify(safeUser));
          setIsLoading(false);
          resolve();
        } else {
          setError("Credenciales incorrectas. Usa 'demo@sap.com' y contraseña 'demo'");
          setIsLoading(false);
          reject(new Error("Invalid credentials"));
        }
      }, 600);
    });
  };

  const register = async (email: string, pass: string, name: string, company: string) => {
    setError(null);
    setIsLoading(true);

    return new Promise<void>((resolve) => {
      setTimeout(() => {
        const users = JSON.parse(localStorage.getItem('app_users') || '[]');
        
        if (users.find((u: any) => u.email === email)) {
          setError("El usuario ya existe");
          setIsLoading(false);
          return;
        }

        const newUser = {
          id: Math.random().toString(36).substr(2, 9),
          email,
          password: pass, // Warning: Storing plain text for DEMO only
          name,
          company,
          role: 'admin',
          avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=random`
        };

        users.push(newUser);
        localStorage.setItem('app_users', JSON.stringify(users));
        
        // Auto login
        const { password, ...safeUser } = newUser;
        setUser(safeUser as User);
        localStorage.setItem('app_session', JSON.stringify(safeUser));
        
        setIsLoading(false);
        resolve();
      }, 800);
    });
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('app_session');
  };

  return (
    <AuthContext.Provider value={{ user, isAuthenticated: !!user, login, loginAsGuest, register, logout, clearError, isLoading, error }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within AuthProvider");
  return context;
};
