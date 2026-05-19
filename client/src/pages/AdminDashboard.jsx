import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";

const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];

function Stat({ label, value, color }) {
  return (
    <div className="card">
      <div className="text-xs uppercase text-slate-500">{label}</div>
      <div className={`text-3xl font-bold mt-1 ${color}`}>{value}</div>
    </div>
  );
}

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [s, l] = await Promise.all([api.get("/complaints/stats"), api.get("/complaints?limit=100")]);
      setStats(s.data);
      setItems(l.data.items);
    } catch (e) {
      toast.error("Failed to load");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = async (id, status) => {
    try {
      const { data } = await api.put(`/complaints/${id}`, { status });
      setItems((prev) => prev.map((c) => (c._id === id ? data : c)));
      toast.success("Updated");
    } catch (e) {
      toast.error("Update failed");
    }
  };

  const remove = async (id) => {
    if (!confirm("Delete?")) return;
    try {
      await api.delete(`/complaints/${id}`);
      setItems((prev) => prev.filter((c) => c._id !== id));
      toast.success("Deleted");
    } catch (e) {
      toast.error("Failed");
    }
  };

  if (loading) return <div className="py-10 text-center"><Spinner /></div>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-800">Admin Dashboard</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Total" value={stats?.total ?? 0} color="text-brand-600" />
        <Stat label="Pending" value={stats?.pending ?? 0} color="text-amber-600" />
        <Stat label="Resolved" value={stats?.resolved ?? 0} color="text-emerald-600" />
        <Stat label="High Priority" value={stats?.high ?? 0} color="text-red-600" />
      </div>

      <div className="card overflow-x-auto">
        <h3 className="font-semibold text-slate-800 mb-3">All Complaints</h3>
        <table className="w-full text-sm">
          <thead className="text-left text-slate-500 border-b">
            <tr>
              <th className="py-2 pr-3">Title</th>
              <th className="py-2 pr-3">Reporter</th>
              <th className="py-2 pr-3">Category</th>
              <th className="py-2 pr-3">Location</th>
              <th className="py-2 pr-3">Priority</th>
              <th className="py-2 pr-3">Status</th>
              <th className="py-2 pr-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.map((c) => (
              <tr key={c._id} className="border-b last:border-0 hover:bg-slate-50">
                <td className="py-3 pr-3 font-medium">
                  <Link to={`/complaints/${c._id}`} className="text-slate-800 hover:text-brand-600">{c.title}</Link>
                </td>
                <td className="py-3 pr-3">{c.name}</td>
                <td className="py-3 pr-3">{c.category}</td>
                <td className="py-3 pr-3">{c.location}</td>
                <td className="py-3 pr-3"><StatusBadge value={c.ai_priority} /></td>
                <td className="py-3 pr-3">
                  <select className="input py-1" value={c.status} onChange={(e) => update(c._id, e.target.value)}>
                    {STATUSES.map((s) => <option key={s}>{s}</option>)}
                  </select>
                </td>
                <td className="py-3 pr-3 text-right">
                  <button onClick={() => remove(c._id)} className="text-red-600 hover:underline">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
