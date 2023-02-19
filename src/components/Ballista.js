import { useState, useEffect } from "react";
import ballista from "../assetObjects/ballista";

function Ballista({ ballistaId, fireTrigger, top, left, rotate }) {
  const [animationRunning, setAnimationRunning] = useState(false);
  const [currentBallistaFrame, setCurrentBallistaFrame] = useState();

  const runFireBallistaAnimation = (frameNumber) => {
    if (frameNumber == ballista.firingFrames.length) {
      setAnimationRunning(false);
      return;
    }

    const nextFrame = ballista.firingFrames[frameNumber];
    setCurrentBallistaFrame(nextFrame);
    // console.log("Setting frame", nextFrame);

    setTimeout(() => {
      runFireBallistaAnimation(frameNumber + 1);
    }, 60);
  };

  useEffect(() => {
    if (!animationRunning && fireTrigger !== 0) {
      setAnimationRunning(true);

      runFireBallistaAnimation(0);
    }
  }, [fireTrigger, currentBallistaFrame]);

  return (
    <img
      id={ballistaId}
      src={animationRunning ? currentBallistaFrame : ballista.img}
      style={{
        maxWidth: "50px",
        scale: "1.5",
        position: "absolute",
        top: `${top}px`,
        left: `${left}px`,
        transform: `rotate(${rotate}deg)`,
      }}
    />
  );
}

export default Ballista;
