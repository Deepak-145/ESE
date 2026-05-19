import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return (
    <div className="space-y-8">
      <section className="rounded-2xl bg-gradient-to-br from-brand-600 to-brand-700 text-white p-10">
        <h1 className="text-4xl font-bold">AI-Powered Complaint Management</h1>
        <p className="mt-3 max-w-2xl text-brand-50">
          Register, track and resolve municipal complaints faster. Our AI detects urgency,
          routes to the right department and generates instant responses.
        </p>
        <div className="mt-6 flex gap-3">
          {user ? (
            <Link to="/new" className="btn bg-white text-brand-700 hover:bg-slate-100">+ New Complaint</Link>
          ) : (
            <>
              <Link to="/signup" className="btn bg-white text-brand-700 hover:bg-slate-100">Get Started</Link>
              <Link to="/login" className="btn border border-white/40 text-white hover:bg-white/10">Login</Link>
            </>
          )}
        </div>
      </section>

      <section className="grid md:grid-cols-3 gap-4">
        {[
          { t: "Smart Categorization", d: "AI assigns the right department automatically." },
          { t: "Priority Detection", d: "Urgent issues get flagged so they're handled first." },
          { t: "Instant Response", d: "Citizens receive an acknowledgment immediately." },
        ].map((f) => (
          <div key={f.t} className="card">
            <h3 className="font-semibold text-slate-800">{f.t}</h3>
            <p className="text-sm text-slate-600 mt-1">{f.d}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
