import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";

const categories = ["", "Water", "Electricity", "Sanitation", "Roads", "Public Safety", "Other"];

export default function ComplaintList() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [location, setLocation] = useState("");
  const [category, setCategory] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const path = location ? `/complaints/search?location=${encodeURIComponent(location)}${category ? `&category=${category}` : ""}` : "/complaints";
      const { data } = await api.get(path);
      let list = data.items;
      if (!location && category) list = list.filter((c) => c.category === category);
      setItems(list);
    } catch (err) {
      toast.error("Failed to load complaints");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, []);

  const remove = async (id) => {
    if (!confirm("Delete this complaint?")) return;
    try {
      await api.delete(`/complaints/${id}`);
      toast.success("Deleted");
      setItems(items.filter((c) => c._id !== id));
    } catch (err) {
      toast.error("Delete failed");
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row gap-3 sm:items-end justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Complaints</h2>
          <p className="text-sm text-slate-600">Search by location, filter by category.</p>
        </div>
        <Link to="/new" className="btn-primary">+ New Complaint</Link>
      </div>

      <div className="card flex flex-col sm:flex-row gap-3">
        <input className="input" placeholder="Search by location..." value={location} onChange={(e) => setLocation(e.target.value)} />
        <select className="input sm:max-w-xs" value={category} onChange={(e) => setCategory(e.target.value)}>
          {categories.map((c) => <option key={c} value={c}>{c || "All categories"}</option>)}
        </select>
        <button className="btn-primary" onClick={load}>Search</button>
      </div>

      <div className="card overflow-x-auto">
        {loading ? (
          <div className="py-10 text-center"><Spinner /></div>
        ) : items.length === 0 ? (
          <p className="text-center text-slate-500 py-10">No complaints found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="text-left text-slate-500 border-b">
              <tr>
                <th className="py-2 pr-3">Title</th>
                <th className="py-2 pr-3">Category</th>
                <th className="py-2 pr-3">Location</th>
                <th className="py-2 pr-3">Status</th>
                <th className="py-2 pr-3">Priority</th>
                <th className="py-2 pr-3"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((c) => (
                <tr key={c._id} className="border-b last:border-0 hover:bg-slate-50">
                  <td className="py-3 pr-3 font-medium text-slate-800">{c.title}</td>
                  <td className="py-3 pr-3">{c.category}</td>
                  <td className="py-3 pr-3">{c.location}</td>
                  <td className="py-3 pr-3"><StatusBadge value={c.status} /></td>
                  <td className="py-3 pr-3"><StatusBadge value={c.ai_priority} /></td>
                  <td className="py-3 pr-3 text-right whitespace-nowrap">
                    <Link to={`/complaints/${c._id}`} className="text-brand-600 hover:underline mr-3">View</Link>
                    <button onClick={() => remove(c._id)} className="text-red-600 hover:underline">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
