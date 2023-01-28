import "../styles/interface.css";

function Interface({
  credits,
  players,
  bet,
  balloons,
  starting,
  betting,
  playing,
}) {
  return (
    <div className="interface">
      {/* <div className="container">
      </div> */}
      {starting ? (
        <div className="starting">
          <h3>Join Game</h3>
        </div>
      ) : betting ? (
        <div className="betting"> Add Remove </div>
      ) : playing ? (
        <div className="playing">Deposit Queue </div>
      ) : (
        <div className="error"> </div>
      )}
    </div>
  );
}

export default Interface;
