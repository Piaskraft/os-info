const { useEffect, useRef, useState } = React;

function format(ms) {
  const z = n => String(n).padStart(2, '0');
  const msPad = n => String(n).padStart(3, '0');

  const totalSeconds = Math.floor(ms / 1000);
  const hours   = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const millis  = ms % 1000;

  return `${z(hours)}:${z(minutes)}:${z(seconds)}.${msPad(millis)}`;
}

function StoperApp() {
  const [running, setRunning] = useState(false);
  const [elapsed, setElapsed] = useState(0);   // zsumowany czas z poprzednich sesji
  const [laps, setLaps]       = useState([]);  // {n, at, diff}
  const [now, setNow]         = useState(Date.now()); // „tik” do odświeżania UI
  const startRef = useRef(null);
  const tickRef  = useRef(null);

  // Start
  const start = () => {
    if (running) return;
    startRef.current = Date.now();
    // 30 FPS = płynnie i lekko dla CPU
    tickRef.current = setInterval(function() { setNow(Date.now()); }, 33);
    setRunning(true);
  };

  // Pauza
  const pause = () => {
    if (!running) return;
    const delta = Date.now() - startRef.current;
    clearInterval(tickRef.current);
    tickRef.current = null;
    startRef.current = null;
    setElapsed(function(e){ return e + delta; });
    setRunning(false);
  };

  // Reset
  const reset = () => {
    clearInterval(tickRef.current);
    tickRef.current = null;
    startRef.current = null;
    setElapsed(0);
    setLaps([]);
    setRunning(false);
    setNow(Date.now());
  };

  // Okrążenie
  const lap = () => {
    var current = running ? elapsed + (Date.now() - startRef.current) : elapsed;
    setLaps(function(prev){
      var lastAt = prev.length ? prev[prev.length - 1].at : 0;
      var diff = current - lastAt;
      return prev.concat({ n: prev.length + 1, at: current, diff: diff });
    });
  };

  // Wyświetlany czas
  const display = running ? elapsed + (now - startRef.current) : elapsed;

  // Skróty klawiszowe (bez optional chaining)
  useEffect(() => {
    function onKey(e){
      var key = (e && e.key) ? e.key.toLowerCase() : '';
      if (e && e.code === 'Space') { (running ? pause() : start()); }
      if (key === 'l') lap();
      if (key === 'r') reset();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [running, elapsed]);

  return (
    <div className="container">
      <div className="header">
        <h1>Stoper</h1>
        <p>Start/Pauza – <b>Space</b> • Okrążenie – <b>L</b> • Reset – <b>R</b></p>
      </div>

      <div className="card">
        <div className="display">
          <div className="time">{format(display)}</div>
          <div className="sub">
            <img src="./images/Work.png" alt="work" width="18" style={{verticalAlign:'middle', opacity:.6}} />
            <span style={{marginLeft:8}}>Zapisuj okrążenia, by porównać odcinki.</span>
          </div>
        </div>

        <div className="actions">
          <button className={"btn " + (running ? "btn-danger" : "btn-primary")}
                  onClick={function(){ running ? pause() : start(); }}>
            {running ? "Pauza" : "Start"}
          </button>

          <button className="btn" onClick={lap} disabled={!display && laps.length===0}>
            Okrążenie
          </button>

          <button className="btn" title="Zamknij aplikację" onClick={function(){ window.close(); }}>X</button>
        </div>

        <button className="btn" style={{width:'100%', marginTop:8}} onClick={reset} disabled={!display && laps.length===0}>
          Reset
        </button>

        <div className="list">
          {laps.map(function(item){
            return (
              <div key={item.n} className="lap">
                <strong>#{String(item.n).padStart(2,'0')}</strong>
                <small>+{format(item.diff)}</small>
                <span>{format(item.at)}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

var root = document.getElementById('app');
ReactDOM.render(<StoperApp />, root);
