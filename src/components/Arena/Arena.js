import { useState, useEffect, useRef, useContext } from "react";
import { useSelector, useDispatch } from "react-redux";
import balloonAssets from "../../data/balloons";
import joinPopRoom from "../../utils/joinPopRoom";
import { Ballista, Interface } from "../../components";
import { trimString } from "../../utils/trim";
import { getEmptyObjectByKeys } from "../../utils/handleObject";
import { BALLOON_COLORS, LAST_CONFIRM_BTN_DISABLE_SEC } from "../../data/constants";
import "./arena.css";
import winnerImg from "../../assets/img/pepes/winnerPepe.png";
import dartImage from "../../assets/img/dart.png";
import dartMask from "../../assets/img/dart_mask.png";
import arenaPepe from "../../assets/img/pepes/arenaPepe.png";
import coins from "../../assets/img/coins.png";
import { getUserByAuthority, parseUser } from "../../integration/pop-integration";
import { setUser } from "../../store/slices/accountSlice";

import { ChatBox } from "../../components";
import PopChat from "../../utils/PopChat";

import { ThemeContext } from '../contexts/ThemeContext';

export default function Arena() {
    const gameStartsAtInterval = useRef();
    const canvasRef = useRef();
    const dispatch = useDispatch();

    const { theme } = useContext(ThemeContext);

    const loggedIn = useSelector(state => state.account.loggedIn);
    const wallet = useSelector(state => state.account.wallet);
    const program = useSelector(state => state.account.program);
    const sessionId = useSelector(state => state.account.sessionId);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const gameState = useSelector(state => state.app.gameState);
    const balloonPrice = useSelector(state => state.app.balloonPrice);
    const bettingEndsAt = useSelector(state => state.app.bettingEndsAt);
    const players = useSelector(state => state.app.players);
    const ballistas = useSelector(state => state.app.ballistas);
    const winningPlayer = useSelector(state => state.app.winningPlayer);
    const winningName = useSelector(state => state.app.winningName);
    const myPlayer = players[sessionId];

    const [board, setBoard] = useState();
    const [windowSize, setWindowSize] = useState();
    const [roundStartsIn, setRoundStartsIn] = useState();
    const [canvasCtx, setCanvasCtx] = useState(null);
    const [images, setImages] = useState(getEmptyObjectByKeys(BALLOON_COLORS));
    const [playerBalloonColor, setPlayerBalloonColor] = useState("");
    const [isIos, setIsIos] = useState();

    const [chatRoomClient, setChatRoomClient] = useState();
    const [popChat, setPopChat] = useState();
    const [messages, setMessages] = useState([]);
    const [chatHistory, setChatHistory] = useState([]);

    useEffect(() => {
        setMessages(popChat?.chatHistory);
    }, [chatHistory]);

    useEffect(() => {
        // This could probably be idempotent too
        if (!popChat && loggedIn) {
            const newPopChat = new PopChat(wallet?.publicKey);
            newPopChat.setUpEvents(setChatHistory).then(chatRoomClient => {
                setChatRoomClient(chatRoomClient);
                setPopChat(newPopChat);
            });
        }

        // Handle the winning wallet being set, then clear it
        // TODO: Revisit this
        // if (winningWallet) {
        //     if (wallet.publicKey === winningWallet.winnerWallet) {
        //         dispatch(setCredits(winningWallet.newCreditBalance));
        //     }
        // }
    }, [wallet?.publicKey, popRoomKey, loggedIn, wallet?.disconnecting, gameState]);



    useEffect(() => {
        var userAgent = navigator.userAgent || navigator.vendor || window.opera;
        if (/iPad|iPhone|iPod/.test(userAgent) && !window.MSStream) {
            setIsIos(true);
        }
    }, []);

    useEffect(() => {
        const ctx = canvasRef.current.getContext("2d");
        setCanvasCtx(ctx);

        if ("balloonMask" in images && "dartMask" in images) return;

        BALLOON_COLORS.forEach(color => {
            let imageUrls = [
                balloonAssets[`${color}Balloon`].poppingFrames.frame1,
                balloonAssets[`${color}Balloon`].poppingFrames.frame2,
                balloonAssets[`${color}Balloon`].poppingFrames.frame3,
                balloonAssets[`${color}Balloon`].poppingFrames.frame4,
                balloonAssets[`${color}Balloon`].poppingFrames.frame5,
                balloonAssets[`${color}Balloon`].poppingFrames.frame6,
                balloonAssets[`${color}Balloon`].poppingFrames.frame7,
                balloonAssets[`${color}Balloon`].poppingFrames.frame8,
                balloonAssets[`${color}Balloon`].poppingFrames.frame9,
                balloonAssets[`${color}Balloon`].poppingFrames.frame10,
            ];

            setImages(currentImages => {
                return {
                    ...currentImages,
                    [color]: imageUrls.map(imageUrl => {
                        let img = new Image();
                        img.src = imageUrl;
                        return img;
                    }),
                };
            });
        });

        let dartImg = new Image();
        dartImg.src = dartImage;
        setImages(currentImages => {
            return { ...currentImages, dart: dartImg };
        });

        let balloonMaskImg = new Image();
        balloonMaskImg.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 102;
            canvas.height = 102;
            const tmpCtx = canvas.getContext("2d");
            tmpCtx.drawImage(balloonMaskImg, 0, 0);
            setImages(currentImages => {
                return { ...currentImages, balloonMask: canvas };
            });
        };
        balloonMaskImg.src = balloonAssets.balloonMask;

        let dartMaskImg = new Image();
        dartMaskImg.onload = () => {
            const canvas = document.createElement("canvas");
            canvas.width = 15;
            canvas.height = 52;
            const tmpCtx = canvas.getContext("2d");
            tmpCtx.drawImage(dartMaskImg, 0, 0, 15, 52);
            setImages(currentImages => {
                return { ...currentImages, dartMask: canvas };
            });
        };
        dartMaskImg.src = dartMask;
    }, []);

    useEffect(() => {
        // Connect to the game room and the chat
        // Only if you're logged in (and by logged in all you have to do is select a wallet)
        if (loggedIn && board && canvasCtx && "balloonMask" in images && "dartMask" in images) {
            popRoomClient?.leave();
            joinPopRoom(dispatch, popRoomKey, board, canvasCtx, images);
        }
    }, [popRoomKey, loggedIn, board, canvasCtx, images]);

    const handleResize = () => {
        setWindowSize(`${window.innerWidth}x${window.innerHeight}`);
    };

    useEffect(() => {
        if (!board) {
            let temp = document.getElementById("board");
            setBoard(temp);
        }

        window.onload = handleResize;
        window.onresize = handleResize;

        // Set a timer for the game starts clock
        if (bettingEndsAt) {
            gameStartsAtInterval.current = setInterval(() => {
                const timeUntilGameStarts = getSecondsUntilGameStarts(bettingEndsAt);
                setRoundStartsIn(timeUntilGameStarts);

                // Stop using this as trigger
                if (timeUntilGameStarts < 0) clearInterval(gameStartsAtInterval.current);
            }, 150);
        }
        if(bettingEndsAt?.value == null && program) {
            getUserByAuthority(wallet.publicKey, program).then((user) => {
                dispatch(setUser(parseUser(user)));
            })
        }
        return () => {
            if (gameStartsAtInterval.current) {
                clearInterval(gameStartsAtInterval.current);
            }
        };
    }, [windowSize, bettingEndsAt]);

    const getSecondsUntilGameStarts = bettingEndsAt => {
        if (!bettingEndsAt?.value) return -1;
        return (bettingEndsAt?.value - new Date().getTime()) / 1000;
    };

    const getTotalJackpot = () => {
        let sum = 0;

        players &&
            Object.values(players).forEach(player => {
                sum += player.startingBalloons * balloonPrice;
            });

        return sum;
    };

    const getOddsToWin = () => {
        let totalBallons = 0;

        players &&
            Object.values(players).forEach(player => {
                totalBallons += player.startingBalloons;
            });

        if (totalBallons === 0) return 1;
        if (myPlayer.startingBalloons === 0) return 0;

        return myPlayer.startingBalloons / totalBallons;
    };

    useEffect(() => {
        if (myPlayer) {
            setPlayerBalloonColor(myPlayer.balloonColor);
        } else {
            setPlayerBalloonColor("");
        }
    }, [myPlayer, gameState]);

    const getWinningColor = () => {
        for (const player in players) {
            if (players[player].wallet === winningPlayer) {
                return players[player].balloonColor;
            }
        }
    };

    const playersAry = players && Object.keys(players).map(k => players[k]);
    const playersGroup1 = playersAry.filter((_, index) => index % 2 === 0);
    const playersGroup2 = playersAry.filter((_, index) => index % 2 === 1);

    return (
        <div className="parent-container">
        <div id="arena" className="arena-container">
            <div className="arena">
                <div id="board" className="position-relative">
                    <div className="arena-pepe">
                        <img src={arenaPepe} alt="arena-pepe" />
                    </div>
                    {gameState === "betting" && (
                        <div className="m-auto betting-board">
                            <div className="active-balloons">
                                <div className="active-balloons-group">
                                    {playersGroup1.slice(0, 5).map((player, i) => (
                                        <div key={`playersGroup1-${i}`} className="active-balloons-color">
                                            <div className={`color-balloon ${player?.balloonColor}-balloon`}></div>
                                            <div className="player-information">
                                                <div className="player-name">{trimString(player.chatHandle ? player.chatHandle : player.sessionId)}</div>
                                                <div className="round-balloon-amount">
                                                    <div className="amount-container">{player?.startingBalloons}</div>
                                                    <div className="one">x</div>
                                                    <div className="two">{balloonPrice} SOL</div>
                                                    <div className="three">=</div>
                                                    <div className="four">{(player?.startingBalloons * balloonPrice).toFixed(2)} SOL</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="active-balloons-group">
                                    {playersGroup2.slice(0, 5).map((player, i) => (
                                        <div key={`playersGroup2-${i}`} className={"active-balloons-color"}>
                                            <div className={`color-balloon ${player?.balloonColor}-balloon`}></div>
                                            <div className="player-information">
                                                <div className="player-name">{trimString(player.chatHandle ? player.chatHandle : player.sessionId)}</div>
                                                <div className="round-balloon-amount">
                                                    <div className="amount-container">{player?.startingBalloons}</div>
                                                    <div className="one">x</div>
                                                    <div className="two">{balloonPrice} SOL</div>
                                                    <div className="three">=</div>
                                                    <div className="four">{(player?.startingBalloons * balloonPrice).toFixed(2)} SOL</div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="round-information">
                                <div className="round-transition-information">
                                    <div className="round-starts">
                                        <div className="round-starts-container">
                                            <div className="one">Round Starts:</div>
                                            <div className="two">{roundStartsIn < 0 ? "Waiting for Players.." : roundStartsIn?.toFixed(1)}</div>
                                        </div>
                                    </div>

                                    <div className="odds-to-win">
                                        <div className="odds-to-win-container">
                                            <div className="one">Your odds to win:</div>
                                            <div className="two">{myPlayer?.startingBalloons ? `${(getOddsToWin() * 100).toFixed(2)}%` : `0%`} </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {roundStartsIn <= LAST_CONFIRM_BTN_DISABLE_SEC && roundStartsIn > 0 ? <Interface confirmDisable={true} /> : <Interface confirmDisable={false} />}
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

                    {/* <div className={`m-auto ${winningPlayer && gameState !== "betting" ? "" : "d-none"}`}> */}

                    <div className={`m-auto ${winningName && winningPlayer && gameState !== "betting" ? "" : "d-none"}`}>
                        <div className="success-screen" style={{ display: "flex", flexDirection: "row" }}>
                            <img className="winner-img" src={winnerImg} alt="winner" />
                            <div style={{ display: "flex", flexDirection: "column", alignItems: "center"}}>
                            <div className="winner-header">Winner!</div>
                                <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
                                    {/* <h1>{trimString(winningName)}</h1> */}
                                    <img
                                        className="winnerBalloon"
                                        src={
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
                                        }
                                        alt="Balloon"
                                        style={{
                                            width: "37px",
                                            height: "46px",
                                            marginLeft: "10px" // adjust as needed
                                        }}
                                    />
                                    <div className="winnerName">{trimString(winningName)}</div>
                                    <div className="winningAmount">
                                        <p>Winnings {getTotalJackpot().toFixed(2)} SOL <img src={coins} alt="icon" style={{width: 'px', height: '32px'}}/></p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <canvas ref={canvasRef} width={935} height={935} className="position-absolute top-0 left-0" />
                </div>
            </div>
        </div>
        <div className="right-container">
            <div className={`total-jackpot-header ${theme}`}>Current Betting</div>
            <div className="total-jackpot">
                <div className="total-jackpot-title">
                    <img src={playerBalloonColor ? balloonAssets[`${playerBalloonColor}Balloon`].static : balloonAssets.blankBalloon} className="playersBalloon"/>
                    <span>Total Jackpot</span>
                </div>

                <div className="total-jackpot-amount">
                    <div className="sol-amount">
                        <p>{getTotalJackpot().toFixed(2)} SOL</p>
                        <img src={coins} alt="icon" style={{width: '39px', height: '39px'}}/>
                    </div>
                    <div className="sol-fee">House fee - {(getTotalJackpot() * 0.05).toFixed(3)} SOL</div>
                </div>

                <div className="players">
                    <p className={`players-label ${isIos ? "players-label-ios" : "players-label-no-ios"}`}>Players:</p>
                    <p className="players-amount">{players ? Object?.values(players).length : 0}</p>
                </div>
            </div>
            <div className={`chatbox-header ${theme}`}>Chat</div>
            <ChatBox chatRoomClient={chatRoomClient} messages={messages} />
        </div>
        </div>
    );
}
