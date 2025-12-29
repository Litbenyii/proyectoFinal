import React, { useEffect, useState } from "react";
import {
  getOffers,
  createApplication,
  getMyRequests,
  createPracticeRequest
} from "./api";

export default function StudentHome({ name, onLogout, token }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Estados de datos
  const [offers, setOffers] = useState([]);
  const [myRequests, setMyRequests] = useState([]); // Solicitudes y postulaciones combinadas

  // Formulario Solicitud Externa
  const [requestForm, setRequestForm] = useState({
    companyName: "", supervisorName: "", supervisorEmail: "", details: ""
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [off, req] = await Promise.all([
        getOffers(token),
        getMyRequests(token)
      ]);
      setOffers(off || []);
      setMyRequests(req || []);
    } catch (err) {
      setError("Error al cargar tus datos.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [token]);

  // Limpiar mensajes
  useEffect(() => {
    if (msg || error) {
      const timer = setTimeout(() => { setMsg(""); setError(""); }, 4000);
      return () => clearTimeout(timer);
    }
  }, [msg, error]);

  const handleApply = async (offerId) => {
    if (!window.confirm("¿Confirmas tu postulación a esta oferta?")) return;
    try {
      await createApplication(token, offerId);
      setMsg("¡Postulación enviada con éxito!");
      loadData();
    } catch (err) { setError(err.message); }
  };

  const handleExternalRequest = async (e) => {
    e.preventDefault();
    try {
      await createPracticeRequest(token, requestForm);
      setMsg("Solicitud externa enviada a coordinación.");
      setRequestForm({ companyName: "", supervisorName: "", supervisorEmail: "", details: "" });
      setActiveTab("my-requests");
      loadData();
    } catch (err) { setError(err.message); }
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-indigo-950 text-white flex flex-col shadow-2xl">
        <div className="p-8 border-b border-indigo-900">
          <h2 className="text-xl font-black tracking-tighter text-indigo-400">STUDENT HUB</h2>
          <p className="text-[10px] text-indigo-300 uppercase tracking-widest mt-1">Portal de Prácticas</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 mt-4">
          <TabButton active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} icon="🏠" label="Inicio" />
          <TabButton active={activeTab === 'offers'} onClick={() => setActiveTab('offers')} icon="💼" label="Ofertas Disponibles" />
          <TabButton active={activeTab === 'my-requests'} onClick={() => setActiveTab('my-requests')} icon="📋" label="Mis Gestiones" />
          <TabButton active={activeTab === 'new-external'} onClick={() => setActiveTab('new-external')} icon="➕" label="Postular Externa" />
        </nav>

        <div className="p-6 border-t border-indigo-900 bg-indigo-900/30">
          <div className="flex items-center space-x-3 mb-6">
            <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center font-bold text-white shadow-lg">
              {name?.charAt(0)}
            </div>
            <div className="flex-1 overflow-hidden">
              <p className="text-sm font-bold truncate">{name}</p>
              <p className="text-[10px] text-indigo-400">Estudiante Activo</p>
            </div>
          </div>
          <button onClick={onLogout} className="w-full py-2.5 bg-rose-500/10 text-rose-400 hover:bg-rose-500 hover:text-white rounded-xl transition-all duration-300 text-xs font-bold border border-rose-500/20">
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto">
        <header className="sticky top-0 bg-white/70 backdrop-blur-xl border-b p-6 flex justify-between items-center z-20">
          <h1 className="text-2xl font-black text-slate-800 tracking-tight">
            {activeTab === 'overview' && "Panel de Control"}
            {activeTab === 'offers' && "Ofertas de Práctica"}
            {activeTab === 'my-requests' && "Seguimiento de Postulaciones"}
            {activeTab === 'new-external' && "Validar Práctica Propia"}
          </h1>
          {loading && <div className="animate-spin h-5 w-5 border-2 border-indigo-500 border-t-transparent rounded-full"></div>}
        </header>

        <div className="p-8 max-w-6xl mx-auto">
          {/* Notificaciones */}
          {msg && <div className="bg-emerald-500 text-white p-4 rounded-2xl mb-6 shadow-xl shadow-emerald-500/20 animate-in fade-in slide-in-from-top-4 duration-300">✨ {msg}</div>}
          {error && <div className="bg-rose-500 text-white p-4 rounded-2xl mb-6 shadow-xl shadow-rose-500/20">⚠️ {error}</div>}

          {/* VISTA: RESUMEN */}
          {activeTab === "overview" && (
            <div className="space-y-8">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Ofertas Nuevas" val={offers.length} color="indigo" />
                <StatCard title="Postulaciones" val={myRequests.length} color="sky" />
                <StatCard title="Estado Actual" val="Buscando" color="emerald" />
              </div>

              <div className="bg-gradient-to-br from-indigo-600 to-violet-700 p-8 rounded-[2rem] text-white shadow-2xl shadow-indigo-500/30">
                <h3 className="text-2xl font-bold mb-2">¡Hola, {name.split(' ')[0]}! 👋</h3>
                <p className="text-indigo-100 mb-6 max-w-md">Revisa las últimas ofertas disponibles o registra una práctica que hayas gestionado por tu cuenta.</p>
                <button onClick={() => setActiveTab('offers')} className="bg-white text-indigo-600 px-6 py-3 rounded-xl font-black text-sm hover:scale-105 transition-transform">Ver Ofertas</button>
              </div>
            </div>
          )}

          {/* VISTA: OFERTAS */}
          {activeTab === "offers" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {offers.length === 0 && <p className="text-slate-400 italic">No hay ofertas publicadas en este momento.</p>}
              {offers.map(o => (
                <div key={o.id} className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm hover:shadow-xl transition-all duration-300 group">
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center text-xl grayscale group-hover:grayscale-0 transition-all">🏢</div>
                    <span className="bg-indigo-50 text-indigo-600 text-[10px] font-black px-3 py-1 rounded-full uppercase">{o.modality}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-800">{o.title}</h3>
                  <p className="text-indigo-600 font-medium text-sm mb-4">{o.company}</p>
                  <p className="text-slate-500 text-xs line-clamp-3 mb-6 leading-relaxed">{o.details}</p>
                  <div className="flex items-center justify-between border-t pt-4">
                    <span className="text-slate-400 text-[10px] font-bold uppercase">📍 {o.location}</span>
                    <button onClick={() => handleApply(o.id)} className="bg-slate-900 text-white px-5 py-2 rounded-xl text-xs font-bold hover:bg-indigo-600 transition-colors">Postular</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* VISTA: MIS GESTIONES */}
          {activeTab === "my-requests" && (
            <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 overflow-hidden">
              <table className="w-full text-left">
                <thead className="bg-slate-50 text-slate-400 text-[10px] uppercase font-black tracking-widest border-b">
                  <tr>
                    <th className="p-6">Tipo / Empresa</th>
                    <th className="p-6">Fecha</th>
                    <th className="p-6">Estado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {myRequests.length === 0 && (
                    <tr><td colSpan="3" className="p-10 text-center text-slate-400 italic">Aún no has realizado ninguna postulación.</td></tr>
                  )}
                  {myRequests.map(r => (
                    <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                      <td className="p-6">
                        <p className="font-bold text-slate-800">{r.Offer?.company || r.companyName || "N/A"}</p>
                        <p className="text-[10px] text-slate-400">{r.Offer ? "Postulación Interna" : "Solicitud Externa"}</p>
                      </td>
                      <td className="p-6 text-sm text-slate-500">{new Date(r.createdAt).toLocaleDateString()}</td>
                      <td className="p-6">
                        <span className={`px-3 py-1 rounded-full text-[10px] font-black uppercase ${
                          r.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-600' : 
                          r.status === 'REJECTED' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'
                        }`}>
                          {r.status === 'PEND_EVAL' ? 'Pendiente' : r.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VISTA: NUEVA SOLICITUD EXTERNA */}
          {activeTab === "new-external" && (
            <div className="max-w-xl mx-auto bg-white p-10 rounded-[2.5rem] shadow-2xl shadow-indigo-500/5 border border-slate-50">
              <div className="mb-8">
                <h3 className="text-2xl font-black text-slate-800 mb-2">Validar Práctica Externa</h3>
                <p className="text-sm text-slate-500">Usa este formulario si ya encontraste una práctica por tu cuenta.</p>
              </div>
              <form onSubmit={handleExternalRequest} className="space-y-5">
                <InputField label="Nombre de la Empresa" value={requestForm.companyName} onChange={v => setRequestForm({...requestForm, companyName: v})} />
                <div className="grid grid-cols-2 gap-4">
                  <InputField label="Nombre Supervisor" value={requestForm.supervisorName} onChange={v => setRequestForm({...requestForm, supervisorName: v})} />
                  <InputField label="Email Supervisor" type="email" value={requestForm.supervisorEmail} onChange={v => setRequestForm({...requestForm, supervisorEmail: v})} />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">Detalles y Tareas</label>
                  <textarea className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all h-32" 
                    value={requestForm.details} onChange={e => setRequestForm({...requestForm, details: e.target.value})} required />
                </div>
                <button type="submit" className="w-full bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-indigo-500/20 hover:bg-indigo-700 hover:-translate-y-1 transition-all">Enviar para Aprobación</button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// COMPONENTES AUXILIARES
function TabButton({ active, onClick, icon, label }) {
  return (
    <button onClick={onClick} className={`w-full flex items-center space-x-3 p-3.5 rounded-2xl transition-all duration-300 ${active ? 'bg-indigo-600 shadow-lg shadow-indigo-900/50 text-white translate-x-1' : 'text-indigo-300 hover:bg-white/5 hover:text-white'}`}>
      <span className="text-lg">{icon}</span>
      <span className="text-sm font-bold">{label}</span>
    </button>
  );
}

function StatCard({ title, val, color }) {
  const colors = {
    indigo: "bg-indigo-50 text-indigo-600",
    sky: "bg-sky-50 text-sky-600",
    emerald: "bg-emerald-50 text-emerald-600"
  };
  return (
    <div className={`${colors[color]} p-8 rounded-[2rem] border border-white shadow-sm`}>
      <p className="text-[10px] font-black uppercase tracking-widest mb-2 opacity-70">{title}</p>
      <p className="text-4xl font-black">{val}</p>
    </div>
  );
}

function InputField({ label, type = "text", value, onChange }) {
  return (
    <div>
      <label className="block text-[10px] font-black uppercase text-slate-400 mb-2 ml-1">{label}</label>
      <input type={type} required value={value} onChange={e => onChange(e.target.value)}
        className="w-full bg-slate-50 border-none rounded-2xl p-4 text-sm focus:ring-2 focus:ring-indigo-500 transition-all" />
    </div>
  );
}