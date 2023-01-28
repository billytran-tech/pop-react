imo;
// Just something to render out stuff for testing
function Debug({ enableDebug, players }) {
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
          {players.map((player) => {
            return <></>;
          })}
        </div>
      )}
    </div>
  );
}

export default Debug;
