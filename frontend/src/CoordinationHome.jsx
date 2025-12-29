import React, { useEffect, useState } from "react";
import {
  getCoordinatorPracticeRequests,
  approvePracticeRequest,
  createOffer,
  getCoordinatorApplications,
  approveApplication,
  rejectApplication,
  rejectPracticeRequest,
  deactivateOffer,
  getCoordOffers,
  getOpenPractices, // CORREGIDO: nombre coincide con api.js
  getEvaluators,
  assignEvaluatorToPractice,
  finalizePractice,
} from "./api";

export default function CoordinationHome({ name, onLogout, token }) {
  const [requests, setRequests] = useState([]);
  const [applications, setApplications] = useState([]);
  const [offers, setOffers] = useState([]);
  const [openPractices, setOpenPractices] = useState([]);
  const [evaluators, setEvaluators] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");
  const [error, setError] = useState("");
  const [externalFilter, setExternalFilter] = useState("PEND_EVAL");

  const [offerForm, setOfferForm] = useState({
    title: "", company: "", location: "", hours: 320, modality: "", details: "", deadline: "", startDate: ""
  });

  const checkRequirements = (p) => ({
    informe: p.Documents?.some(d => d.type === "INFORME"),
    bitacora: p.Documents?.some(d => d.type === "BITACORA"),
    evalSupervisor: p.Evaluations?.some(e => e.role === "SUPERVISOR"),
    evalEvaluador: p.Evaluations?.some(e => e.role === "EVALUATOR"),
    hasEvaluator: p.evaluatorId !== null
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [o, r, a, p, e] = await Promise.all([
        getCoordOffers(token),
        getCoordinatorPracticeRequests(token),
        getCoordinatorApplications(token),
        getOpenPractices(token), // CORREGIDO: llamado a la función correcta
        getEvaluators(token)
      ]);
      setOffers(o || []); setRequests(r || []); setApplications(a || []); setOpenPractices(p || []); setEvaluators(e || []);
    } catch (err) {
      setError(err.message || "Error al cargar datos.");
    } finally { setLoading(false); }
  };

  useEffect(() => { loadData(); }, [token]);

  const handleAction = async (fn, id, successMsg) => {
    if (!window.confirm("¿Confirmar acción?")) return;
    try {
      await fn(token, id);
      setMsg(successMsg);
      await loadData();
    } catch (err) { setError(err.message); }
  };

  const handleOfferSubmit = async (e) => {
    e.preventDefault();
    try {
      await createOffer(token, offerForm);
      setMsg("Oferta creada.");
      setOfferForm({ title: "", company: "", location: "", hours: 320, modality: "", details: "", deadline: "", startDate: "" });
      loadData();
    } catch (err) { setError(err.message); }
  };

  const mapStatus = (s) => ({"PEND_EVAL": "Pendiente", "APPROVED": "Aprobada", "REJECTED": "Rechazada"}[s] || s);

  return (
    <div className="min-h-screen bg-slate-50 p-10">
      <header className="flex justify-between items-center mb-8 bg-white p-6 rounded-2xl shadow-sm">
        <h1 className="text-xl font-bold">Coordinación — {name}</h1>
        <button onClick={onLogout} className="bg-slate-900 text-white px-4 py-2 rounded-xl text-sm">Cerrar sesión</button>
      </header>

      {error && <div className="bg-red-50 text-red-700 p-4 mb-4 rounded-xl">{error}</div>}
      {msg && <div className="bg-emerald-50 text-emerald-700 p-4 mb-4 rounded-xl">{msg}</div>}

      <div className="grid gap-8">
        {/* Gestión de Cierre */}
        <section className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-bold mb-4 text-indigo-600">Gestión de Evaluación y Cierre</h2>
          <div className="space-y-3">
            {openPractices.map(p => {
              const s = checkRequirements(p);
              const ready = s.informe && s.bitacora && s.evalSupervisor && s.evalEvaluador;
              return (
                <div key={p.id} className="border p-4 rounded-xl flex justify-between items-center bg-slate-50">
                  <span className="text-sm font-medium">{p.Student?.User?.name}</span>
                  <div className="flex gap-2">
                    <select className="text-xs border rounded p-1" value={p.evaluatorId || ""} onChange={(e) => assignEvaluatorToPractice(token, p.id, e.target.value).then(loadData)}>
                      <option value="">Asignar Evaluador...</option>
                      {evaluators.map(ev => <option key={ev.id} value={ev.id}>{ev.name}</option>)}
                    </select>
                    <button disabled={!ready} onClick={() => handleAction(finalizePractice, p.id, "Práctica cerrada.")} className="bg-indigo-600 text-white px-3 py-1 rounded-lg text-xs disabled:opacity-30">Cerrar</button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Listado Simplificado de Solicitudes */}
        <section className="bg-white p-6 rounded-2xl shadow-sm">
          <h2 className="font-bold mb-4">Postulaciones Internas</h2>
          {applications.map(a => (
            <div key={a.id} className="border-b py-2 flex justify-between text-sm">
              <span>{a.Offer?.company} - Alumno: {a.studentId}</span>
              {a.status === "PEND_EVAL" && (
                <div className="flex gap-2">
                  <button onClick={() => handleAction(approveApplication, a.id, "Aprobada")} className="text-emerald-600 font-bold">✓</button>
                  <button onClick={() => handleAction(rejectApplication, a.id, "Rechazada")} className="text-red-600 font-bold">✗</button>
                </div>
              )}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}