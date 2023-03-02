import { useState, useRef, useEffect } from "react";
import balloonAssets from "../assetObjects/balloons";
import logger from "loglevel";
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

  useEffect(() => {}, [x, y]);

  // Motion
  let lastMotionUpdateAt;
  const patchUpdate = 50; // 50 ms????

  const animateBalloonMotion = (requestAt) => {
    if (!lastMotionUpdateAt) lastMotionUpdateAt = requestAt;

    const timeSinceLastUpdate = requestAt - lastMotionUpdateAt;
    console.log("Since last update", timeSinceLastUpdate);

    if (timeSinceLastUpdate > patchUpdate) {
      const positionUpdate = itemPosFeed.consumePositionDelta(balloon.label);

      // setX(positionUpdate.x);
      // setY(positionUpdate.y);

      // lastMotionUpdateAt = new Date().getTime();
      lastMotionUpdateAt = requestAt;
    } else {
      // Should interpolate
      console.log("Interpolating");
      const positionPair = itemPosFeed.getLastPositionPair(balloon.label);

      const t = (requestAt - lastMotionUpdateAt) / patchUpdate;
      console.log("Interpolate", t);

      console.log("Position pair", positionPair);
      console.log(positionPair[0].x, positionPair[1].x);

      console.log(Phaser.Math.Interpolation.Linear);
      const lerpX = Phaser.Math.Interpolation.Linear(
        [positionPair[0].x, positionPair[1].x],
        t
      );
      const lerpY = Phaser.Math.Interpolation.Linear(
        [positionPair[0].y, positionPair[1].y],
        t
      );

      console.log(lerpX);
      console.log(lerpY);
      setX(lerpX);
      setY(lerpY);
    }

    // If there's more frames keep going
    requestAnimationFrame(animateBalloonMotion);
  };

  if (itemPosFeed.getBufferDepth(balloon.label) > 2 && !motionStarted) {
    setMotionStarted(true);
    requestAnimationFrame(animateBalloonMotion);
    console.log("Starting balloon motion");
  }

  return (
    <img
      ref={balloonEle}
      key={`${balloon.label}`}
      id={`${balloon.label}`}
      className={"balloon"}
      alt=""
      style={{
        // transition: "all 0.07s",
        position: "absolute",
        height: "100px",
        minWidth: "34px",
        marginLeft: "-32px",
        marginTop: "-26px",
        // translate: `${x}px ${y}px`,
        top: `${y}px`,
        left: `${x}px`,
      }}
      src={getBalloonImage(balloon)}
      // src={balloonAssets.redBalloon.poppingFrames.frame}
    ></img>
  );
}

export default Balloon;
