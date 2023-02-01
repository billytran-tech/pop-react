import { useEffect, useState } from "react";
import "../styles/arena.css";

import arrow from "../img/arrow.png";

import redBalloon from "../img/balloons/red_balloon.png";

function Arena({ balloons, darts }) {
  const [board, setBoard] = useState();

  // let balloonColors = {
  //   player1: redBalloon,
  // }

  useEffect(() => {
    if (!board) {
      let temp = document.getElementById("board");
      setBoard(temp);
    }
  }, []);

  const getDartVisibility = (dart, coordinates) => {
    const insideLeftAndRight =
      dart.x + coordinates.left < coordinates.right &&
      dart.x + coordinates.left > coordinates.left;
    const insideTopAndBottom =
      dart.y + coordinates.top < coordinates.bottom &&
      dart.y + coordinates.top > coordinates.top;

    if (insideLeftAndRight && insideTopAndBottom) {
      return "block";
    } else {
      return "none";
    }
  };

  const getDartAngle = (x, y) => {
    const tan = Math.tan(x / (y * -1));

    const inverse = 1 / tan;

    const adjustedInverse = x < 0 ? inverse + Math.PI : inverse;

    return adjustedInverse;
  };

  // console.log(balloons);
  console.log(darts);

  return (
    <div className="arena">
      <div id="board">
        <>
          {balloons &&
            Object.values(balloons).map((balloon) => {
              const coordinates = board.getBoundingClientRect();

              return (
                <>
                  {/* <div
                    style={{
                      top: `${balloon.y + coordinates.top}px`,
                      left: `${balloon.x + coordinates.left}px`,
                      className: "balloon",
                      position: "absolute",
                      backgroundImage: `url(${redBalloon})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      height: "100px",
                      minWidth: "77px",
                    }}
                  ></div> */}
                  <img
                    style={{
                      top: `${balloon.y + coordinates.top}px`,
                      left: `${balloon.x + coordinates.left}px`,
                      className: "balloon",
                      position: "absolute",
                      height: "100px",
                      minWidth: "77px",
                    }}
                    src={redBalloon}
                  ></img>
                </>
              );
            })}

          {darts &&
            Object.values(darts).map((dart) => {
              const coordinates = board.getBoundingClientRect();

              return (
                <>
                  {/* <div
                    style={{
                      top: `${dart.y + coordinates.top}px`,
                      left: `${dart.x + coordinates.left}px`,
                      position: "absolute",
                      className: "dart",
                      height: "50px",
                      minWidth: "5px",
                      backgroundImage: `url(${arrow})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                    }}
                  ></div> */}
                  <img
                    style={{
                      top: `${dart.y + coordinates.top}px`,
                      left: `${dart.x + coordinates.left}px`,
                      transform: `rotate(${getDartAngle(
                        dart.velocity.x,
                        dart.velocity.y
                      )}rad)`,
                      position: "absolute",
                      className: "dart",
                      height: "50px",
                      minWidth: "5px",
                      display: `${getDartVisibility(dart, coordinates)}`,
                    }}
                    src={arrow}
                  ></img>
                </>
              );
            })}
        </>
      </div>
    </div>
  );
}

export default Arena;
