import "../styles/interface.css";
import { useEffect, useState } from "react";

import redBalloon from "../assets/img/balloons/red_balloon.png";
import blueBalloon from "../assets/img/balloons/blue_balloon.png";
import pinkBalloon from "../assets/img/balloons/pink_balloon.png";
import yellowBalloon from "../assets/img/balloons/yellow_balloon.png";
import purpleBalloon from "../assets/img/balloons/purple_balloon.png"

import { range } from "lodash";

const maxBalloonCount = 3;

function Interface({ player, roomClient }) {
  const [balloonCount, setBalloonCount] = useState(5);

  console.log("Player", player);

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

  const onConfirm = () => {
    console.log("Sending Buy balloons");

    roomClient.send("buy-balloons", { balloonCount: balloonCount });
  };

  useEffect(() => {}, []);

  return (
    <div className="interface">
      <div
        id="balloon-counter"
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "15px",
          minHeight: "45px",
        }}
      >
        {range(balloonCount).map((idx) => {
          return (
            <img
              key={idx}
              style={{ height: "45px", marginLeft: "5px" }}
              src={
              player?.balloonColor == "red" ? 
                redBalloon : 
              player?.balloonColor == "blue" ? 
                blueBalloon :
              player?.balloonColor == "pink" ? 
                pinkBalloon : 
              player?.balloonColor == "yellow" ?
                yellowBalloon :
                purpleBalloon 
              }
            />
          );
        })}
      </div>
      <h2 style={{ marginTop: "20px", fontFamily: "balloons" }}>
        {`x${balloonCount}`}{" "}
      </h2>
      <div
        style={{
          display: "flex",
          justifyContent: "center",
          marginTop: "20px",
          // marginBottom: "30px",
        }}
      >
        <button
          className="interface-button"
          type="button"
          onClick={onRemoveClick}
        >
          Remove
        </button>
        <button
          type="button"
          className="interface-button"
          style={{ marginLeft: "15px", pointerEvents: "auto" }}
          onClick={onConfirm}
        >
          Confirm
        </button>
        <button
          className="interface-button"
          type="button"
          style={{ marginLeft: "15px" }}
          onClick={onAdd}
        >
          Add
        </button>
      </div>
    </div>
  );
}

export default Interface;
