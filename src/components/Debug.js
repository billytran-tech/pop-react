// Just something to render out stuff for testing
function Debug({ enableDebug, players }) {
  console.log("Debug Players", players);

  return (
    <div>
      {true && (
        <div
          style={{
            display: "flex",
            position: "absolute",
            left: "500px",
            top: "500px",
            border: "solid",
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div>Players</div>
            {players &&
              Object.entries(players).map((keyValue) => {
                return <>{`${keyValue[0]}`}</>;
              })}
          </div>
          <div
            className="debug-column"
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div>Credits</div>
            {players &&
              Object.entries(players).map((keyValue) => {
                return <>{`${keyValue[1].credits}`}</>;
              })}
          </div>
          <div
            className="debug-column"
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div>StartingBalloons</div>
            {players &&
              Object.entries(players).map((keyValue) => {
                return <>{`${keyValue[1].startingBalloons}`}</>;
              })}
          </div>
          <div
            className="debug-column"
            style={{
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div>Remaining Balloons</div>
            {players &&
              Object.entries(players).map((keyValue) => {
                return <>{`${keyValue[1].remainingBalloons}`}</>;
              })}
          </div>
        </div>
      )}
    </div>
  );
}

export default Debug;
