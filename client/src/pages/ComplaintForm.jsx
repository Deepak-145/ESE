import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import { useAuth } from "../context/AuthContext";

const categories = ["Water", "Electricity", "Sanitation", "Roads", "Public Safety", "Other"];

export default function ComplaintForm() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || "",
    email: user?.email || "",
    title: "",
    description: "",
    category: "Water",
    location: "",
  });
  const [loading, setLoading] = useState(false);
  const [aiResult, setAiResult] = useState(null);
  const navigate = useNavigate();

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/complaints", form);
      setAiResult({
        priority: data.ai_priority,
        department: data.ai_department,
        summary: data.ai_summary,
        response: data.ai_response,
        id: data._id,
      });
      toast.success("Complaint registered!");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Failed to submit");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid lg:grid-cols-5 gap-6">
      <div className="lg:col-span-3 card">
        <h2 className="text-2xl font-bold text-slate-800">Register a Complaint</h2>
        <p className="text-sm text-slate-600">AI will analyze and route it to the right department.</p>
        <form onSubmit={submit} className="space-y-3 mt-5">
          <div className="grid sm:grid-cols-2 gap-3">
            <input className="input" placeholder="Your name" required value={form.name} onChange={set("name")} />
            <input className="input" type="email" placeholder="Email" required value={form.email} onChange={set("email")} />
          </div>
          <input className="input" placeholder="Complaint title" required value={form.title} onChange={set("title")} />
          <textarea className="input min-h-32" placeholder="Describe the issue..." required value={form.description} onChange={set("description")} />
          <div className="grid sm:grid-cols-2 gap-3">
            <select className="input" value={form.category} onChange={set("category")}>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input className="input" placeholder="Location (e.g., Ghaziabad)" required value={form.location} onChange={set("location")} />
          </div>
          <div className="flex gap-2 pt-2">
            <button className="btn-primary" disabled={loading}>
              {loading ? <Spinner /> : "Submit Complaint"}
            </button>
            {aiResult && (
              <button type="button" className="btn-outline" onClick={() => navigate(`/complaints/${aiResult.id}`)}>
                View Details
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <div className="card">
          <h3 className="font-semibold text-slate-800">AI Analysis</h3>
          {!aiResult && <p className="text-sm text-slate-500 mt-2">Submit a complaint to see AI analysis.</p>}
          {aiResult && (
            <div className="space-y-3 mt-3 animate-fadeIn">
              <div>
                <div className="text-xs uppercase text-slate-500">Priority</div>
                <div className="font-semibold">{aiResult.priority}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-slate-500">Department</div>
                <div className="font-semibold">{aiResult.department}</div>
              </div>
              <div>
                <div className="text-xs uppercase text-slate-500">Summary</div>
                <p className="text-sm">{aiResult.summary}</p>
              </div>
              <div>
                <div className="text-xs uppercase text-slate-500">Auto Response</div>
                <p className="text-sm">{aiResult.response}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
