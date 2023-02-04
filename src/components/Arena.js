import { useEffect, useState } from "react";
import "../styles/arena.css";

import arrow from "../img/arrow.png";

import redBalloon from "../img/balloons/blue_balloon.png";
import pinkBalloon from "../img/balloons/pink_balloon.png";
import pinkPoppingBalloon from "../img/balloons/popping_no_loop.gif";
import bluePoppingBalloon from "../img/balloons/blue_balloon_popping.gif";

function Arena({ balloons, darts, players }) {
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

  // console.log("Balloons", balloons);
  // console.log("Darts", darts);

  // const runBaloonAnimation = (balloon) => {
  //   const balloonImage =
  //     document.querySelector < HTMLImageElement > `#${balloon.label}`;
  //   console.log("Balloon Image", balloonImage);
  // };

  return (
    <div className="arena">
      <div id="board">
        <>
          {balloons &&
            Object.values(balloons).map((balloon) => {
              const coordinates = board.getBoundingClientRect();
              const owner = players[balloon.owner.sessionId];

              const unpopped =
                owner.balloonColor == "pink" ? pinkBalloon : redBalloon;
              const popped =
                owner.balloonColor == "pink"
                  ? pinkPoppingBalloon
                  : bluePoppingBalloon;

              return (
                // <div>
                //   {/* <div
                //     style={{
                //       top: `${balloon.y + coordinates.top - 23}px`,
                //       left: `${balloon.x + coordinates.left - 23}px`,
                //       className: "balloon",
                //       position: "absolute",
                //       // backgroundImage: `url(${redBalloon})`,
                //       backgroundSize: "cover",
                //       backgroundPosition: "center",
                //       height: "34px",
                //       minWidth: "34px",
                //       backgroundColor: "blue",
                //       borderRadius: "17px",
                //       zIndex: "10",
                //     }}
                //   ></div> */}

                //   <img
                //     key={balloon.label}
                //     id={`${balloon.label}`}
                //     style={{
                //       top: `${balloon.y + coordinates.top - 24}px`,
                //       left: `${balloon.x + coordinates.left - 24}px`,
                //       className: "balloon",
                //       position: "absolute",
                //       height: "100px",
                //       minWidth: "34px",
                //       marginLeft: "-32px",
                //       marginTop: "-26px",
                //     }}
                //     src={
                //       balloon.balloonState == "unpopped"
                //         ? pinkBalloon
                //         : poppingBalloon
                //     }
                //   ></img>
                // </div>
                <img
                  key={`${balloon.label}`}
                  id={`${balloon.label}`}
                  style={{
                    top: `${balloon.y + coordinates.top - 24}px`,
                    left: `${balloon.x + coordinates.left - 24}px`,
                    className: "balloon",
                    position: "absolute",
                    height: "100px",
                    minWidth: "34px",
                    marginLeft: "-32px",
                    marginTop: "-26px",
                  }}
                  src={balloon.balloonState == "unpopped" ? unpopped : popped}
                ></img>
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
                  style={{
                    top: `${dart.y + coordinates.top}px`,
                    left: `${dart.x + coordinates.left}px`,
                    transform: `rotate(${dart.angle * (Math.PI / 180)}rad)`,
                    position: "absolute",
                    className: "dart",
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
