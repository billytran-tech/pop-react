import { useEffect, useState } from "react";
import "../assets/styles/arena.css";
import Balloon from "./Balloon";
import Ballista from "./Ballista";

import arrow from "../assets/img/arrow.png";
import ballista from "../assets/img/ballista.png";

import GameTabs from "./GameTabs";
import Interface from "./Interface";

function Arena({
  balloons,
  darts,
  players,
  ballistas,
  player,
  roomClient,
  gameState,
}) {
  const [board, setBoard] = useState();
  const [windowSize, setWindowSize] = useState();

  useEffect(() => {
    if (!board) {
      let temp = document.getElementById("board");
      setBoard(temp);
    }
    window.onresize = () => {
      setWindowSize(`${window.innerWidth}x${window.innerHeight}`);
    };
  }, [windowSize]);

  const getDartVisibility = (dart, coordinates) => {
    const insideLeftAndRight =
      dart.x + coordinates.left + 50 < coordinates.right &&
      dart.x + coordinates.left - 50 > coordinates.left;
    const insideTopAndBottom =
      dart.y + coordinates.top + 50 < coordinates.bottom &&
      dart.y + coordinates.top - 50 > coordinates.top;

    if (insideLeftAndRight && insideTopAndBottom) {
      return "block";
    } else {
      return "none";
    }
  };

  return (
    <div style={{ marginLeft: "auto" }} className="arena">
      <div id="board">
        <>
          {board && (
            <>
              <Ballista
                id={"ballista-top-left"}
                fireTrigger={ballistas.topLeftCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().top + 9}
                left={board.getBoundingClientRect().left + 9}
                rotate={135}
              />
              <Ballista
                id={"ballista-top-right"}
                fireTrigger={ballistas.topRightCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().top + 9}
                left={board.getBoundingClientRect().right - 60}
                rotate={225}
              />
              <Ballista
                id={"ballista-bottom-left"}
                fireTrigger={ballistas.bottomLeftCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().bottom - 60}
                left={board.getBoundingClientRect().left + 9}
                rotate={45}
              />
              <Ballista
                id={"ballista-bottom-right"}
                fireTrigger={ballistas.bottomRightCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().bottom - 60}
                left={board.getBoundingClientRect().right - 60}
                rotate={315}
              />
            </>
          )}

          {balloons &&
            Object.values(balloons).map((balloon) => {
              const coordinates = board.getBoundingClientRect();

              return (
                <Balloon
                  balloon={balloon}
                  coordinateOffset={coordinates}
                  isPopped={balloon.balloonState == "popped"}
                />
              );
            })}

          {darts &&
            Object.values(darts).map((dart) => {
              const coordinates = board.getBoundingClientRect();

              return (
                <img
                  key={`${dart.label}`}
                  className={"dart"}
                  style={{
                    // top: `${dart.y + coordinates.top}px`,
                    // left: `${dart.x + coordinates.left}px`,
                    transition: "all 0.05s",
                    transformOrigin: "top left",
                    transform: `translate(${dart.x}px, ${dart.y}px) rotate(${
                      dart.angle * (Math.PI / 180)
                    }rad)`,
                    position: "absolute",
                    height: "50px",
                    minWidth: "5px",
                    // marginLeft: "-13px",
                    // marginTop: "-35px",
                    display: `${getDartVisibility(dart, coordinates)}`,
                  }}
                  src={arrow}
                ></img>
              );
            })}
        </>
      </div>
    </div>
  );
}

export default Arena;
