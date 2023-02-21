import "../assets/styles/interface.css";
import { useEffect, useState } from "react";

import redBalloon from "../assets/img/balloons/red_balloon.png";
import blueBalloon from "../assets/img/balloons/blue_balloon.png";
import pinkBalloon from "../assets/img/balloons/pink_balloon.png";
import yellowBalloon from "../assets/img/balloons/yellow_balloon.png";
import purpleBalloon from "../assets/img/balloons/purple_balloon.png";

import { range } from "lodash";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

const maxBalloonCount = 10;

// TODO: Move this common lookup somewhere else
const balloonColors = ["red", "blue", "pink", "yellow", "purple"];

function Interface({
  player,
  roomClient,
  gameState,
  credits,
  winningPlayer,
  bettingEndsAt,
}) {
  const [balloonCount, setBalloonCount] = useState(5);
  const [playerBalloonColor, setPlayerBalloonColor] = useState();
  const [timeUntilBettingEnds, setTimeUntilBettingEnds] = useState();

  // Return the number of seconds until betting ends
  const getSecondsUntilBettingEnds = () => {
    const now = new Date().getTime();
    const timeRemainingForBetting = bettingEndsAt - now;

    if (timeRemainingForBetting > 0) {
      return Math.ceil(timeRemainingForBetting / 1000);
    } else {
      return 0;
    }
  };

  // console.log("interface Players", player);
  const onRemoveClick = () => {
    if (!(balloonCount > 0)) return;

    setBalloonCount((currentBalloonCount) => {
      return --currentBalloonCount;
    });
  };

  const onAdd = (amount) => {
    if (balloonCount >= maxBalloonCount) return;

    setBalloonCount((currentBalloonCount) => {
      return ++currentBalloonCount;
    });
  };

  const onConfirm = () => {
    console.log("Sending Buy balloons");

    const authToken = localStorage.getItem("pop-access-token");
    roomClient.send("buy-balloons", { balloonCount, authToken });
  };

  useEffect(() => {
    if (player?.balloonColor) {
      setPlayerBalloonColor(player.balloonColor);
    }

    const refreshClockTimer = setInterval(() => {
      console.log("Updating Clock");
      setTimeUntilBettingEnds(getSecondsUntilBettingEnds());
    }, 200);

    return () => {
      console.log("clearing interbal");
      clearInterval(refreshClockTimer);
    };
  }, [player, player?.remainingBalloons, gameState]);

  return (
    <div className="interface">
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div
          style={{
            display: "flex",
            flexBasis: "33.33%",
            width: "100%",
          }}
        >
          <div
            style={{ display: "flex", flexDirection: "column", width: "100%" }}
          >
            <div
              style={{
                display: "flex",
                flexDirection: "row",
                justifyContent: "space-between",
              }}
            >
              <h3>Betting Ends in: {timeUntilBettingEnds}</h3>
              <h3>Game State: {gameState}</h3>
            </div>
            <div>Player Credits: {(credits / LAMPORTS_PER_SOL).toFixed(2)}</div>
            {winningPlayer && (
              <div>
                <strong>Winning Player: {winningPlayer}</strong>
              </div>
            )}
          </div>
        </div>
        {gameState == "betting" && (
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
              {range(
                (player ? player.remainingBalloons : 0) + balloonCount
              ).map((idx) => {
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
              <button
                className="interface-button"
                type="button"
                onClick={onRemoveClick}
              >
                -
              </button>
              <h2 style={{}}>{`x${balloonCount}`} </h2>
              <button
                className="interface-button"
                type="button"
                onClick={onAdd}
              >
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
              <button
                className="interface-button"
                type="button"
                onClick={() => {
                  onAdd();
                }}
              >
                +1
              </button>
              <button
                className="interface-button"
                type="button"
                onClick={() => {
                  for (let i = 0; i < 2; i++) {
                    onAdd();
                  }
                }}
              >
                +2
              </button>
              <button
                type="button"
                className="interface-button"
                onClick={() => {
                  for (let i = 0; i < 3; i++) {
                    onAdd();
                  }
                }}
              >
                +3
              </button>
              <button
                className="interface-button"
                type="button"
                onClick={() => {
                  for (let i = 0; i < 5; i++) {
                    onAdd();
                  }
                }}
              >
                +5
              </button>
              <button
                className="interface-button"
                type="button"
                onClick={() => {
                  for (let i = 0; i < 10; i++) {
                    onAdd();
                  }
                }}
              >
                +10
              </button>
              <button
                className="interface-button button-confirm"
                type="button"
                onClick={() => {
                  onConfirm();
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        )}
        {gameState == "running" && (
          <>
            <h2 className="player-balloon-count">Your Balloons:</h2>
            <div
              id="balloon-counter"
              style={{
                display: "flex",
                justifyContent: "center",
                marginTop: "15px",
                minHeight: "45px",
              }}
            >
              {range(player.remainingBalloons).map((idx) => {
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
          </>
        )}
      </div>
    </div>
  );
}

export default Interface;
