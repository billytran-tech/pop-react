import "../styles/interface.css";

function Interface({ player }) {
  return (
    <div className="interface">
      <div className="container">{player && <div>{player.sessionId}</div>}</div>
    </div>
  );
}

export default Interface;
