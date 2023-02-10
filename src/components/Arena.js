import { useEffect, useState } from "react";
import "../assets/styles/arena.css";
import Balloon from "./Balloon";
import Ballista from "./Ballista";

import arrow from "../assets/img/arrow.png";
import ballista from "../assets/img/ballista.png";

function Arena({ balloons, darts, players, ballistas }) {
  const [board, setBoard] = useState();
  const [windowSize, setWindowSize] = useState();

  // let balloonColors = {
  //   player1: redBalloon,
  // }

  // console.log("Ballistas", ballistas);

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

  return (
    <div className="arena">
      <div id="board">
        <>
          {board && (
            <>
              <Ballista
                id={"ballista-top-left"}
                fireTrigger={ballistas.topLeftCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().top - 18}
                left={board.getBoundingClientRect().left - 18}
                rotate={135}
              />
              {/* <img
                id="ballista-top-left"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().top - 18}px`,
                  left: `${board.getBoundingClientRect().left - 18}px`,
                  transform: `rotate(135deg)`,
                }}
              /> */}
              {/* <img
                id="ballista-top-right"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().top - 18}px`,
                  left: `${board.getBoundingClientRect().right - 30}px`,
                  transform: `rotate(225deg)`,
                }}
              /> */}
              <Ballista
                id={"ballista-top-right"}
                fireTrigger={ballistas.topRightCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().top - 18}
                left={board.getBoundingClientRect().right - 30}
                rotate={225}
              />
              {/* <img
                id="ballista-bottom-left"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().bottom - 30}px`,
                  left: `${board.getBoundingClientRect().left - 18}px`,
                  transform: `rotate(45deg)`,
                }}
              /> */}
              <Ballista
                id={"ballista-bottom-left"}
                fireTrigger={ballistas.bottomLeftCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().bottom - 30}
                left={board.getBoundingClientRect().left - 18}
                rotate={45}
              />
              {/* <img
                id="ballista-bottom-right"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().bottom - 30}px`,
                  left: `${board.getBoundingClientRect().right - 30}px`,
                  transform: `rotate(315deg)`,
                }}
              /> */}
              <Ballista
                id={"ballista-bottom-right"}
                fireTrigger={ballistas.bottomRightCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().bottom - 30}
                left={board.getBoundingClientRect().right - 30}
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
                // <>
                //   {/* <div
                //     style={{
                //       top: `${dart.y + coordinates.top - 10 - 25}px`,
                //       left: `${dart.x + coordinates.left - 10 - 2.5}px`,
                //       position: "absolute",
                //       className: "dart",
                //       height: "50px",
                //       minWidth: "5px",
                //       backgroundColor: "lightblue",
                //       transform: `rotate(${dart.angle * (Math.PI / 180)}rad)`,
                //     }}
                //   ></div> */}
                //   <img
                //     key={dart.label}
                //     style={{
                //       top: `${dart.y + coordinates.top}px`,
                //       left: `${dart.x + coordinates.left}px`,
                //       transform: `rotate(${dart.angle * (Math.PI / 180)}rad)`,
                //       position: "absolute",
                //       className: "dart",
                //       height: "50px",
                //       minWidth: "5px",
                //       marginLeft: "-13px",
                //       marginTop: "-35px",
                //       display: `${getDartVisibility(dart, coordinates)}`,
                //     }}
                //     src={arrow}
                //   ></img>
                // </>
                <img
                  key={`${dart.label}`}
                  className={"dart"}
                  style={{
                    top: `${dart.y + coordinates.top}px`,
                    left: `${dart.x + coordinates.left}px`,
                    transition: "all 0.05s",
                    transform: `rotate(${dart.angle * (Math.PI / 180)}rad)`,
                    position: "absolute",
                    height: "50px",
                    minWidth: "5px",
                    marginLeft: "-13px",
                    marginTop: "-35px",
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
