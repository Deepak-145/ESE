import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../api/axios";
import Spinner from "../components/Spinner";
import StatusBadge from "../components/StatusBadge";

const STATUSES = ["Pending", "In Progress", "Resolved", "Rejected"];

export default function ComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [c, setC] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const { data } = await api.get(`/complaints/${id}`);
        setC(data);
      } catch (e) {
        toast.error("Not found");
        navigate("/complaints");
      } finally {
        setLoading(false);
      }
    })();
  }, [id, navigate]);

  const updateStatus = async (status) => {
    try {
      const { data } = await api.put(`/complaints/${id}`, { status });
      setC(data);
      toast.success("Status updated");
    } catch (e) {
      toast.error("Update failed");
    }
  };

  const remove = async () => {
    if (!confirm("Delete this complaint?")) return;
    try {
      await api.delete(`/complaints/${id}`);
      toast.success("Deleted");
      navigate("/complaints");
    } catch (e) {
      toast.error("Delete failed");
    }
  };

  if (loading) return <div className="py-10 text-center"><Spinner /></div>;
  if (!c) return null;

  return (
    <div className="grid lg:grid-cols-3 gap-6">
      <div className="lg:col-span-2 card space-y-4">
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <h2 className="text-2xl font-bold text-slate-800">{c.title}</h2>
          <div className="flex gap-2">
            <StatusBadge value={c.status} />
            <StatusBadge value={c.ai_priority} />
          </div>
        </div>
        <div className="text-sm text-slate-500">
          {c.category} • {c.location} • {new Date(c.createdAt).toLocaleString()}
        </div>
        <p className="whitespace-pre-wrap text-slate-700">{c.description}</p>
        <div className="text-sm text-slate-600">
          <div><b>Reported by:</b> {c.name} ({c.email})</div>
        </div>

        <div className="border-t pt-4">
          <div className="text-sm font-semibold mb-2">Update Status</div>
          <div className="flex flex-wrap gap-2">
            {STATUSES.map((s) => (
              <button key={s} className={`btn-outline ${c.status === s ? "ring-2 ring-brand-500" : ""}`} onClick={() => updateStatus(s)}>
                {s}
              </button>
            ))}
            <button className="btn-danger ml-auto" onClick={remove}>Delete</button>
          </div>
        </div>
      </div>

      <div className="card space-y-3">
        <h3 className="font-semibold text-slate-800">AI Analysis</h3>
        <div>
          <div className="text-xs uppercase text-slate-500">Department</div>
          <div className="font-medium">{c.ai_department || "—"}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-500">Priority</div>
          <div className="font-medium">{c.ai_priority || "—"}</div>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-500">Summary</div>
          <p className="text-sm">{c.ai_summary || "—"}</p>
        </div>
        <div>
          <div className="text-xs uppercase text-slate-500">Auto Response</div>
          <p className="text-sm">{c.ai_response || "—"}</p>
        </div>
      </div>
    </div>
  );
}
