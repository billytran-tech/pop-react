import { useState, useRef, useEffect } from "react";
import balloonAssets from "../assetObjects/balloons";
import { ItemPositionFeed } from "../ItemPositionFeed";
import Phaser from "phaser";

const getBalloonImage = (balloon) => {
  return balloon.color === "red"
    ? balloonAssets.redBalloon.img
    : balloon.color === "blue"
    ? balloonAssets.blueBalloon.img
    : balloon.color === "pink"
    ? balloonAssets.pinkBalloon.img
    : balloon.color === "yellow"
    ? balloonAssets.yellowBalloon.img
    : balloonAssets.purpleBalloon.img;
};

const getPoppingFrame = (balloonColor, currentPoppingFrame) => {
  if (typeof balloonColor !== "string") return;

  const coloredBalloonAssets = balloonAssets[`${balloonColor}Balloon`];
  const poppingFrames = coloredBalloonAssets.poppingFrames;

  return poppingFrames[`frame${currentPoppingFrame}`];
};

const msPerFrame = 20;

function Balloon({ balloon }) {
  const balloonEle = useRef();
  const [animationStarted, setAnimationStarted] = useState();
  const [motionStarted, setMotionStarted] = useState();
  const [x, setX] = useState();
  const [y, setY] = useState();

  const itemPosFeed = ItemPositionFeed.getItemPositionFeed();

  // Popping
  let lastUpdatedAt;
  let timeSinceLastUpdate;
  let poppingFrame = 1;

  const runBalloonPopAnimation = (requestAt) => {
    if (!lastUpdatedAt) lastUpdatedAt = requestAt;

    timeSinceLastUpdate = requestAt - lastUpdatedAt;

    if (timeSinceLastUpdate > msPerFrame) {
      const balloonPoppingFrame = getPoppingFrame(balloon.color, poppingFrame);
      balloonEle.current.src = balloonPoppingFrame;

      poppingFrame = poppingFrame + 1;
      lastUpdatedAt = requestAt;
    }

    const moreFrames = poppingFrame < 11;
    if (moreFrames) {
      requestAnimationFrame(runBalloonPopAnimation);
    }
  };

  if (balloon.balloonState === "popped" && !animationStarted) {
    setAnimationStarted(true);
    requestAnimationFrame(runBalloonPopAnimation);
  }

  useEffect(() => {
    document.addEventListener("visibilitychange", () => {
      // this.clearPositions();
    });
  }, [x, y]);

  // Motion
  let lastMotionUpdateAt;
  const patchUpdate = 50; // 50 ms????

  const animateBalloonMotion = (requestAt) => {
    if (!lastMotionUpdateAt) lastMotionUpdateAt = requestAt;

    const timeSinceLastUpdate = requestAt - lastMotionUpdateAt;

    if (timeSinceLastUpdate > patchUpdate) {
      const positionUpdate = itemPosFeed.consumePositionDelta(balloon.label);

      // Was getting the wrong update?

      lastMotionUpdateAt = requestAt;
    } else {
      // Should interpolate
      const positionPair = itemPosFeed.getLastPositionPair(balloon.label);

      const t = (requestAt - lastMotionUpdateAt) / patchUpdate;

      const lerpX = Phaser.Math.Interpolation.Linear(
        [positionPair[0].x, positionPair[1].x],
        t
      );
      const lerpY = Phaser.Math.Interpolation.Linear(
        [positionPair[0].y, positionPair[1].y],
        t
      );

      setX(lerpX);
      setY(lerpY);
    }

    // If there's more frames keep going
    requestAnimationFrame(animateBalloonMotion);
  };

  if (itemPosFeed.getBufferDepth(balloon.label) > 20 && !motionStarted) {
    setMotionStarted(true);
    requestAnimationFrame(animateBalloonMotion);
    console.log("Starting balloon motion");
  }

  console.log(balloon);

  return (
    <div>
      <div
        style={{
          height: "34px",
          width: "34px",
          borderRadius: "17px",
          // backgroundColor: "green",
          translate: `${balloon.x - 17}px ${balloon.y - 17}px`,
          transition: "all 0.07s",
          zIndex: 1000000,
          position: "absolute",
        }}
      ></div>
      <img
        ref={balloonEle}
        key={`${balloon.label}`}
        id={`${balloon.label}`}
        className={"balloon"}
        alt=""
        style={{
          transition: "all 0.07s",
          position: "absolute",
          height: "102px",
          // // minWidth: "34px",
          translate: `${balloon.x - 50}px ${balloon.y - 43}px`,

          // top: `${y}px`,
          // left: `${x}px`,
        }}
        // src={getBalloonImage(balloon)}
        src={getPoppingFrame(balloon.color, 1)}
      ></img>
    </div>
  );
}

export default Balloon;
