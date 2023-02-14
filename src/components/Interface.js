import "../assets/styles/interface.css";
import { useEffect, useState } from "react";

import redBalloon from "../assets/img/balloons/red_balloon.png";
import blueBalloon from "../assets/img/balloons/blue_balloon.png";
import pinkBalloon from "../assets/img/balloons/pink_balloon.png";
import yellowBalloon from "../assets/img/balloons/yellow_balloon.png";
import purpleBalloon from "../assets/img/balloons/purple_balloon.png";

import { range } from "lodash";

const maxBalloonCount = 5;

// TODO: Move this common lookup somewhere else
const balloonColors = ["red", "blue", "pink", "yellow", "purple"];

function Interface({ player, roomClient, gameState }) {
  const [balloonCount, setBalloonCount] = useState(5);
  const [playerBalloonColor, setPlayerBalloonColor] = useState();

  // console.log("interface Players", player);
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

  useEffect(() => {
    if (typeof player?.displayId == "number") {
      setPlayerBalloonColor(balloonColors[player.displayId]);
    }
  }, [player]);

  return (
    <div className="interface">
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            flexBasis: "33.33%",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div>Game State: {gameState}</div>
            <div>Player Credits: {player?.credits}</div>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            flexBasis: "33.33%",
          }}
        >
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
                  style={{ height: "100px", margin: "-25px" }}
                  src={
                    playerBalloonColor == "red"
                      ? redBalloon
                      : playerBalloonColor == "blue"
                      ? blueBalloon
                      : playerBalloonColor == "pink"
                      ? pinkBalloon
                      : playerBalloonColor == "yellow"
                      ? yellowBalloon
                      : purpleBalloon
                  }
                />
              );
            })}
          </div>
          <div className="flex-container">
            <button className="interface-button" type="button">
              -
            </button>
            <h2 style={{}}>{`x${balloonCount}`} </h2>
            <button className="interface-button" type="button">
              +
            </button>
          </div>

          <div className="plus-minus"></div>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              marginTop: "20px",
              // marginBottom: "30px",
            }}
          >
            <button className="interface-button" type="button">
              +1
            </button>
            <button className="interface-button" type="button">
              +2
            </button>
            <button type="button" className="interface-button">
              +3
            </button>
            <button className="interface-button" type="button">
              +5
            </button>
            <button className="interface-button" type="button">
              +10
            </button>
            <button className="interface-button" type="button">
              +MAX
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Interface;
