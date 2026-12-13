import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { useAuth } from "../auth.jsx";
import { ClockIcon, ListIcon, TrophyIcon } from "../components/icons.jsx";

export default function Dashboard() {
  const { user } = useAuth();
  const [exams, setExams] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([api.get("/api/exams"), api.get("/api/attempts/my")])
      .then(([e, a]) => { setExams(e.data); setAttempts(a.data); })
      .catch((err) => setError(errMsg(err)));
  }, []);

  const percent = (a) => (a.total ? Math.round((a.score * 100) / a.total) : 0);
  const best = attempts.length ? Math.max(...attempts.map(percent)) : null;

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Hi, {user?.name}</h1>
          <p className="muted">Pick a test and start practising.</p>
        </div>
        <div className="stats">
          <div className="stat"><strong>{exams.length}</strong><span>Tests</span></div>
          <div className="stat"><strong>{attempts.length}</strong><span>Attempts</span></div>
          <div className="stat"><strong>{best === null ? "-" : best + "%"}</strong><span>Best score</span></div>
        </div>
      </header>

      <h2 className="section-title">Available tests</h2>
      {error && <p className="alert" role="alert">{error}</p>}
      {exams.length === 0 && !error && <p className="empty">No tests yet. Check back soon.</p>}
      <div className="test-grid">
        {exams.map((x) => (
          <article className="test-card" key={x.id}>
            <h3>{x.title}</h3>
            <p className="muted">{x.description}</p>
            <div className="chips">
              <span className="chip"><ListIcon /> {x.questionCount} questions</span>
              <span className="chip"><ClockIcon /> {x.durationMinutes} min</span>
            </div>
            <div className="row">
              <Link className="btn" to={`/exam/${x.id}`}>Start / resume</Link>
              <Link className="btn btn-ghost" to={`/leaderboard/${x.id}`}><TrophyIcon /> Leaderboard</Link>
            </div>
          </article>
        ))}
      </div>

      <h2 className="section-title">My attempts</h2>
      {attempts.length === 0 ? (
        <p className="empty">You have not completed a test yet. Your scores will show up here.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Test</th><th>Score</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {attempts.map((a) => (
                <tr key={a.id}>
                  <td className="strong">{a.examTitle}</td>
                  <td>
                    <div className="score-cell">
                      <span>{a.score} / {a.total}</span>
                      <span className="meter" aria-hidden="true"><span style={{ width: percent(a) + "%" }} /></span>
                      <span className="muted small">{percent(a)}%</span>
                    </div>
                  </td>
                  <td className="muted">{new Date(a.submittedAt).toLocaleString()}</td>
                  <td><Link to={`/result/${a.id}`}>Review</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
