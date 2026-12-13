import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api.js";

export default function Leaderboard() {
  const { id } = useParams();
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/api/exams/${id}/leaderboard`).then((r) => setRows(r.data)).catch((e) => setError(errMsg(e)));
  }, [id]);

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Leaderboard</h1>
          <p className="muted">Top scores for this test. Each student appears once, with their best attempt.</p>
        </div>
        <Link className="btn btn-ghost" to="/">Back</Link>
      </header>
      {error && <p className="alert" role="alert">{error}</p>}
      {rows.length === 0 ? (
        <p className="empty">No submissions yet. Be the first on the board.</p>
      ) : (
        <div className="table-wrap">
          <table>
            <thead><tr><th>Rank</th><th>Name</th><th>Best score</th></tr></thead>
            <tbody>
              {rows.map((r, i) => (
                <tr key={i} className={i < 3 ? "podium" : ""}>
                  <td><span className={"rank rank-" + (i + 1)}>{i + 1}</span></td>
                  <td className="strong">{r.name}</td>
                  <td>{r.score} / {r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
