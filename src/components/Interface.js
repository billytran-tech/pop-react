import "../assets/styles/interface.css";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";

import redBalloon from "../assets/img/balloons/red_static.png";
import blueBalloon from "../assets/img/balloons/blue_static.png";
import pinkBalloon from "../assets/img/balloons/pink_static.png";
import yellowBalloon from "../assets/img/balloons/yellow_static.png";
import purpleBalloon from "../assets/img/balloons/purple_static.png";

const maxBalloonCount = 20;

function Interface() {
    const sessionId = useSelector(state => state.account.sessionId);
    const players = useSelector(state => state.app.players);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const gameState = useSelector(state => state.app.gameState);
    const balloonPrice = useSelector(state => state.app.balloonPrice);
    const player = players[sessionId];
    const [balloonCount, setBalloonCount] = useState(5);
    const [playerBalloonColor, setPlayerBalloonColor] = useState();

    const onRemoveClick = () => {
        if (!(balloonCount > 0)) return;

        setBalloonCount(currentBalloonCount => {
            return --currentBalloonCount;
        });
    };

    const onAdd = amount => {
        if (balloonCount >= maxBalloonCount) return;

        setBalloonCount(currentBalloonCount => {
            return ++currentBalloonCount;
        });
    };

    const getTotalJackpot = () => {
        let sum = 0;

        Object.values(players).forEach(player => {
            sum = sum + player.startingBalloons * balloonPrice;
        });

        return sum;
    };

    const onConfirm = () => {
        const authToken = localStorage.getItem("pop-access-token");
        popRoomClient.send("buy-balloons", { balloonCount, authToken });
    };

    useEffect(() => {
        if (player?.balloonColor) {
            setPlayerBalloonColor(player.balloonColor);
        }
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
                                                for (let i = 0; i < maxBalloonCount - balloonCount; i++) {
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
                                                for (let i = 0; i < maxBalloonCount - balloonCount; i++) {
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
                                            playerBalloonColor === "red"
                                                ? redBalloon
                                                : playerBalloonColor === "blue"
                                                ? blueBalloon
                                                : playerBalloonColor === "pink"
                                                ? pinkBalloon
                                                : playerBalloonColor === "yellow"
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
        </div>
    );
}

export default Interface;
