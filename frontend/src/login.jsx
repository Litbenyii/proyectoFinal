import React, { useState } from "react";
import { login, registerStudent } from "./api";

export default function Login({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [showTerms, setShowTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Estados para Login
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Estados para Registro de Alumno
  const [regForm, setRegForm] = useState({
    name: "", email: "", rut: "", career: "", password: ""
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await login(email, password);
      onLoginSuccess(data.token, data.user);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    try {
      await registerStudent(regForm);
      alert("Registro exitoso. Ahora puedes iniciar sesión.");
      setIsRegistering(false);
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 flex items-center justify-center p-6 font-sans">
      <div className="w-full max-w-md bg-white/10 backdrop-blur-xl rounded-[2.5rem] border border-white/20 shadow-2xl overflow-hidden">
        
        {/* Header con Estilo */}
        <div className="p-10 pb-6 text-center">
          <div className="w-20 h-20 bg-indigo-500 rounded-3xl mx-auto mb-6 flex items-center justify-center shadow-lg shadow-indigo-500/50 rotate-3 group hover:rotate-6 transition-transform">
            <span className="text-4xl">🎓</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tighter">
            {isRegistering ? "Crear Cuenta" : "Bienvenido"}
          </h1>
          <p className="text-indigo-300/60 text-sm mt-2 font-medium">
            Sistema de Gestión de Prácticas
          </p>
        </div>

        {/* Contenido Dinámico */}
        <div className="px-10 pb-10">
          {error && (
            <div className="bg-rose-500/20 border border-rose-500/50 text-rose-200 text-xs p-3 rounded-xl mb-6 animate-pulse">
              ⚠️ {error}
            </div>
          )}

          {!isRegistering ? (
            /* FORMULARIO LOGIN */
            <form onSubmit={handleLogin} className="space-y-5">
              <Input label="Correo Electrónico" type="email" value={email} onChange={setEmail} placeholder="ejemplo@uach.cl" />
              <Input label="Contraseña" type="password" value={password} onChange={setPassword} placeholder="••••••••" />
              
              <button disabled={loading} className="w-full bg-indigo-500 hover:bg-indigo-400 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-500/30 transition-all active:scale-95 disabled:opacity-50">
                {loading ? "Iniciando..." : "Entrar al Sistema"}
              </button>
            </form>
          ) : (
            /* FORMULARIO REGISTRO */
            <form onSubmit={handleRegister} className="space-y-4">
              <Input label="Nombre Completo" value={regForm.name} onChange={(v) => setRegForm({...regForm, name: v})} />
              <Input label="RUT" value={regForm.rut} onChange={(v) => setRegForm({...regForm, rut: v})} />
              <Input label="Email" type="email" value={regForm.email} onChange={(v) => setRegForm({...regForm, email: v})} />
              <Input label="Contraseña" type="password" value={regForm.password} onChange={(v) => setRegForm({...regForm, password: v})} />
              
              <button className="w-full bg-emerald-500 hover:bg-emerald-400 text-white font-black py-4 rounded-2xl shadow-xl shadow-emerald-500/30 transition-all">
                Registrarme como Alumno
              </button>
            </form>
          )}

          {/* Botones Extra */}
          <div className="mt-8 pt-6 border-t border-white/10 flex flex-col items-center gap-4">
            <button onClick={() => setIsRegistering(!isRegistering)} className="text-indigo-300 text-xs font-bold hover:text-white transition-colors">
              {isRegistering ? "¿Ya tienes cuenta? Inicia sesión" : "¿No tienes cuenta? Regístrate aquí"}
            </button>
            
            <button onClick={() => setShowTerms(true)} className="text-white/30 text-[10px] uppercase tracking-widest font-black hover:text-white/60 transition-colors">
              Términos y Condiciones
            </button>
          </div>
        </div>
      </div>

      {/* MODAL DE TÉRMINOS */}
      {showTerms && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-6">
          <div className="bg-white max-w-lg w-full rounded-[2rem] p-10 relative shadow-2xl">
            <button onClick={() => setShowTerms(false)} className="absolute top-6 right-6 text-slate-400 hover:text-slate-800 font-bold">✕</button>
            <h2 className="text-2xl font-black text-slate-800 mb-4">Términos del Servicio</h2>
            <div className="text-slate-600 text-sm space-y-4 h-64 overflow-y-auto pr-4 custom-scrollbar">
              <p>1. El uso de esta plataforma es exclusivo para la gestión de prácticas profesionales de la institución.</p>
              <p>2. Los datos proporcionados deben ser reales y verificables por la coordinación.</p>
              <p>3. El sistema registra las actividades y documentos subidos por el estudiante para su evaluación final.</p>
              <p>4. La privacidad de sus datos está garantizada bajo las normativas institucionales vigentes.</p>
            </div>
            <button onClick={() => setShowTerms(false)} className="w-full mt-8 bg-slate-900 text-white py-4 rounded-2xl font-black">Entendido</button>
          </div>
        </div>
      )}
    </div>
  );
}

// Componente Interno para Inputs Lindos
function Input({ label, type = "text", value, onChange, placeholder }) {
  return (
    <div className="space-y-2">
      <label className="block text-[10px] font-black uppercase text-indigo-300/50 tracking-widest ml-1">
        {label}
      </label>
      <input 
        type={type} 
        value={value} 
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        required
        className="w-full bg-white/5 border border-white/10 rounded-2xl p-4 text-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/50 focus:bg-white/10 transition-all placeholder:text-white/10"
      />
    </div>
  );
}
