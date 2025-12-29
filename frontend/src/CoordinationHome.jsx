import React, { useEffect, useState } from "react";
import {
  getCoordinatorPracticeRequests,
  approvePracticeRequest,
  rejectPracticeRequest,
  createOffer,
  getCoordOffers,
  deactivateOffer,
  getCoordinatorApplications,
  approveApplication,
  rejectApplication,
  getOpenPractices,
  getEvaluators,
  assignEvaluatorToPractice,
  finalizePractice,
} from "./api";

export default function CoordinationHome({ name, onLogout, token }) {
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");

  // Estados de datos
  const [requests, setRequests] = useState([]); // Solicitudes externas
  const [applications, setApplications] = useState([]); // Postulaciones a ofertas
  const [offers, setOffers] = useState([]);
  const [openPractices, setOpenPractices] = useState([]);
  const [evaluators, setEvaluators] = useState([]);

  // Formulario para nueva oferta
  const [offerForm, setOfferForm] = useState({
    title: "", company: "", location: "", hours: 320, modality: "Presencial", details: ""
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [o, r, a, p, e] = await Promise.all([
        getCoordOffers(token),
        getCoordinatorPracticeRequests(token),
        getCoordinatorApplications(token),
        getOpenPractices(token),
        getEvaluators(token)
      ]);
      setOffers(o || []);
      setRequests(r || []);
      setApplications(a || []);
      setOpenPractices(p || []);
      setEvaluators(e || []);
    } catch (err) {
      setError("Error al sincronizar datos con el servidor.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, [token]);

  // Limpiar mensajes después de 3 segundos
  useEffect(() => {
    if (msg || error) {
      const timer = setTimeout(() => { setMsg(""); setError(""); }, 3000);
      return () => clearTimeout(timer);
    }
  }, [msg, error]);

  const handleAction = async (fn, id, successMsg) => {
    if (!window.confirm("¿Estás seguro de realizar esta acción?")) return;
    try {
      await fn(token, id);
      setMsg(successMsg);
      await loadData();
    } catch (err) { setError(err.message); }
  };

  const handleCreateOffer = async (e) => {
    e.preventDefault();
    try {
      await createOffer(token, offerForm);
      setMsg("Oferta publicada con éxito.");
      setOfferForm({ title: "", company: "", location: "", hours: 320, modality: "Presencial", details: "" });
      setActiveTab("offers");
      loadData();
    } catch (err) { setError(err.message); }
  };

  const checkReady = (p) => {
    // Lógica para verificar si tiene todos los documentos y evaluaciones
    const hasDocs = p.Documents?.length >= 2; 
    const hasEvals = p.Evaluations?.length >= 2;
    return hasDocs && hasEvals && p.evaluatorId;
  };

  return (
    <div className="flex h-screen bg-gray-100 font-sans">
      {/* SIDEBAR */}
      <aside className="w-64 bg-slate-900 text-white flex flex-col shadow-xl">
        <div className="p-6 border-b border-slate-800">
          <h2 className="text-xl font-bold tracking-wider text-blue-400">ADMIN PANEL</h2>
          <p className="text-xs text-slate-400 mt-1">Gestión de Prácticas</p>
        </div>
        
        <nav className="flex-1 p-4 space-y-2 overflow-y-auto">
          <button onClick={() => setActiveTab("overview")} className={`w-full flex items-center p-3 rounded-xl transition ${activeTab === "overview" ? "bg-blue-600 shadow-lg" : "hover:bg-slate-800"}`}>
            <span className="mr-3">📊</span> Resumen
          </button>
          <button onClick={() => setActiveTab("offers")} className={`w-full flex items-center p-3 rounded-xl transition ${activeTab === "offers" ? "bg-blue-600 shadow-lg" : "hover:bg-slate-800"}`}>
            <span className="mr-3">💼</span> Ofertas Lab.
          </button>
          <button onClick={() => setActiveTab("requests")} className={`w-full flex items-center p-3 rounded-xl transition ${activeTab === "requests" ? "bg-blue-600 shadow-lg" : "hover:bg-slate-800"}`}>
            <span className="mr-3">📩</span> Solicitudes Est.
          </button>
          <button onClick={() => setActiveTab("closures")} className={`w-full flex items-center p-3 rounded-xl transition ${activeTab === "closures" ? "bg-blue-600 shadow-lg" : "hover:bg-slate-800"}`}>
            <span className="mr-3">🎓</span> Cierres y Eval.
          </button>
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="flex items-center p-2 mb-4 bg-slate-800 rounded-lg">
            <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center font-bold mr-2 text-xs">
              {name?.charAt(0)}
            </div>
            <div className="truncate text-sm">{name}</div>
          </div>
          <button onClick={onLogout} className="w-full py-2 bg-red-500/10 text-red-500 hover:bg-red-500 hover:text-white rounded-lg transition text-sm font-bold">
            Cerrar Sesión
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="flex-1 overflow-y-auto relative">
        {/* Header Superior */}
        <header className="sticky top-0 bg-white/80 backdrop-blur-md border-b p-6 flex justify-between items-center z-10">
          <h1 className="text-2xl font-black text-slate-800 uppercase tracking-tight">
            {activeTab === 'overview' && "Dashboard General"}
            {activeTab === 'offers' && "Gestión de Ofertas"}
            {activeTab === 'requests' && "Validación de Solicitudes"}
            {activeTab === 'closures' && "Evaluación y Cierre de Ciclo"}
          </h1>
          {loading && <span className="text-xs bg-blue-100 text-blue-600 px-3 py-1 rounded-full animate-pulse">Sincronizando...</span>}
        </header>

        <div className="p-8">
          {/* Alertas */}
          {msg && <div className="bg-emerald-500 text-white p-4 rounded-xl mb-6 shadow-lg animate-bounce">✅ {msg}</div>}
          {error && <div className="bg-red-500 text-white p-4 rounded-xl mb-6 shadow-lg">⚠️ {error}</div>}

          {/* VISTA: RESUMEN (Stats) */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <StatCard title="Ofertas Activas" val={offers.length} color="blue" />
              <StatCard title="Solicitudes Pendientes" val={requests.filter(r => r.status === 'PEND_EVAL').length} color="amber" />
              <StatCard title="Postulaciones" val={applications.length} color="indigo" />
              <StatCard title="Prácticas en Curso" val={openPractices.length} color="emerald" />
              
              <div className="md:col-span-4 bg-white p-8 rounded-3xl shadow-sm border border-slate-100">
                <h3 className="text-lg font-bold mb-4">Acciones Rápidas</h3>
                <div className="flex gap-4">
                  <button onClick={() => setActiveTab("new-offer")} className="bg-blue-600 text-white px-6 py-3 rounded-xl font-bold hover:bg-blue-700 transition">Crear Nueva Oferta</button>
                  <button onClick={loadData} className="border border-slate-200 px-6 py-3 rounded-xl font-bold hover:bg-slate-50 transition">Refrescar Todo</button>
                </div>
              </div>
            </div>
          )}

          {/* VISTA: OFERTAS */}
          {activeTab === "offers" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Listado de Ofertas</h3>
                <button onClick={() => setActiveTab("new-offer")} className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold">+ Crear</button>
              </div>
              <div className="bg-white rounded-2xl shadow-sm overflow-hidden border border-slate-100">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-bold">
                    <tr>
                      <th className="p-4">Empresa / Título</th>
                      <th className="p-4">Ubicación</th>
                      <th className="p-4">Modalidad</th>
                      <th className="p-4">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y text-sm">
                    {offers.map(o => (
                      <tr key={o.id} className="hover:bg-slate-50 transition">
                        <td className="p-4">
                          <div className="font-bold">{o.company}</div>
                          <div className="text-slate-500 text-xs">{o.title}</div>
                        </td>
                        <td className="p-4">{o.location}</td>
                        <td className="p-4"><span className="bg-slate-100 px-2 py-1 rounded text-xs">{o.modality}</span></td>
                        <td className="p-4">
                          <button onClick={() => handleAction(deactivateOffer, o.id, "Oferta cerrada")} className="text-red-500 hover:underline">Finalizar</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* VISTA: CREAR OFERTA */}
          {activeTab === "new-offer" && (
            <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-sm border">
              <h3 className="text-xl font-bold mb-6">Nueva Oferta de Práctica</h3>
              <form onSubmit={handleCreateOffer} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Empresa</label>
                    <input type="text" className="w-full border rounded-xl p-3 bg-slate-50" required value={offerForm.company} onChange={e => setOfferForm({...offerForm, company: e.target.value})} />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 mb-1">Título del Cargo</label>
                    <input type="text" className="w-full border rounded-xl p-3 bg-slate-50" required value={offerForm.title} onChange={e => setOfferForm({...offerForm, title: e.target.value})} />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 mb-1">Detalles de la Práctica</label>
                  <textarea className="w-full border rounded-xl p-3 bg-slate-50 h-32" value={offerForm.details} onChange={e => setOfferForm({...offerForm, details: e.target.value})} />
                </div>
                <div className="flex gap-4">
                  <button type="submit" className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-bold">Publicar Oferta</button>
                  <button type="button" onClick={() => setActiveTab("offers")} className="flex-1 bg-slate-100 text-slate-600 py-3 rounded-xl font-bold">Cancelar</button>
                </div>
              </form>
            </div>
          )}

          {/* VISTA: SOLICITUDES Y POSTULACIONES */}
          {activeTab === "requests" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Solicitudes Externas */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border">
                <h3 className="text-lg font-bold mb-4 text-blue-600">Prácticas Externas (Propias)</h3>
                <div className="space-y-3">
                  {requests.length === 0 && <p className="text-slate-400 text-sm">No hay solicitudes pendientes.</p>}
                  {requests.map(r => (
                    <div key={r.id} className="border p-4 rounded-2xl bg-slate-50 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-sm">ID Alumno: {r.studentId}</div>
                        <div className="text-xs text-slate-500">Estado: {r.status}</div>
                      </div>
                      {r.status === 'PEND_EVAL' && (
                        <div className="flex gap-2">
                          <button onClick={() => handleAction(approvePracticeRequest, r.id, "Solicitud aceptada")} className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-xs font-bold">Aprobar</button>
                          <button onClick={() => handleAction(rejectPracticeRequest, r.id, "Solicitud rechazada")} className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-bold">Rechazar</button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Postulaciones Internas */}
              <div className="bg-white p-6 rounded-3xl shadow-sm border">
                <h3 className="text-lg font-bold mb-4 text-indigo-600">Postulaciones a Ofertas</h3>
                <div className="space-y-3">
                  {applications.map(a => (
                    <div key={a.id} className="border p-4 rounded-2xl bg-slate-50 flex justify-between items-center">
                      <div>
                        <div className="font-bold text-sm">{a.Offer?.company}</div>
                        <div className="text-xs text-slate-500 italic">Postulante RUT: {a.Student?.rut || a.studentId}</div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => handleAction(approveApplication, a.id, "Postulación aprobada")} className="bg-emerald-500 text-white px-3 py-1 rounded-lg text-xs font-bold">✓</button>
                        <button onClick={() => handleAction(rejectApplication, a.id, "Postulación rechazada")} className="bg-red-500 text-white px-3 py-1 rounded-lg text-xs font-bold">✗</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* VISTA: CIERRES */}
          {activeTab === "closures" && (
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
              <h3 className="text-xl font-bold mb-6">Prácticas en Proceso de Evaluación</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-slate-50 text-slate-500 text-xs font-bold uppercase">
                    <tr>
                      <th className="p-4">Estudiante</th>
                      <th className="p-4">Evaluador Asignado</th>
                      <th className="p-4">Estado Requisitos</th>
                      <th className="p-4">Acción</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {openPractices.map(p => {
                      const isReady = checkReady(p);
                      return (
                        <tr key={p.id} className="hover:bg-slate-50">
                          <td className="p-4">
                            <div className="font-bold">{p.Student?.User?.name || `Estudiante ${p.studentId}`}</div>
                          </td>
                          <td className="p-4">
                            <select 
                              className="text-sm border rounded-lg p-2 bg-white"
                              value={p.evaluatorId || ""}
                              onChange={(e) => assignEvaluatorToPractice(token, p.id, e.target.value).then(loadData)}
                            >
                              <option value="">-- Seleccionar Evaluador --</option>
                              {evaluators.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                            </select>
                          </td>
                          <td className="p-4">
                            <div className="flex gap-1">
                              <span title="Documentos" className={`w-3 h-3 rounded-full ${p.Documents?.length >= 2 ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                              <span title="Evaluación Supervisor" className={`w-3 h-3 rounded-full ${p.Evaluations?.some(e => e.role === 'SUPERVISOR') ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                              <span title="Evaluación Académica" className={`w-3 h-3 rounded-full ${p.Evaluations?.some(e => e.role === 'EVALUATOR') ? 'bg-emerald-500' : 'bg-slate-300'}`}></span>
                            </div>
                          </td>
                          <td className="p-4">
                            <button 
                              disabled={!isReady}
                              onClick={() => handleAction(finalizePractice, p.id, "Práctica Finalizada y Cerrada")}
                              className={`px-4 py-2 rounded-xl text-xs font-bold transition ${isReady ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-400 cursor-not-allowed'}`}
                            >
                              Cerrar Práctica
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

// Componente auxiliar para las tarjetas de estadísticas
function StatCard({ title, val, color }) {
  const colors = {
    blue: "border-blue-500 text-blue-600 bg-blue-50",
    amber: "border-amber-500 text-amber-600 bg-amber-50",
    indigo: "border-indigo-500 text-indigo-600 bg-indigo-50",
    emerald: "border-emerald-500 text-emerald-600 bg-emerald-50"
  };
  return (
    <div className={`p-6 rounded-3xl border-l-8 shadow-sm bg-white ${colors[color] || colors.blue}`}>
      <p className="text-slate-500 text-xs font-bold uppercase tracking-wider mb-1">{title}</p>
      <p className="text-3xl font-black">{val}</p>
    </div>
  );
}