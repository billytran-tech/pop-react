import { useState, useEffect, useRef } from "react";
import { useSelector, useDispatch } from "react-redux";
import Balloon from "../Balloon";
import Ballista from "../Ballista";
import Dart from "../Dart";
import balloonAssets from "../../data/balloons";
import gameClient from "../../utils/getPopGameClient";
import "./arena.css";
import winnerImg from "../../assets/img/winner.webp";

const colors = ["blank", "red", "yellow", "blue", "pink", "purple", "green", "orange", "robot", "gradient", "solana"];

export default function Arena() {
    const gameStartsAtInterval = useRef();
    const canvasRef = useRef();
    const balloonsRef = useRef([]);
    const dispatch = useDispatch();

    const wallet = useSelector(state => state.account.wallet);
    const loggedIn = useSelector(state => state.account.loggedIn);
    const sessionId = useSelector(state => state.account.sessionId);
    const players = useSelector(state => state.app.players);
    const balloons = useSelector(state => state.app.balloons);
    const darts = useSelector(state => state.app.darts);
    const ballistas = useSelector(state => state.app.ballistas);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const gameState = useSelector(state => state.app.gameState);
    const balloonPrice = useSelector(state => state.app.balloonPrice);
    const bettingEndsAt = useSelector(state => state.app.bettingEndsAt);
    const winningPlayer = useSelector(state => state.app.winningPlayer);
    const winningName = useSelector(state => state.app.winningName);
    const player = players[sessionId];

    const [board, setBoard] = useState();
    const [windowSize, setWindowSize] = useState();
    const [roundStartsIn, setRoundStartsIn] = useState();
    const [canvasData, setCanvasData] = useState({});
    const [requestIds, setRequestIds] = useState({});
    const [prevBalloons, setPrevBalloons] = useState({});

    useEffect(() => {
        // Connect to the game room and the chat
        // Only if you're logged in (and by logged in all you have to do is select a wallet)
        if (loggedIn) {
            gameClient.getPopGameClient(popRoomKey, dispatch, setPrevBalloons);
        }
    }, [wallet?.publicKey, popRoomKey, loggedIn, wallet?.disconnecting, gameState]);

    useEffect(() => {
        if (!board) {
            let temp = document.getElementById("board");
            setBoard(temp);
        }
        window.onresize = () => {
            setWindowSize(`${window.innerWidth}x${window.innerHeight}`);
        };

        // Set a timer for the game starts clock
        if (bettingEndsAt) {
            gameStartsAtInterval.current = setInterval(() => {
                const timeUntilGameStarts = getSecondsUntilGameStarts(bettingEndsAt);
                setRoundStartsIn(timeUntilGameStarts);

                // Stop using this as trigger
                if (timeUntilGameStarts < 0) clearInterval(gameStartsAtInterval);
            }, 150);
        }

        return () => {
            if (gameStartsAtInterval.current) {
                clearInterval(gameStartsAtInterval.current);
            }
        };
    }, [windowSize, bettingEndsAt]);

    // Fix undefined?
    const getSecondsUntilGameStarts = bettingEndsAt => {
        if (!bettingEndsAt?.value) return -1;

        const now = new Date().getTime();
        const timeUntilGameStarts = (bettingEndsAt?.value - now) / 1000;

        return timeUntilGameStarts;
    };

    const getTotalJackpot = () => {
        let sum = 0;

        Object.values(players).forEach(player => {
            sum = sum + player.startingBalloons * balloonPrice;
        });

        return sum;
    };

    const getOddsToWin = () => {
        let totalBallons = 0;

        Object.values(players).forEach(player => {
            totalBallons = totalBallons + player.startingBalloons;
        });

        if (totalBallons === 0) return 1;
        if (player.startingBalloons === 0) return 0;

        return player.startingBalloons / totalBallons;
    };

    // Applies some logic around displaying the chat handle based on the length
    const getHandleDisplay = chatHandle => {
        let formattedHandle;

        if (chatHandle?.length > 12) {
            formattedHandle = `${chatHandle.slice(0, 6)}...${chatHandle.slice(chatHandle.length - 6, chatHandle.length)}`;
        } else {
            formattedHandle = chatHandle;
        }

        return formattedHandle;
    };

    const getWinningColor = () => {
        for (const player in players) {
            if (players[player].wallet === winningPlayer) {
                return players[player].balloonColor;
            }
        }
    };

    const playersAry = Object.keys(players).map(k => players[k]);
    const playersGroup1 = playersAry.filter((_, index) => index % 2 === 0);
    const playersGroup2 = playersAry.filter((_, index) => index % 2 === 1);

    const getBalloonImage = color => {
        return color === "red"
            ? balloonAssets.redBalloon.static
            : color === "blue"
            ? balloonAssets.blueBalloon.static
            : color === "pink"
            ? balloonAssets.pinkBalloon.static
            : color === "yellow"
            ? balloonAssets.yellowBalloon.static
            : color === "purple"
            ? balloonAssets.purpleBalloon.static
            : color === "green"
            ? balloonAssets.greenBalloon.static
            : color === "orange"
            ? balloonAssets.orangeBalloon.static
            : color === "robot"
            ? balloonAssets.robotBalloon.static
            : color === "gradient"
            ? balloonAssets.gradientBalloon.static
            : color === "solana"
            ? balloonAssets.solanaBalloon.static
            : balloonAssets.blankBalloon;
    };

    const handleImageLoad = index => {
        const canvas = document.createElement("canvas");
        canvas.width = 38;
        canvas.height = 50;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(balloonsRef.current[index], 0, 0);
        setCanvasData(canvasData => {
            return { ...canvasData, [colors[index]]: canvas };
        });
    };

    const render = (balloon, prevBalloon, repeat) => {
        if (!canvasRef.current || !prevBalloon) return;

        const ctx = canvasRef.current.getContext("2d");

        if (repeat && !requestIds[balloon.label]) {
            ctx.drawImage(canvasData.blank, prevBalloon.x - 19, prevBalloon.y - 25);
            setRequestIds(requestIds => {
                delete requestIds[balloon.label];
                return {
                    ...requestIds,
                };
            });
            return;
        }

        ctx.drawImage(canvasData.blank, prevBalloon.x - 19, prevBalloon.y - 25);
        prevBalloon.x = Math.round(prevBalloon.x + prevBalloon.dx);
        prevBalloon.y = Math.round(prevBalloon.y + prevBalloon.dy);
        ctx.drawImage(canvasData[balloon.color], prevBalloon.x - 19, prevBalloon.y - 25);

        if (prevBalloon.x >= balloon.x || prevBalloon.y >= balloon.y) {
            ctx.drawImage(canvasData.blank, prevBalloon.x - 19, prevBalloon.y - 25);
            cancelAnimationFrame(requestIds[balloon.label]);
            setRequestIds(requestIds => {
                delete requestIds[balloon.label];
                return {
                    ...requestIds,
                };
            });
        } else {
            setTimeout(() => {
                const requestId = requestAnimationFrame(() => {
                    render(balloon, prevBalloon, true);
                });
                setRequestIds(requestIds => {
                    return {
                        ...requestIds,
                        [balloon.label]: requestId,
                    };
                });
            }, 17);
        }
    };

    useEffect(() => {
        if (!canvasRef.current) return;

        canvasRef.current.width = canvasRef.current.width;
        Object.values(balloons).forEach(balloon => {
            if (balloon.balloonState === "unpopped") {
                if (requestIds[balloon.label]) {
                    cancelAnimationFrame(requestIds[balloon.label]);
                    setRequestIds(requestIds => {
                        delete requestIds[balloon.label];
                        return {
                            ...requestIds,
                        };
                    });
                }
                render(balloon, prevBalloons[balloon.label], false);
            }
        });
    }, [balloons]);

    return (
        <div className="arena">
            <div className="d-none">
                {colors.map((color, i) => (
                    <img
                        key={color}
                        ref={el => (balloonsRef.current[i] = el)}
                        src={getBalloonImage(color)}
                        onLoad={() => {
                            handleImageLoad(i);
                        }}
                    />
                ))}
            </div>

            <div id="board" className="position-relative">
                {gameState === "betting" && (
                    <div className="m-auto betting-board">
                        <div className="active-balloons m-5">
                            <div className="active-balloons-left">
                                {playersGroup1.slice(0, 5).map(player => (
                                    <div className="active-balloons-color">
                                        <div className={`color-balloon ${player?.balloonColor}-balloon`}></div>
                                        <div className="player-information">
                                            <div className="player-name">{getHandleDisplay(player.chatHandle ? player.chatHandle : player.sessionId)}</div>
                                            <div className="round-balloon-amount">
                                                <div className="amount-container">
                                                    <p>{player?.startingBalloons}</p>
                                                </div>
                                                <p className="one">x</p>
                                                <p className="two">{balloonPrice} SOL</p>
                                                <p className="three">=</p>
                                                <p className="four">{(player?.startingBalloons * balloonPrice).toFixed(2)} SOL</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <div className="active-balloons-right">
                                {playersGroup2.slice(0, 5).map(player => (
                                    <div className={"active-balloons-color"}>
                                        <div className={`color-balloon ${player?.balloonColor}-balloon`}></div>
                                        <div className="player-information">
                                            <div className="player-name">{getHandleDisplay(player.chatHandle ? player.chatHandle : player.sessionId)}</div>
                                            <div className="round-balloon-amount">
                                                <div className="amount-container">
                                                    <p>{player?.startingBalloons}</p>
                                                </div>
                                                <p className="one">x</p>
                                                <p className="two">{balloonPrice} SOL</p>
                                                <p className="three">=</p>
                                                <p className="four">{(player?.startingBalloons * balloonPrice).toFixed(2)} SOL</p>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="round-information mx-5 mb-5">
                            <div className="total-jackpot">
                                <div className="total-jackpot-container">
                                    <p className="one">Total Jackpot</p>
                                    <div className="sol-amount">
                                        <p>{getTotalJackpot().toFixed(2)}</p>
                                        <div className="solana-image"></div>
                                    </div>
                                    <p className="two">House fee - {(getTotalJackpot() * 0.05).toFixed(3)} SOL</p>
                                </div>
                            </div>

                            <div className="round-transition-information">
                                <div className="round-starts">
                                    <div className="round-starts-container">
                                        <p className="one">Round Starts:</p>
                                        <p className="two pt-3">{roundStartsIn < 0 ? "Waiting for Players.." : roundStartsIn?.toFixed(1)}</p>
                                    </div>
                                </div>

                                <div className="odds-to-win">
                                    <div className="odds-to-win-container">
                                        <p className="one">Your odds to win:</p>
                                        <p className="two">{player?.startingBalloons ? `${(getOddsToWin() * 100).toFixed(2)}%` : `0%`} </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {board && (
                    <div className="">
                        <Ballista id={"ballista-top-left"} fireTrigger={ballistas.topLeftCorner} rotate={135} className={"position-absolute top-0 start-0"} />
                        <Ballista id={"ballista-top-right"} fireTrigger={ballistas.topRightCorner} rotate={225} className={"position-absolute top-0 end-0"} />

                        <Ballista
                            id={"ballista-bottom-left"}
                            fireTrigger={ballistas.bottomLeftCorner}
                            top={board.getBoundingClientRect().bottom - 120}
                            left={board.getBoundingClientRect().left + 9}
                            rotate={45}
                            className={"position-absolute bottom-0 start-0"}
                        />
                        <Ballista
                            id={"ballista-bottom-right"}
                            fireTrigger={ballistas.bottomRightCorner}
                            top={board.getBoundingClientRect().bottom - 120}
                            left={board.getBoundingClientRect().right - 60}
                            rotate={315}
                            className={"position-absolute bottom-0 end-0"}
                        />
                    </div>
                )}

                {winningPlayer && gameState !== "betting" && (
                    <div className="m-auto">
                        <div className="success-screen">
                            <img src={winnerImg} alt="winner" />
                            <h1>{winningName}</h1>
                            <h5>{winningPlayer}</h5>
                            <div
                                style={{
                                    backgroundImage: `url('${
                                        getWinningColor() === "red"
                                            ? balloonAssets.redBalloon.static
                                            : getWinningColor() === "blue"
                                            ? balloonAssets.blueBalloon.static
                                            : getWinningColor() === "pink"
                                            ? balloonAssets.pinkBalloon.static
                                            : getWinningColor() === "yellow"
                                            ? balloonAssets.yellowBalloon.static
                                            : getWinningColor() === "purple"
                                            ? balloonAssets.purpleBalloon.static
                                            : getWinningColor() === "green"
                                            ? balloonAssets.greenBalloon.static
                                            : getWinningColor() === "orange"
                                            ? balloonAssets.orangeBalloon.static
                                            : getWinningColor() === "robot"
                                            ? balloonAssets.robotBalloon.static
                                            : getWinningColor() === "solana"
                                            ? balloonAssets.solanaBalloon.static
                                            : balloonAssets.gradientBalloon.static
                                    }')`,
                                    width: "58px",
                                    height: "75px",
                                    backgroundSize: "cover",
                                    backgroundRepeat: "no-repeat",
                                    backgroundPosition: "center",
                                }}
                            ></div>
                        </div>
                    </div>
                )}

                {!winningPlayer && <canvas ref={canvasRef} width={935} height={935} className="position-absolute top-0 left-0" />}
                {!winningPlayer &&
                    balloons &&
                    Object.values(balloons).map(balloon => {
                        return balloon.balloonState === "popping" ? <Balloon balloon={balloon} /> : <></>;
                    })}

                {!winningPlayer &&
                    darts &&
                    Object.values(darts).map(dart => {
                        const coordinates = board.getBoundingClientRect();

                        return <Dart dart={dart} coordinates={coordinates} />;
                    })}
            </div>
        </div>
    );
}
