import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import Spinner from "../components/Spinner";

export default function Signup() {
  const { signup, loading } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    if (form.password.length < 6) return toast.error("Password must be at least 6 chars");
    try {
      await signup(form.name, form.email, form.password);
      toast.success("Account created!");
      navigate("/complaints");
    } catch (err) {
      toast.error(err?.response?.data?.message || "Signup failed");
    }
  };

  return (
    <div className="max-w-md mx-auto card mt-10">
      <h2 className="text-2xl font-bold text-slate-800">Create Account</h2>
      <form onSubmit={submit} className="space-y-4 mt-4">
        <input className="input" placeholder="Full name" required
          value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
        <input className="input" type="email" placeholder="Email" required
          value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
        <input className="input" type="password" placeholder="Password (min 6)" required
          value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <button className="btn-primary w-full" disabled={loading}>
          {loading ? <Spinner /> : "Sign up"}
        </button>
      </form>
      <p className="text-sm text-slate-600 mt-4">
        Have an account? <Link to="/login" className="text-brand-600 font-medium">Login</Link>
      </p>
    </div>
  );
}
