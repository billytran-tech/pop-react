import "../assets/styles/interface.css";
import { useEffect, useState } from "react";

import redBalloon from "../assets/img/balloons/red_static.png";
import blueBalloon from "../assets/img/balloons/blue_static.png";
import pinkBalloon from "../assets/img/balloons/pink_static.png";
import yellowBalloon from "../assets/img/balloons/yellow_static.png";
import purpleBalloon from "../assets/img/balloons/purple_static.png";

import { range } from "lodash";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";

const maxBalloonCount = 20;

// TODO: Move this common lookup somewhere else
const balloonColors = ["red", "blue", "pink", "yellow", "purple"];

function Interface({
  player,
  players,
  roomClient,
  gameState,
  balloonPrice,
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

  const getTotalJackpot = () => {
    let sum = 0;

    Object.values(players).forEach((player) => {
      sum = sum + player.startingBalloons * balloonPrice;
      // console.log("Sum", sum);
    });

    return sum;
  };

  const onConfirm = () => {
    const authToken = localStorage.getItem("pop-access-token");
    roomClient.send("buy-balloons", { balloonCount, authToken });
  };

  useEffect(() => {
    if (player?.balloonColor) {
      setPlayerBalloonColor(player.balloonColor);
    }

    const refreshClockTimer = setInterval(() => {
      setTimeUntilBettingEnds(getSecondsUntilBettingEnds());
    }, 200);

    return () => {
      clearInterval(refreshClockTimer);
    };
  }, [player, player?.remainingBalloons, gameState]);

  return (
    <div className="interface my-3">
      <div className="interface-container">
        <div className="balloon-container">
          <div className="inner-balloon-container">
            <div className="balloon-amount">Balloon Amount</div>
            <div className="add-balloons">
              <div className="add-balloons-top">
                <div
                  className="add-balloons-five"
                  onClick={() => {
                    for (let i = 0; i < 5; i++) {
                      if (balloonCount + 5 >= maxBalloonCount) {
                        for (
                          let i = 0;
                          i < maxBalloonCount - balloonCount;
                          i++
                        ) {
                          onAdd();
                        }
                        return;
                      }
                      onAdd();
                    }
                  }}
                >
                  <p>+5</p>
                </div>
                <div
                  className="add-balloons-ten"
                  onClick={() => {
                    for (let i = 0; i < 10; i++) {
                      if (balloonCount + 10 >= maxBalloonCount) {
                        for (
                          let i = 0;
                          i < maxBalloonCount - balloonCount;
                          i++
                        ) {
                          onAdd();
                        }
                        return;
                      }
                      onAdd();
                    }
                  }}
                >
                  <p>+10</p>
                </div>
              </div>
              <div
                className="add-balloons-bottom"
                onClick={() => {
                  for (let i = 0; i < maxBalloonCount - balloonCount; i++) {
                    onAdd();
                  }
                }}
              >
                <p>+MAX</p>
              </div>
            </div>
            <div className="balloon-counter">
              <div className="plus-minus">
                <div className="plus" onClick={onAdd}>
                  <p>+</p>
                </div>
                <div className="minus" onClick={onRemoveClick}>
                  <p>-</p>
                </div>
              </div>
              <div className="balloon-counter-number">
                <div
                  style={{
                    backgroundImage: `url('${
                      playerBalloonColor == "red"
                        ? redBalloon
                        : playerBalloonColor == "blue"
                        ? blueBalloon
                        : playerBalloonColor == "pink"
                        ? pinkBalloon
                        : playerBalloonColor == "yellow"
                        ? yellowBalloon
                        : purpleBalloon
                    }')`,
                  }}
                ></div>
                <p>x{balloonCount}</p>
              </div>
            </div>
          </div>
          <div className="rectangle"></div>
          <button
            className="confirm"
            onClick={() => {
              onConfirm();
            }}
          >
            Confirm
          </button>
        </div>
        <div className="jackpot-container">
          <div className="jackpot">
            <div className="jackpot-amount">
              <p className="total-jackpot">Total Jackpot</p>
              <div className="current-jackpot">
                <p>{getTotalJackpot().toFixed(2)}</p>
                <div></div>
              </div>
            </div>
            <div className="players">
              <p className="players-label">Players:</p>
              <p className="players-amount">{Object?.values(players).length}</p>
            </div>
          </div>
        </div>
      </div>
      {/* <div>
        <div>
          <div>
            <div>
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
          <div>
            <div id="balloon-counter">
              {range(
                (player ? player.remainingBalloons : 0) + balloonCount
              ).map((idx) => {
                return (
                  <img
                    key={idx}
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
              <h2>{`x${balloonCount}`} </h2>
              <button
                className="interface-button"
                type="button"
                onClick={onAdd}
              >
                +
              </button>
            </div>

            <div className="plus-minus"></div>
            <div>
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
            <div id="balloon-counter">
              {range(player?.remainingBalloons).map((idx) => {
                return (
                  <img
                    key={idx}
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
      </div> */}
    </div>
  );
}

export default Interface;
