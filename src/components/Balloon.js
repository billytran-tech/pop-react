import { useState, useEffect } from "react";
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
  console.log("Key", `${balloonColor}Balloon`);
  if (typeof balloonColor !== "string") return;

  const coloredBalloonAssets = balloonAssets[`${balloonColor}Balloon`];
  console.log("Balloon Assets", coloredBalloonAssets);
  const poppingFrames = coloredBalloonAssets.poppingFrames;
  console.log("Frames", poppingFrames);

  return poppingFrames[`frame${currentPoppingFrame}`];
};

const msPerFrame = 18;

function Balloon({ balloon, coordinateOffset, isPopped }) {
  const [currentPoppingFrame, setCurrentPoppingFrame] = useState();
  const [animationStarted, setAnimationStarted] = useState();

  // Is the display set to none?
  // If the image src is correct then its something else
  const runPoppingAnimation = (balloon, frame) => {
    if (frame == 11) return;

    console.log("Running animation", currentPoppingFrame);
    const poppingFrame = getPoppingFrame(balloon.color, frame);
    console.log("Popping Frame", poppingFrame);
    setCurrentPoppingFrame(poppingFrame);

    setTimeout(() => {
      runPoppingAnimation(balloon, frame + 1);
    }, msPerFrame);
  };

  if (balloon.balloonState == "popped" && !animationStarted) {
    setAnimationStarted(true);

    if (!currentPoppingFrame) {
      runPoppingAnimation(balloon, 1);
    }
  }

  useEffect(() => {
    // console.log("Balloon state", balloon);

    console.log("Current Popping Frame", currentPoppingFrame);
    if (isPopped) {
      console.log("This Balloon is popped");
    }
  }, [currentPoppingFrame]);

  return (
    <img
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
      src={currentPoppingFrame ? currentPoppingFrame : getBalloonImage(balloon)}
      // src={balloonAssets.redBalloon.poppingFrames.frame}
    ></img>
  );
}

export default Balloon;
