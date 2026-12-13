import { useEffect, useState } from "react";
import api, { errMsg } from "../api.js";

const emptyQ = { text: "", optionA: "", optionB: "", optionC: "", optionD: "", correctOption: "A" };

export default function Admin() {
  const [exams, setExams] = useState([]);
  const [selected, setSelected] = useState(null);   // full exam including correct answers
  const [examForm, setExamForm] = useState({ title: "", description: "", durationMinutes: 10 });
  const [q, setQ] = useState(emptyQ);
  const [msg, setMsg] = useState("");

  const loadExams = () => api.get("/api/exams").then((r) => setExams(r.data)).catch((e) => setMsg(errMsg(e)));
  useEffect(() => { loadExams(); }, []);

  const open = (id) => api.get(`/api/admin/exams/${id}`).then((r) => setSelected(r.data)).catch((e) => setMsg(errMsg(e)));

  const createExam = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      const { data } = await api.post("/api/admin/exams", { ...examForm, durationMinutes: Number(examForm.durationMinutes) });
      setExamForm({ title: "", description: "", durationMinutes: 10 });
      await loadExams();
      open(data.id);
    } catch (err) { setMsg(errMsg(err)); }
  };

  const addQuestion = async (e) => {
    e.preventDefault();
    setMsg("");
    try {
      await api.post(`/api/admin/exams/${selected.id}/questions`, q);
      setQ(emptyQ);
      open(selected.id);
      loadExams();
    } catch (err) { setMsg(errMsg(err)); }
  };

  return (
    <>
      <header className="page-head">
        <div>
          <h1>Admin</h1>
          <p className="muted">Create tests and add questions. Only admins can see this page.</p>
        </div>
      </header>
      {msg && <p className="alert" role="alert">{msg}</p>}

      <div className="admin-grid">
        <div className="admin-left">
          <form className="panel" onSubmit={createExam}>
            <h3>New test</h3>
            <label>Title
              <input required maxLength={150} value={examForm.title}
                     onChange={(e) => setExamForm({ ...examForm, title: e.target.value })} />
            </label>
            <label>Description
              <input maxLength={500} value={examForm.description}
                     onChange={(e) => setExamForm({ ...examForm, description: e.target.value })} />
            </label>
            <label>Duration (minutes)
              <input type="number" min={1} max={300} required value={examForm.durationMinutes}
                     onChange={(e) => setExamForm({ ...examForm, durationMinutes: e.target.value })} />
            </label>
            <button className="btn btn-block" type="submit">Create test</button>
          </form>

          <div className="panel">
            <h3>Existing tests</h3>
            {exams.length === 0 && <p className="muted small">No tests yet.</p>}
            <ul className="test-list">
              {exams.map((x) => (
                <li key={x.id}>
                  <button className={"list-item" + (selected?.id === x.id ? " is-active" : "")} onClick={() => open(x.id)}>
                    <span className="strong">{x.title}</span>
                    <span className="muted small">{x.questionCount} questions</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="admin-right">
          {!selected ? (
            <p className="empty">Select a test on the left to see its questions and add new ones.</p>
          ) : (
            <>
              <h2 className="section-title">{selected.title}: {selected.questions.length} questions</h2>
              {selected.questions.map((x, i) => (
                <div className="qcard" key={x.id}>
                  <p className="qno">Question {i + 1}</p>
                  <p className="qtext">{x.text}</p>
                  <div className="opts">
                    {["A", "B", "C", "D"].map((o) => (
                      <div className={"opt static" + (x.correctOption === o ? " is-correct" : "")} key={o}>
                        <span className="bubble">{o}</span>
                        <span className="opt-text">{x["option" + o]}</span>
                        {x.correctOption === o && <span className="tag ok">Correct answer</span>}
                      </div>
                    ))}
                  </div>
                </div>
              ))}

              <form className="panel" onSubmit={addQuestion}>
                <h3>Add a question</h3>
                <label>Question
                  <input required maxLength={1000} value={q.text} onChange={(e) => setQ({ ...q, text: e.target.value })} />
                </label>
                <div className="two-col">
                  {["A", "B", "C", "D"].map((o) => (
                    <label key={o}>Option {o}
                      <input required maxLength={300} value={q["option" + o]}
                             onChange={(e) => setQ({ ...q, ["option" + o]: e.target.value })} />
                    </label>
                  ))}
                </div>
                <label>Correct answer
                  <select value={q.correctOption} onChange={(e) => setQ({ ...q, correctOption: e.target.value })}>
                    {["A", "B", "C", "D"].map((o) => <option key={o}>{o}</option>)}
                  </select>
                </label>
                <button className="btn" type="submit">Add question</button>
              </form>
            </>
          )}
        </div>
      </div>
    </>
  );
}
