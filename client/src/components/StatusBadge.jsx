const map = {
  Pending: "bg-amber-100 text-amber-800",
  "In Progress": "bg-blue-100 text-blue-800",
  Resolved: "bg-emerald-100 text-emerald-800",
  Rejected: "bg-red-100 text-red-800",
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-yellow-100 text-yellow-800",
  High: "bg-orange-100 text-orange-800",
  Critical: "bg-red-100 text-red-800",
};
export default function StatusBadge({ value }) {
  const cls = map[value] || "bg-slate-100 text-slate-700";
  return <span className={`badge ${cls}`}>{value || "—"}</span>;
}
