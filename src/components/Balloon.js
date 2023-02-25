import { useState, useEffect, useRef } from "react";
import balloonAssets from "../assetObjects/balloons";

const getBalloonImage = (balloon) => {
  return balloon.color == "red"
    ? balloonAssets.redBalloon.img
    : balloon.color == "blue"
    ? balloonAssets.blueBalloon.img
    : balloon.color == "pink"
    ? balloonAssets.pinkBalloon.img
    : balloon.color == "yellow"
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

function Balloon({ balloon, coordinateOffset, isPopped }) {
  const balloonEle = useRef();
  const [animationStarted, setAnimationStarted] = useState();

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

  if (balloon.balloonState == "popped" && !animationStarted) {
    setAnimationStarted(true);
    requestAnimationFrame(runBalloonPopAnimation);
  }

  return (
    <img
      ref={balloonEle}
      key={`${balloon.label}`}
      id={`${balloon.label}`}
      className={"balloon"}
      style={{
        top: `${balloon.y + coordinateOffset.top - 24}px`,
        left: `${balloon.x + coordinateOffset.left - 24}px`,
        transition: "all 0.05s",
        position: "absolute",
        height: "100px",
        minWidth: "34px",
        marginLeft: "-32px",
        marginTop: "-26px",
      }}
      src={getBalloonImage(balloon)}
      // src={balloonAssets.redBalloon.poppingFrames.frame}
    ></img>
  );
}

export default Balloon;
