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
            z: 100,
          }}
        >
          <div>Players</div>
          {players &&
            Object.entries(players).map((keyValue) => {
              console.log("Logging out players", keyValue);
              return <>{`Test`}</>;
            })}
        </div>
      )}
    </div>
  );
}

export default Debug;
