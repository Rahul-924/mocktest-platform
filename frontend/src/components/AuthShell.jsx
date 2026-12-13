// Shared layout for the login and sign-up pages: a brand panel on the left, the form on the right.
const sheetRows = [1, 3, 0, 2, 1];   // which bubble is shaded on each row of the decorative answer sheet

export default function AuthShell({ children }) {
  return (
    <div className="auth">
      <aside className="auth-panel">
        <div className="brand brand-light">
          <span className="brand-mark" aria-hidden="true" />
          <span className="brand-name">Mock<b>Test</b></span>
        </div>

        <div className="auth-hero">
          <h1>Practice the way you will be tested.</h1>
          <p>Timed tests, graded on the server, with a leaderboard to chase.</p>
        </div>

        <div className="sheet" aria-hidden="true">
          {sheetRows.map((on, i) => (
            <div className="sheet-row" key={i}>
              <span className="sheet-no">{i + 1}</span>
              {["A", "B", "C", "D"].map((letter, j) => (
                <span key={letter} className={"bubble" + (j === on ? " is-on" : "")}>{letter}</span>
              ))}
            </div>
          ))}
        </div>
      </aside>

      <section className="auth-form-wrap">{children}</section>
    </div>
  );
}
