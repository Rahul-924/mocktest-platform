import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { useAuth } from "../auth.jsx";
import AuthShell from "../components/AuthShell.jsx";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/api/auth/register", form);
      login(data);
      navigate("/");
    } catch (err) {
      setError(errMsg(err));
    }
  };

  return (
    <AuthShell>
      <form className="auth-form" onSubmit={submit}>
        <h2>Create your account</h2>
        <p className="muted">It takes a minute. Then pick a test and start.</p>
        {error && <p className="alert" role="alert">{error}</p>}
        <label>Name
          <input required maxLength={100} autoComplete="name" value={form.name}
                 onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </label>
        <label>Email
          <input type="email" required autoComplete="email" value={form.email}
                 onChange={(e) => setForm({ ...form, email: e.target.value })} />
        </label>
        <label>Password (8+ characters)
          <input type="password" required minLength={8} maxLength={72} autoComplete="new-password" value={form.password}
                 onChange={(e) => setForm({ ...form, password: e.target.value })} />
        </label>
        <button className="btn btn-block" type="submit">Sign up</button>
        <p className="switch">Already registered? <Link to="/login">Log in</Link></p>
      </form>
    </AuthShell>
  );
}
