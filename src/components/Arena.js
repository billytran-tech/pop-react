import { useEffect, useState } from "react";
import "../assets/styles/arena.css";
import Balloon from "./Balloon";
import Ballista from "./Ballista";

import arrow from "../assets/img/arrow.png";
import ballista from "../assets/img/ballista.png";

import GameTabs from "./GameTabs";
import Interface from "./Interface";

function Arena({
  balloons,
  balloonPrice,
  darts,
  players,
  ballistas,
  player,
  roomClient,
  gameState,
  bettingEndsAt,
}) {
  const [board, setBoard] = useState();
  const [windowSize, setWindowSize] = useState();
  const [timeUntilGameStarts, setTimeUntilGameStarts] = useState();

  console.log("Players", players);
  console.log("Player", player);

  useEffect(() => {
    if (!board) {
      let temp = document.getElementById("board");
      setBoard(temp);
    }
    window.onresize = () => {
      setWindowSize(`${window.innerWidth}x${window.innerHeight}`);
    };

    // Update timer
    const gameTimer = setInterval(() => {
      getSecondsUntilGameStarts();
    }, 250);

    return () => {
      clearInterval(gameTimer);
    };
  }, [windowSize, timeUntilGameStarts]);

  const getDartVisibility = (dart, coordinates) => {
    const insideLeftAndRight =
      dart.x + coordinates.left + 50 < coordinates.right &&
      dart.x + coordinates.left - 50 > coordinates.left;
    const insideTopAndBottom =
      dart.y + coordinates.top + 50 < coordinates.bottom &&
      dart.y + coordinates.top - 50 > coordinates.top;

    if (insideLeftAndRight && insideTopAndBottom) {
      return "block";
    } else {
      return "none";
    }
  };

  const getSecondsUntilGameStarts = () => {
    const now = new Date().getTime();
    const timeUntilGameStarts = bettingEndsAt - now;

    setTimeUntilGameStarts(
      timeUntilGameStarts > 0 ? timeUntilGameStarts / 1000 : 0
    );
  };

  const playersAry = Object.keys(players).map((k) => players[k]);
  console.log("Player ary: ", playersAry);
  const playersGroup1 = playersAry.filter((_, index) => index % 2 === 0);
  console.log(playersGroup1);
  const playersGroup2 = playersAry.filter((_, index) => index % 2 === 1);

  return (
    <div style={{ marginLeft: "auto" }} className="arena">
      <div id="board">
        <>
          <div className="m-auto p-5">
            <div className="active-balloons m-5">
              <div className="active-balloons-left">
                {playersGroup1.map((player) => (
                  <div className={`active-balloons-${player?.balloonColor}`}>
                    <div className={`${player?.balloonColor}-balloon`}></div>
                    <div className="player-information">
                      <div className="player-name">{player?.sessionId}</div>
                      <div className="round-balloon-amount">
                        <div className="amount-container">
                          <p>10</p>
                        </div>
                        <p className="one">x</p>
                        <p className="two">0.1 SOL</p>
                        <p className="three">=</p>
                        <p className="four">1 SOL</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              <div className="active-balloons-right">
                {playersGroup2.map((player) => (
                  <div className={`active-balloons-${player?.balloonColor}`}>
                    <div className={`${player?.balloonColor}-balloon`}></div>
                    <div className="player-information">
                      <div className="player-name">{player?.sessionId}</div>
                      <div className="round-balloon-amount">
                        <div className="amount-container">
                          <p>10</p>
                        </div>
                        <p className="one">x</p>
                        <p className="two">0.1 SOL</p>
                        <p className="three">=</p>
                        <p className="four">1 SOL</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              {/* <div className="active-balloons-left">
                <div className="active-balloons-yellow">
                  <div className="yellow-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-blue">
                  <div className="blue-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-pink">
                  <div className="pink-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-purple">
                  <div className="purple-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-red">
                  <div className="red-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="active-balloons-right">
                <div className="active-balloons-robot">
                  <div className="robot-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-gradient">
                  <div className="gradient-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-solana">
                  <div className="solana-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-yellow">
                  <div className="yellow-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
                <div className="active-balloons-blue">
                  <div className="blue-balloon"></div>
                  <div className="player-information">
                    <div className="player-name">Player Name</div>
                    <div className="round-balloon-amount">
                      <div className="amount-container">
                        <p>10</p>
                      </div>
                      <p className="one">x</p>
                      <p className="two">0.1 SOL</p>
                      <p className="three">=</p>
                      <p className="four">1 SOL</p>
                    </div>
                  </div>
                </div>
              </div> */}
            </div>
            <div className="round-information mx-5 mb-5">
              <div className="total-jackpot">
                <div className="total-jackpot-container">
                  <p className="one">Total Jackpot</p>
                  <div className="sol-amount">
                    <p>10</p>
                    <div className="solana-image"></div>
                  </div>
                  <p className="two">House fee - 0.5 sol</p>
                </div>
              </div>
              <div className="round-transition-information">
                <div className="round-starts">
                  <div className="round-starts-container">
                    <p className="one">Round Starts:</p>
                    <p className="two">{timeUntilGameStarts?.toFixed(1)}</p>
                  </div>
                </div>
                <div className="odds-to-win">
                  <div className="odds-to-win-container">
                    <p className="one">Your odds to win:</p>
                    <p className="two">10%</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
          {board && (
            <>
              <Ballista
                id={"ballista-top-left"}
                fireTrigger={ballistas.topLeftCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().top + 9}
                left={board.getBoundingClientRect().left + 9}
                rotate={135}
              />
              <Ballista
                id={"ballista-top-right"}
                fireTrigger={ballistas.topRightCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().top + 9}
                left={board.getBoundingClientRect().right - 60}
                rotate={225}
              />
              <Ballista
                id={"ballista-bottom-left"}
                fireTrigger={ballistas.bottomLeftCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().bottom - 60}
                left={board.getBoundingClientRect().left + 9}
                rotate={45}
              />
              <Ballista
                id={"ballista-bottom-right"}
                fireTrigger={ballistas.bottomRightCorner}
                // boundingClientRect={board.getBoundingClientRect()}
                top={board.getBoundingClientRect().bottom - 60}
                left={board.getBoundingClientRect().right - 60}
                rotate={315}
              />
            </>
          )}

          {balloons &&
            Object.values(balloons).map((balloon) => {
              const coordinates = board.getBoundingClientRect();

              return (
                <Balloon
                  balloon={balloon}
                  coordinateOffset={coordinates}
                  isPopped={balloon.balloonState == "popped"}
                />
              );
            })}

          {darts &&
            Object.values(darts).map((dart) => {
              const coordinates = board.getBoundingClientRect();

              return (
                // eslint-disable-next-line jsx-a11y/alt-text
                <img
                  key={`${dart.label}`}
                  className={"dart"}
                  style={{
                    transition: "all 0.05s",
                    transformOrigin: "top left",
                    transform: `translate(${dart.x}px, ${dart.y}px) rotate(${
                      dart.angle * (Math.PI / 180)
                    }rad)`,
                    position: "absolute",
                    height: "50px",
                    minWidth: "5px",
                    display: `${getDartVisibility(dart, coordinates)}`,
                  }}
                  src={arrow}
                ></img>
              );
            })}
        </>
      </div>
    </div>
  );
}

export default Arena;
