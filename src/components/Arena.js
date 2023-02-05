import { useEffect, useState } from "react";
import "../assets/styles/arena.css";

// import redBalloon from "../assets/img/balloons/red_balloon.png";
// import blueBalloon from "../assets/img/balloons/blue_balloon.png";
// import pinkBalloon from "../assets/img/balloons/pink_balloon.png";
// import yellowBalloon from "../assets/img/balloons/yellow_balloon.png";
// import purpleBalloon from "../assets/img/balloons/purple_balloon.png"

// import redPoppingBalloon from "../assets/img/balloons/popping/red_balloon_popping_fast.gif";
// import bluePoppingBalloon from "../assets/img/balloons/popping/blue_balloon_popping_fast.gif";
// import pinkPoppingBalloon from "../assets/img/balloons/popping/pink_balloon_popping_fast.gif";
// import yellowPoppingBalloon from "../assets/img/balloons/popping/yellow_balloon_popping_fast.gif";
// import purplePoppingBalloon from "../assets/img/balloons/popping/purple_balloon_popping_fast.gif";

import balloonAssets from "../assetObjects/balloons";

import arrow from "../assets/img/arrow.png";
import ballista from "../assets/img/ballista.png"


function Arena({ balloons, darts, players }) {
  const [board, setBoard] = useState();
  const [windowSize, setWindowSize] = useState();

  // let balloonColors = {
  //   player1: redBalloon,
  // }

  
  useEffect(() => {
    if (!board) {
      let temp = document.getElementById("board");
      setBoard(temp);
    }
    window.onresize = () => {
      setWindowSize(`${window.innerWidth}x${window.innerHeight}`);
    }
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

  // console.log("Balloons", balloons);
  // console.log("Darts", darts);

  // const runBaloonAnimation = (balloon) => {
  //   const balloonImage =
  //     document.querySelector < HTMLImageElement > `#${balloon.label}`;
  //   console.log("Balloon Image", balloonImage);
  // };

  // const getPlayerBalloonColor = (balloonColor) => {
  //   let playerBalloonColor;
  //   switch(balloonColor) {
  //     case "red":
  //         playerBalloonColor = redBalloon;
  //         break;
  //     case "blue":
  //         playerBalloonColor = blueBalloon;
  //         break;
  //     case "pink": 
  //         playerBalloonColor = pinkBalloon;
  //       break;
  //     case "yellow":
  //         playerBalloonColor = yellowBalloon;
  //         break;
  //     case "purple":
  //         playerBalloonColor = purpleBalloon;
  //   }
  //   return playerBalloonColor;
  // }


  return (
    <div className="arena">
      <div id="board">
        <>
          {board && 
              <>
                <img
                id="ballista-top-left"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().top - 18}px`,
                  left: `${board.getBoundingClientRect().left - 18}px`,
                  transform: `rotate(135deg)`,
                }}
                />
                <img
                id="ballista-top-right"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().top - 18}px`,
                  left: `${board.getBoundingClientRect().right - 30}px`,
                  transform: `rotate(225deg)`,
                }}
                />
                <img
                id="ballista-bottom-left"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().bottom - 30}px`,
                  left: `${board.getBoundingClientRect().left - 18}px`,
                  transform: `rotate(45deg)`,
                }}
                />
                <img 
                id="ballista-bottom-right"
                src={ballista}
                style={{
                  maxWidth: "50px",
                  position: "absolute",
                  top: `${board.getBoundingClientRect().bottom - 30}px`,
                  left: `${board.getBoundingClientRect().right - 30}px`,
                  transform: `rotate(315deg)`,
                }}/>
              </>
          }

          {balloons &&
            Object.values(balloons).map((balloon) => {
              const coordinates = board.getBoundingClientRect();
              const owner = players[balloon.owner.sessionId];
              console.log(balloons.redBalloon)

              const unpopped =
                owner.balloonColor == "red" ? 
                  balloonAssets.redBalloon.img : 
                owner.balloonColor == "blue" ? 
                  balloonAssets.blueBalloon.img :
                owner.balloonColor == "pink" ? 
                  balloonAssets.pinkBalloon.img : 
                owner.balloonColor == "yellow" ?
                  balloonAssets.yellowBalloon.img :
                  balloonAssets.purpleBalloon.img

              const popped =
                owner.balloonColor == "red" ? 
                  balloonAssets.redBalloon.popping : 
                owner.balloonColor == "blue" ? 
                  balloonAssets.blueBalloon.popping :
                owner.balloonColor == "pink" ? 
                  balloonAssets.pinkBalloon.popping : 
                owner.balloonColor == "yellow" ?
                  balloonAssets.yellowBalloon.popping :
                  balloonAssets.purpleBalloon.popping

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
                  className={"balloon"}
                  style={{
                    top: `${balloon.y + coordinates.top - 24}px`,
                    left: `${balloon.x + coordinates.left - 24}px`,
                    transition: 'all 0.05s',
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
                  className={"dart"}
                  style={{
                    top: `${dart.y + coordinates.top}px`,
                    left: `${dart.x + coordinates.left}px`,
                    transition: 'all 0.05s',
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