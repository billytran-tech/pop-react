import "../styles/interface.css";
import { useEffect, useState } from "react";
import redBalloon from "../img/balloons/red_balloon.png";
import pinkBalloon from "../img/balloons/pink_balloon.png";
import { range } from "lodash";

const maxBalloonCount = 5;

function Interface({ player }) {
  const [balloonCount, setBalloonCount] = useState(5);

  const onRemoveClick = () => {
    if (!(balloonCount > 0)) return;

    setBalloonCount((currentBalloonCount) => {
      return --currentBalloonCount;
    });
  };

  const onAdd = () => {
    if (balloonCount >= maxBalloonCount) return;

    setBalloonCount((currentBalloonCount) => {
      return ++currentBalloonCount;
    });
  };

  useEffect(() => {}, []);

  return (
    <div className="interface">
      <div
        id="balloon-counter"
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "10px",
        }}
      >
        {range(balloonCount).map((idx) => {
          return (
            <img
              key={idx}
              style={{ height: "45px", marginLeft: "5px" }}
              src={redBalloon}
            />
          );
        })}
      </div>
      <h2>{`x${balloonCount}`}</h2>
      <div
        style={{ display: "flex", justifyContent: "center", marginTop: "10px" }}
      >
        <button type="button" onClick={onRemoveClick}>
          Remove
        </button>
        <button
          type="button"
          style={{ marginLeft: "5px", pointerEvents: "auto" }}
        >
          Confirm
        </button>
        <button type="button" style={{ marginLeft: "5px" }} onClick={onAdd}>
          Add
        </button>
      </div>
    </div>
  );
}

export default Interface;
