import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LayoutDashboard, ArrowRight, Loader2, CheckCircle, UserCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, loginAsGuest, register, error, isLoading, clearError, isAuthenticated } = useAuth();
  const [isRegistering, setIsRegistering] = useState(false);
  const navigate = useNavigate();
  
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    name: '',
    company: ''
  });

  // Redirigir al dashboard si el usuario ya está autenticado
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (isRegistering) {
        await register(formData.email, formData.password, formData.name, formData.company);
      } else {
        await login(formData.email, formData.password);
      }
      // La redirección la maneja el useEffect de arriba
    } catch (err) {
      // El error se maneja en el contexto
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white dark:bg-slate-900">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center">
            <div className="bg-blue-600 w-14 h-14 rounded-2xl flex items-center justify-center mx-auto mb-6 text-white shadow-lg shadow-blue-500/30">
              <LayoutDashboard size={28} />
            </div>
            <h1 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
              {isRegistering ? 'Crear Cuenta' : 'Bienvenido de nuevo'}
            </h1>
            <p className="text-slate-500 mt-2 text-lg">
              {isRegistering ? 'Gestiona tu inventario de forma inteligente' : 'Accede a tu panel de control SAP'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5 mt-8">
            {isRegistering && (
              <>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Nombre Completo</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="Juan Pérez"
                    value={formData.name}
                    onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Empresa</label>
                  <input 
                    type="text" 
                    required
                    className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                    placeholder="Mi Empresa S.A."
                    value={formData.company}
                    onChange={e => setFormData({...formData, company: e.target.value})}
                  />
                </div>
              </>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Correo Electrónico</label>
              <input 
                type="email" 
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="demo@sap.com"
                value={formData.email}
                onChange={e => setFormData({...formData, email: e.target.value})}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1">Contraseña</label>
              <input 
                type="password" 
                required
                className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
                placeholder="••••••••"
                value={formData.password}
                onChange={e => setFormData({...formData, password: e.target.value})}
              />
            </div>

            {error && (
              <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg border border-red-100 animate-pulse">
                {error}
              </div>
            )}

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="animate-spin" size={20} />
              ) : (
                <>
                  {isRegistering ? 'Registrarse' : 'Iniciar Sesión'}
                  <ArrowRight size={20} />
                </>
              )}
            </button>
          </form>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-slate-200 dark:border-slate-700"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white dark:bg-slate-900 text-slate-500">O accede rápidamente</span>
            </div>
          </div>

          <button 
            onClick={loginAsGuest}
            type="button"
            className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold py-3 rounded-xl transition-all flex items-center justify-center gap-2"
          >
            <UserCircle size={20} />
            Entrar como Invitado
          </button>

          <div className="text-center mt-6">
            <button 
              onClick={() => { clearError(); setIsRegistering(!isRegistering); }}
              className="text-slate-500 hover:text-blue-600 text-sm font-medium transition-colors"
            >
              {isRegistering 
                ? '¿Ya tienes cuenta? Inicia sesión aquí' 
                : '¿No tienes cuenta? Regístrate gratis'}
            </button>
          </div>
          
          {!isRegistering && (
            <div className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-800 text-center">
              <p className="text-xs text-slate-400 mb-2">Credenciales Demo</p>
              <div className="flex justify-center gap-2">
                <code className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs text-slate-600 dark:text-slate-400 font-mono cursor-pointer hover:bg-blue-50 hover:text-blue-600 transition-colors" onClick={() => { setFormData({ ...formData, email: 'demo@sap.com', password: 'demo' }) }}>
                  demo@sap.com
                </code>
                <span className="text-slate-300">/</span>
                <code className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded text-xs text-slate-600 dark:text-slate-400 font-mono">
                  demo
                </code>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Right Side - Visuals */}
      <div className="hidden lg:flex w-1/2 bg-slate-900 relative overflow-hidden items-center justify-center">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600 to-purple-900 opacity-90"></div>
        <img 
          src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80" 
          alt="Warehouse" 
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-20"
        />
        
        <div className="relative z-10 max-w-lg text-white p-12">
          <div className="mb-8 inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/20">
            <CheckCircle size={16} className="text-emerald-400" />
            <span className="text-sm font-medium">Compatible con SAP Business One</span>
          </div>
          <h2 className="text-4xl font-bold mb-6 leading-tight">
            Transforma tus datos en decisiones estratégicas.
          </h2>
          <p className="text-blue-100 text-lg leading-relaxed mb-8">
            Sube tus exportaciones de Excel o CSV y obtén análisis instantáneos de inventario, predicción de stock y alertas inteligentes potenciadas por Gemini AI.
          </p>

          <div className="grid grid-cols-2 gap-6">
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-2xl font-bold mb-1">100%</div>
              <div className="text-sm text-blue-200">Gratuito</div>
            </div>
            <div className="p-4 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm">
              <div className="text-2xl font-bold mb-1">AI</div>
              <div className="text-sm text-blue-200">Powered by Google</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};