import { useEffect, useRef, useState, useContext, useCallback } from "react";
import "../assets/styles/arena.css";
import Balloon from "./Balloon";
import Ballista from "./Ballista";
import winnerImg from "../assets/img/winner.png";
import redBalloon from "../assets/img/balloons/red_static.png";
import blueBalloon from "../assets/img/balloons/blue_static.png";
import pinkBalloon from "../assets/img/balloons/pink_static.png";
import yellowBalloon from "../assets/img/balloons/yellow_static.png";
import purpleBalloon from "../assets/img/balloons/purple_static.png";
import Dart from "./Dart";
import Menulist from "../components/Menulist";
import { GlobalContext } from "../context/globalContext";
import Profile from "./Profile";

const houseCut = 0.05;

function Arena({ balloons, balloonPrice, darts, players, ballistas, player, roomClient, gameState, bettingEndsAt, winningPlayer }) {
    const [board, setBoard] = useState();
    const [windowSize, setWindowSize] = useState();
    const [roundStartsIn, setRoundStartsIn] = useState();
    const gameStartsAtInterval = useRef();

    const { state, dispatch } = useContext(GlobalContext);
    const handleMenuOpen = useCallback(() => {
        dispatch({
            type: "TOGGLE",
        });
    }, [dispatch]);

    const handleSignUpClose = useCallback(() => {
        dispatch({
            type: "SignUp",
        });
    }, [dispatch]);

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
        for (player in players) {
            // console.log(players[player]);
            if (players[player].wallet === winningPlayer) {
                return players[player].balloonColor;
            }
        }
    };

    const playersAry = Object.keys(players).map(k => players[k]);
    const playersGroup1 = playersAry.filter((_, index) => index % 2 === 0);
    const playersGroup2 = playersAry.filter((_, index) => index % 2 === 1);

    return (
        <div className="arena">
            <div id="board" className="position-relative">
                <>
                    {gameState === "betting" && (
                        <div className="m-auto">
                            <div className="active-balloons m-5">
                                <div className="active-balloons-left">
                                    {playersGroup1.slice(0, 5).map(player => (
                                        <div className={`active-balloons-${player?.balloonColor}`}>
                                            <div className={`${player?.balloonColor}-balloon`}></div>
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
                                        <div className={`active-balloons-${player?.balloonColor}`}>
                                            <div className={`${player?.balloonColor}-balloon`}></div>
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
                            <Ballista
                                id={"ballista-top-left"}
                                fireTrigger={ballistas.topLeftCorner}
                                // boundingClientRect={board.getBoundingClientRect()}
                                // top={board.getBoundingClientRect().top + 60}
                                // left={board.getBoundingClientRect().left + 9}
                                rotate={135}
                                className={"position-absolute top-0 start-0"}
                            />
                            <Ballista
                                id={"ballista-top-right"}
                                fireTrigger={ballistas.topRightCorner}
                                // boundingClientRect={board.getBoundingClientRect()}
                                // top={board.getBoundingClientRect().top + 60}
                                // left={board.getBoundingClientRect().right - 60}
                                rotate={225}
                                className={"position-absolute top-0 end-0"}
                            />

                            <Ballista
                                id={"ballista-bottom-left"}
                                fireTrigger={ballistas.bottomLeftCorner}
                                // boundingClientRect={board.getBoundingClientRect()}
                                top={board.getBoundingClientRect().bottom - 120}
                                left={board.getBoundingClientRect().left + 9}
                                rotate={45}
                                className={"position-absolute bottom-0 start-0"}
                            />
                            <Ballista
                                id={"ballista-bottom-right"}
                                fireTrigger={ballistas.bottomRightCorner}
                                // boundingClientRect={board.getBoundingClientRect()}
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
                                {/* <h1>Winner</h1> */}
                                <img src={winnerImg}></img>
                                <h5>{winningPlayer}</h5>
                                <div
                                    style={{
                                        backgroundImage: `url('${
                                            getWinningColor() == "red"
                                                ? redBalloon
                                                : getWinningColor() == "blue"
                                                ? blueBalloon
                                                : getWinningColor() == "pink"
                                                ? pinkBalloon
                                                : getWinningColor() == "yellow"
                                                ? yellowBalloon
                                                : purpleBalloon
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

                    {!winningPlayer &&
                        balloons &&
                        Object.values(balloons).map(balloon => {
                            const coordinates = board.getBoundingClientRect();

                            return balloon.balloonState === "popped" ? (
                                <></>
                            ) : (
                                <Balloon balloon={balloon} />
                            );
                        })}

                    {!winningPlayer &&
                        darts &&
                        Object.values(darts).map(dart => {
                            const coordinates = board.getBoundingClientRect();

                            return <Dart dart={dart} coordinates={coordinates} />;
                        })}
                </>

                <Menulist onHide={handleMenuOpen} show={state?.isOpen} />

                <Profile show={state?.open} onHide={handleSignUpClose} />
            </div>
        </div>
    );
}

export default Arena;
