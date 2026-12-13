import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { useAuth } from "../auth.jsx";
import AuthShell from "../components/AuthShell.jsx";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/api/auth/login", form);
      login(data);
      navigate("/");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={submit}>
        <h2>Welcome back</h2>
        <p className="muted">Log in to continue your practice.</p>
        {error && <p className="alert" role="alert">{error}</p>}
        <label>Email
          <input type="email" required autoComplete="email" value={form.email}
                 onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>Password
          <input type="password" required autoComplete="current-password" value={form.password}
                 onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button className="btn btn-block" type="submit">Log in</button>
        <p className="switch">New here? <Link to="/register">Create an account</Link></p>
      </form>
    </AuthShell>
  );
}
