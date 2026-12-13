import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import api, { errMsg } from "../api.js";
import { CheckIcon, CrossIcon, MinusIcon } from "../components/icons.jsx";

const R = 52;                       // ring radius
const C = 2 * Math.PI * R;          // ring circumference

export default function Result() {
  const { attemptId } = useParams();
  const [res, setRes] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get(`/api/attempts/${attemptId}`).then((r) => setRes(r.data)).catch((e) => setError(errMsg(e)));
  }, [attemptId]);

  if (error) return <p className="alert" role="alert">{error}</p>;
  if (!res) return <p className="loading">Loading...</p>;

  const pct = res.total ? Math.round((res.score * 100) / res.total) : 0;
  const tone = pct >= 70 ? "good" : pct >= 40 ? "mid" : "low";
  const offset = C * (1 - pct / 100);

  return (
    <>
      <section className="result-hero">
        <div className={"ring " + tone}>
          <svg viewBox="0 0 120 120" width="148" height="148" aria-hidden="true">
            <circle className="ring-track" cx="60" cy="60" r={R} />
            <circle className="ring-value" cx="60" cy="60" r={R} style={{ "--c": C, "--off": offset }} />
          </svg>
          <span className="ring-pct">{pct}%</span>
        </div>
        <div>
          <p className="muted">Your result</p>
          <h1>{res.examTitle}</h1>
          <p className="score-line">You answered <strong>{res.score}</strong> of <strong>{res.total}</strong> correctly.</p>
          <div className="row">
            <Link className="btn" to="/">Back to dashboard</Link>
          </div>
        </div>
      </section>

      <h2 className="section-title">Review your answers</h2>
      {res.review.map((q, i) => {
        const state = !q.selected ? "skipped" : q.selected === q.correct ? "right" : "wrong";
        return (
          <section className={"qcard review " + state} key={q.id}>
            <div className="review-head">
              <span className="qno">Question {i + 1}</span>
              <span className={"verdict " + state}>
                {state === "right" && <><CheckIcon /> Correct</>}
                {state === "wrong" && <><CrossIcon /> Incorrect</>}
                {state === "skipped" && <><MinusIcon /> Not answered</>}
              </span>
            </div>
            <p className="qtext">{q.text}</p>
            <div className="opts">
              {["A", "B", "C", "D"].map((opt) => {
                const cls = opt === q.correct ? " is-correct" : opt === q.selected ? " is-wrong" : "";
                return (
                  <div className={"opt static" + cls} key={opt}>
                    <span className="bubble">{opt}</span>
                    <span className="opt-text">{q[`option${opt}`]}</span>
                    {opt === q.correct && <span className="tag ok">Correct answer</span>}
                    {opt === q.selected && opt !== q.correct && <span className="tag bad">Your answer</span>}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}
    </>
  );
}
