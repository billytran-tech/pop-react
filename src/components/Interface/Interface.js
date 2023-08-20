import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { Modal } from "react-bootstrap";
import { LAMPORTS_PER_SOL } from "@solana/web3.js";
import balloonAssets from "../../data/balloons";
import { MAX_BALLOONS_PER_PLAYER } from "../../data/constants";
import "./interface.css";

function Interface(props) {
    const players = useSelector(state => state.app.players);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const gameState = useSelector(state => state.app.gameState);
    const balloonPrice = useSelector(state => state.app.balloonPrice);
    const sessionId = useSelector(state => state.account.sessionId);
    const user = useSelector(state => state.account.user);
    const myPlayer = players[sessionId];
    const [balloonCount, setBalloonCount] = useState(5);
    const [playerBalloonColor, setPlayerBalloonColor] = useState("");
    const [promptShow, setPromptShow] = useState(false);
    const [errorMsg, setErrorMsg] = useState("");

    const maxBalloonCount = useMemo(() => {
        if (!myPlayer) return MAX_BALLOONS_PER_PLAYER;
        return MAX_BALLOONS_PER_PLAYER - myPlayer.startingBalloons;
    }, [myPlayer?.startingBalloons]);

    const onRemove = () => {
        if (!(balloonCount > 0)) return;

        setBalloonCount(currentBalloonCount => {
            return --currentBalloonCount;
        });
    };

    const onAdd = () => {
        if (!myPlayer) return;
        if (balloonCount >= MAX_BALLOONS_PER_PLAYER - myPlayer.startingBalloons) return;

        setBalloonCount(currentBalloonCount => {
            return ++currentBalloonCount;
        });
    };

    const onConfirm = () => {
        if (!popRoomClient || !myPlayer || !balloonCount) return;
        if (balloonCount > MAX_BALLOONS_PER_PLAYER - myPlayer.startingBalloons) {
            setErrorMsg(`You already purchased ${myPlayer.startingBalloons}. Max is ${MAX_BALLOONS_PER_PLAYER}`);
            setPromptShow(true);
            return;
        }
        if (balloonPrice * balloonCount > (user.balance + user.promoBalance) / LAMPORTS_PER_SOL) {
            setErrorMsg(`You don't have enough credits.`);
            setPromptShow(true);
            return;
        }
        // if (balloonPrice * balloonCount < 0.2 && balloonCount < 2) {
        //     setErrorMsg(`You need to buy more than 2 balloons.`);
        //     setPromptShow(true);
        //     return;
        // }
        const authToken = localStorage.getItem("pop-access-token");
        popRoomClient.send("buy-balloons", { balloonCount, authToken });
    };

    useEffect(() => {
        if (myPlayer) {
            setPlayerBalloonColor(myPlayer.balloonColor);
        } else {
            setPlayerBalloonColor("");
        }
    }, [myPlayer, gameState]);

    useEffect(() => {
        if (balloonCount > maxBalloonCount) setBalloonCount(maxBalloonCount);
    }, [maxBalloonCount, balloonCount]);

    return (
        <div className="interface">
            <div className="interface-container">
                <div className="balloon-container">
                    <div className="inner-balloon-container">
                        <div className="balloon-amount">
                            <div>Balloon Amount</div>
                            <div className="balloon-counter-number">
                                <img src={playerBalloonColor ? balloonAssets[`${playerBalloonColor}Balloon`].static : balloonAssets.blankBalloon} width={45} height={60} />
                                <p>x{playerBalloonColor ? balloonCount : 0}</p>
                            </div>
                        </div>

                        <div className="plus-minus">
                            <div className="plus" onClick={onAdd}>
                                <p>+</p>
                            </div>
                            <div className="minus" onClick={onRemove}>
                                <p>-</p>
                            </div>
                        </div>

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

                                {/* <div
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
                                </div> */}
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
                    </div>

                    <div className="rectangle"></div>

                    <div className="balloon-count-confirm">
                        {popRoomClient && playerBalloonColor && !props.confirmDisable ? (
                            <button
                                type="button"
                                className="btn confirm"
                                onClick={() => {
                                    onConfirm();
                                }}
                            >
                                Confirm
                            </button>
                        ) : (
                            <button type="button" className="btn confirm" disabled>
                                Confirm
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <Modal show={promptShow} backdrop="static" aria-labelledby="contained-modal-title-vcenter" centered>
                <div className="prompt-container d-flex flex-column align-items-center">
                    <span className="fw-bold text-white h5">{errorMsg}</span>
                    <button
                        type="button"
                        className="btn-ok"
                        onClick={() => {
                            setPromptShow(false);
                        }}
                    >
                        OK
                    </button>
                </div>
            </Modal>
        </div>
    );
}

export default Interface;
