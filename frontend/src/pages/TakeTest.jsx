import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api, { errMsg } from "../api.js";

export default function TakeTest() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [answers, setAnswers] = useState({});   // { questionId: "A".."D" }
  const [secondsLeft, setSecondsLeft] = useState(null);
  const [error, setError] = useState("");
  const submitted = useRef(false);               // stops double submission (timer + button)

  // Start (or resume) the attempt. The server owns the deadline, so a refresh cannot reset the timer.
  useEffect(() => {
    api.post(`/api/exams/${id}/start`)
      .then((res) => setData(res.data))
      .catch((err) => setError(errMsg(err)));
  }, [id]);

  const submit = useCallback(async () => {
    if (submitted.current || !data) return;
    submitted.current = true;
    try {
      const res = await api.post(`/api/attempts/${data.attemptId}/submit`, { answers });
      navigate(`/result/${res.data.attemptId}`, { replace: true });
    } catch (err) {
      submitted.current = false;
      setError(errMsg(err));
    }
  }, [data, answers, navigate]);

  // Countdown based on the server's deadline. Auto-submits at zero.
  useEffect(() => {
    if (!data) return;
    const tick = () => {
      const left = Math.max(0, Math.round((new Date(data.deadline) - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) submit();
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [data, submit]);

  if (error) return <p className="alert" role="alert">{error}</p>;
  if (!data) return <p className="loading">Loading test...</p>;

  const mm = String(Math.floor((secondsLeft ?? 0) / 60)).padStart(2, "0");
  const ss = String((secondsLeft ?? 0) % 60).padStart(2, "0");
  const total = data.questions.length;
  const answered = Object.keys(answers).length;
  const pct = total ? Math.round((answered * 100) / total) : 0;
  const jumpTo = (qid) =>
    document.getElementById("q-" + qid)?.scrollIntoView({ behavior: "smooth", block: "center" });

  return (
    <div className="exam">
      <div className="exam-main">
        <header className="exam-head">
          <h1>{data.examTitle}</h1>
          <p className="muted">Choose one option per question. Your answers are graded when you submit or when time runs out.</p>
        </header>

        {data.questions.map((q, i) => (
          <section className="qcard" id={"q-" + q.id} key={q.id}>
            <p className="qno">Question {i + 1} of {total}</p>
            <p className="qtext">{q.text}</p>
            <div className="opts" role="radiogroup" aria-label={"Question " + (i + 1)}>
              {["A", "B", "C", "D"].map((opt) => {
                const on = answers[q.id] === opt;
                return (
                  <label className={"opt" + (on ? " is-selected" : "")} key={opt}>
                    <input type="radio" name={`q${q.id}`} checked={on}
                           onChange={() => setAnswers({ ...answers, [q.id]: opt })} />
                    <span className="bubble">{opt}</span>
                    <span className="opt-text">{q[`option${opt}`]}</span>
                  </label>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      <aside className="exam-side">
        <div className="sidecard">
          <p className="side-label">Time left</p>
          <p className={"timer-big" + (secondsLeft < 60 ? " danger" : "")}>{mm}:{ss}</p>
          <div className="progress" role="progressbar" aria-valuemin={0} aria-valuemax={total} aria-valuenow={answered}>
            <span style={{ width: pct + "%" }} />
          </div>
          <p className="muted small">{answered} of {total} answered</p>
          <div className="palette">
            {data.questions.map((q, i) => (
              <button type="button" key={q.id} className={"pal" + (answers[q.id] ? " is-done" : "")}
                      onClick={() => jumpTo(q.id)} aria-label={"Go to question " + (i + 1)}>
                {i + 1}
              </button>
            ))}
          </div>
          <button className="btn btn-block" onClick={submit}>Submit test</button>
        </div>
      </aside>
    </div>
  );
}
