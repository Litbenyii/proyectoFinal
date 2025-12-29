import { useState } from "react";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  
  const [showTerms, setShowTerms] = useState(false);
  const [accepted, setAccepted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!accepted) {
      setError("Por favor, acepta los términos y condiciones para continuar.");
      return;
    }
    setError("");

    try {
      const resp = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (!resp.ok) {
        const msg = await resp.json().catch(() => ({}));
        throw new Error(msg.message || "Error en la solicitud");
      }

      const data = await resp.json();
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      console.error(err);
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[#003366] via-[#001a33] to-black p-4">
      
      {}
      <div className="bg-white/95 backdrop-blur-sm shadow-[0_20px_50px_rgba(0,0,0,0.3)] rounded-3xl px-8 py-10 w-full max-w-md border border-white/20">
        
        {}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#003366] text-white rounded-2xl mb-4 shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 14l9-5-9-5-9 5 9 5zm0 0l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-[#003366] tracking-tight uppercase">
            Sistema de Prácticas
          </h1>
          <p className="text-slate-500 text-xs mt-1 font-semibold uppercase tracking-widest">Portal de Acceso</p>
        </div>

        {error && (
          <div className="mb-6 rounded-xl bg-red-50 border-l-4 border-red-500 px-4 py-3 text-sm text-red-700 animate-pulse">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-black text-[#003366] uppercase mb-1.5 ml-1">Correo Institucional</label>
            <input
              type="email"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm focus:ring-2 focus:ring-[#003366] focus:bg-white outline-none transition-all"
              placeholder="usuario@universidad.cl"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div>
            <label className="block text-[10px] font-black text-[#003366] uppercase mb-1.5 ml-1">Contraseña</label>
            <input
              type="password"
              className="w-full rounded-xl border border-slate-200 bg-slate-50/50 px-4 py-3 text-sm focus:ring-2 focus:ring-[#003366] focus:bg-white outline-none transition-all"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {}
          <div className="flex items-center space-x-2 px-1">
            <input 
              type="checkbox" 
              id="accept-check"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#003366] focus:ring-[#003366] cursor-pointer"
            />
            <label htmlFor="accept-check" className="text-[11px] text-slate-600 font-medium">
              He leído y acepto los <button type="button" onClick={() => setShowTerms(true)} className="text-[#003366] font-bold underline hover:text-[#001a33]">Términos y Condiciones</button>
            </label>
          </div>

          <button
            type="submit"
            className={`w-full rounded-xl py-4 text-xs font-black transition-all shadow-lg active:scale-[0.98] uppercase tracking-[2px] ${
              accepted ? 'bg-[#003366] text-white hover:bg-[#002244] shadow-[#003366]/20' : 'bg-slate-200 text-slate-400 cursor-not-allowed shadow-none'
            }`}
          >
            Entrar al Sistema
          </button>
        </form>

        <div className="mt-8 space-y-4">
          <div className="relative flex py-2 items-center">
            <div className="flex-grow border-t border-slate-100"></div>
            <span className="flex-shrink mx-4 text-[10px] font-bold text-slate-300 uppercase tracking-widest">Nuevo aquí?</span>
            <div className="flex-grow border-t border-slate-100"></div>
          </div>

          <button
            type="button"
            className="w-full rounded-xl border-2 border-[#003366] bg-transparent text-[#003366] py-3 text-xs font-black hover:bg-[#003366] hover:text-white transition-all uppercase tracking-widest"
          >
            Registrar Usuario
          </button>
        </div>
      </div>

      {}
      {showTerms && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-md">
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-8 bg-[#003366] text-white text-center">
              <h2 className="text-xl font-black uppercase tracking-wider">Aviso Legal</h2>
              <p className="text-[#88aacc] text-xs mt-1">Términos y Condiciones de Uso</p>
            </div>
            
            <div className="p-8 max-h-[300px] overflow-y-auto text-sm text-slate-600 leading-relaxed">
              <p className="mb-4 font-bold text-[#003366]">1. Uso de la Plataforma</p>
              <p className="mb-4">Este sistema es para uso exclusivo de alumnos y coordinadores. Queda prohibida la reproducción total o parcial de la información aquí contenida.</p>
              
              <p className="mb-4 font-bold text-[#003366]">2. Protección de Datos</p>
              <p className="mb-4">Tus datos están protegidos bajo la ley de privacidad vigente y solo se usarán para la gestión de tus prácticas.</p>
              
              <p className="font-bold text-[#003366]">3. Responsabilidad</p>
              <p>El usuario se compromete a mantener la confidencialidad de sus credenciales de acceso.</p>
            </div>

            <div className="p-6 bg-slate-50 flex gap-3">
              <button
                onClick={() => { setAccepted(false); setShowTerms(false); }}
                className="flex-1 px-4 py-3 rounded-xl border-2 border-slate-200 text-slate-500 font-black text-[10px] uppercase hover:bg-white transition-all"
              >
                Rechazar
              </button>
              <button
                onClick={() => { setAccepted(true); setShowTerms(false); }}
                className="flex-1 px-4 py-3 rounded-xl bg-[#003366] text-white font-black text-[10px] uppercase hover:bg-[#002244] shadow-lg shadow-[#003366]/30 transition-all"
              >
                Aceptar Términos
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}