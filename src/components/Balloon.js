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

const getPoppingFrame = (balloon, currentPoppingFrame) => {
  return balloonAssets[`${balloon.color}Balloon`].poppingFrames[
    `frame${currentPoppingFrame}}`
  ];
};

const msPerFrame = 18;

function Balloon({ balloon, coordinateOffset }) {
  const [currentPoppingFrame, setCurrentPoppingFrame] = useState();
  const [runAnimation, setRunAnimation] = useState();

  // Is the display set to none?
  // If the image src is correct then its something else
  const runPoppingAnimation = (balloon, frame) => {
    console.log("Running animation frame", frame);

    if (frame == 10) return;

    const poppingFrame = getPoppingFrame(balloon, frame);
    setCurrentPoppingFrame(poppingFrame);

    setTimeout(runPoppingAnimation(balloon, frame + 1), 18);
  };

  const startAnimation =
    balloon.balloonState == "popped" && !currentPoppingFrame;

  if (startAnimation) runPoppingAnimation(balloon, 1);

  useEffect(() => {
    console.log("Balloon state", balloon);

    if (startAnimation) {
      console.log("Start5ing animation");
      runPoppingAnimation(balloon, 1);
    }
  }, [runAnimation, currentPoppingFrame]);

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
      src={
        currentPoppingFrame
          ? getPoppingFrame(balloon, currentPoppingFrame)
          : getBalloonImage(balloon)
      }
      // src={balloonAssets.redBalloon.poppingFrames.frame}
    ></img>
  );
}

export default Balloon;
