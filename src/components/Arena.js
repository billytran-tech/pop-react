import { useEffect, useState } from "react";
import "../styles/arena.css";

function Arena({ balloons }) {
  const [board, setBoard] = useState();

  useEffect(() => {
    if (!board) {
      let temp = document.getElementById("board");
      setBoard(temp);
    }
  }, []);

  console.log(balloons);
  return (
    <div className="arena">
      <div id="board">
        {balloons &&
          Object.values(balloons).map((balloon) => {
            const coordinates = board.getBoundingClientRect();

            return (
              <div
                style={{
                  top: `${balloon.y + coordinates.top}px`,

                  left: `${balloon.x + coordinates.left}px`,
                  position: "absolute",
                  height: "100px",
                  width: "100px",
                  background: "blue",
                }}
              ></div>
            );
          })}
      </div>
    </div>
  );
}

export default Arena;
