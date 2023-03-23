import "../App.css";
import "bootstrap/dist/css/bootstrap.min.css";
import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import Arena from "../components/Arena";
import Interface from "../components/Interface";
import { useEffect, useMemo, useState } from "react";
import gameClient from "../getPopGameClient";
import logger from "loglevel";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { useNavigate } from "react-router-dom";
import bs58 from "bs58";
import * as buffer from "buffer";
import { Modal } from "react-bootstrap";
import PopChat from "../PopChat";
import ChatBox from "../components/ChatBox";
import creditService from "../services/credit.service";
import authService from "../services/auth.service";
import userService from "../services/user.service";

logger.setLevel(logger.levels.DEBUG);

window.Buffer = buffer.Buffer;

function Home() {
    const navigate = useNavigate();

    const [gameState, setGameState] = useState("purgatory"); // starting, betting, ...
    const [balloons, setBalloons] = useState();
    const [balloonPrice, setBalloonPrice] = useState();
    const [players, setPlayers] = useState({}); // All of the players
    const [credits, setCredits] = useState(0);
    const [playerSessionId, setPlayerSessionId] = useState(); // This player
    const [darts, setDarts] = useState({});
    const [ballistas, setBallistas] = useState({
        topLeftCorner: 0,
        topRightCorner: 0,
        bottomRightCorner: 0,
        bottomLeftCorner: 0,
    });
    const [popRoomClient, setPopRoomClient] = useState();
    const [popRoomKey, setPopRoomKey] = useState("pop_0_1a");

    const [loggedIn, setLoggedIn] = useState(false);
    const [walletContext, setWalletContext] = useState();
    const [winningPlayer, setWinningPlayer] = useState();
    const [bettingEndsAt, setBettingEndsAt] = useState();
    const [pubKey, setPubkey] = useState();
    const [winningWallet, setWinningWallet] = useState();

    const [chatRoomClient, setChatRoomClient] = useState();
    let [popChat, setPopChat] = useState();
    const [messages, setMessages] = useState([]);

    const [promptShow, setPromptShow] = useState(false);
    const [gameStarted, setGameStarted] = useState(false);

    setInterval(() => {
        setMessages(popChat?.chatHistory);
        var messageDiv = document.getElementById("messages");
        if (!messageDiv) return;
        messageDiv.scrollTop = messageDiv.scrollHeight;
    }, 2000);

    // TODO: Move this out of here
    const network = WalletAdapterNetwork.Mainnet;
    const endpoint = "https://polished-green-meadow.solana-mainnet.quiknode.pro/1f6da89ca415d7fc83e2173513ed2f81dd0780b8/";
    const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter({ network })], [network]);

    const getCurrentPlayers = () => {
        return players;
    };

    const getCreditBalance = () => {
        // Do we need to fetch this every time?
        // Get Credit Balance
        creditService.getCreditBalance().then(resp => {
            setCredits(resp.data.balance);
        });
    };

    const refreshWinnerBalance = winnerPubkey => {
        if (winnerPubkey !== walletContext?.publicKey?.toBase58()) {
            return;
        }

        getCreditBalance();
    };

    // Called when the user is forced from the room
    const onRemovedFromRoom = removedPlayerWallet => {
        console.log("Player Removed");
    };

    // Alot of these can probably be combined into a signgle object
    // That way we wouldn't have so many darn sets
    // This thing is becoming horrifying
    const gameStateFunctions = {
        setPopRoomClient,
        setPlayers,
        setBalloons,
        setGameState,
        setDarts,
        setPlayerSessionId,
        getCurrentPlayers,
        setBallistas,
        setCredits,
        setWinningPlayer,
        setBettingEndsAt,
        setWinningWallet,
        setBalloonPrice,
        refreshWinnerBalance,
        onRemovedFromRoom,
    };

    const reviewIfProfileExist = () => {
        userService
            .getProfileByWallet()
            .then(res => {
                if (res.data.user.userProfile) {
                    setLoggedIn(true);
                    getCreditBalance();
                } else {
                    setPromptShow(true);
                }
            })
            .catch(err => {
                setPromptShow(true);
            });
    };

    const goToSignup = () => {
        navigate("/signup", { replace: true });
    };

    const markPoppedAnimationRun = balloon => {
        balloon.poppedAnimationRun = true;

        setBalloons(currentBalloons => {
            return {
                ...currentBalloons,
                [balloon.label]: balloon,
            };
        });
    };

    useEffect(() => {
        // Check to see if we need to clear being logged in
        // This logic can be cleaned up
        if (loggedIn && !walletContext?.connected) {
            setLoggedIn(false);
            localStorage.removeItem("pop-access-token");
        }
        if (localStorage.getItem("pop-access-token") && walletContext?.disconnecting) {
            setLoggedIn(false);
            if (!gameStarted) {
                popRoomClient.leave();
            }
            localStorage.removeItem("pop-access-token");
        }

        if (walletContext && walletContext.publicKey) {
            setPubkey(walletContext.publicKey.toBase58());
        }

        // TODO: Move this flow to another file. Cluttering up this file
        // If we're not logged in try to do the login flow
        if (!loggedIn && walletContext?.publicKey) {
            const message = new TextEncoder().encode("pop!012345678901234567890123456789");

            walletContext.signMessage(message).then(signature => {
                authService.login(walletContext.publicKey.toBase58(), bs58.encode(signature)).then(loginResp => {
                    // If successful set jwt in local storage and set logged in
                    if (loginResp.data?.accessToken) {
                        localStorage.setItem("pop-access-token", loginResp.data.accessToken);
                        reviewIfProfileExist();
                    }
                });
            });
        }

        // Connect to the game room and the chat
        // Only if you're logged in (and by logged in all you have to do is select a wallet)
        if (loggedIn) {
            gameClient.getPopGameClient(popRoomKey, gameStateFunctions);
        }

        // This could probably be idempotent too
        if (!popChat && loggedIn) {
            popChat = new PopChat(walletContext?.publicKey);
            popChat.setUpEvents().then(chatRoomClient => {
                logger.debug(`Setting Chat room client`, chatRoomClient);
                setChatRoomClient(chatRoomClient);
                setPopChat(popChat);
            });
        }

        // Handle the winning wallet being set, then clear it
        // TODO: Revisit this
        if (winningWallet) {
            if (pubKey === winningWallet.winnerWallet) {
                setCredits(winningWallet.newCreditBalance);
                setWinningWallet();
            }
        }
    }, [walletContext?.publicKey, popRoomKey, loggedIn, walletContext?.disconnecting, gameState]);

    useEffect(() => {
        const affiliateCode = window.location.pathname.substring(1);
        if (affiliateCode) {
            localStorage.setItem("AffiliateCode", affiliateCode);
        }

        userService
            .getUser()
            .then(res => {})
            .catch(err => {
                walletContext.disconnect();
            });
    }, []);

    useEffect(() => {
        if (gameState === "betting") {
            if (!bettingEndsAt?.value) {
                setGameStarted(false);
                return;
            }

            const now = new Date().getTime();
            const timeUntilGameStarts = bettingEndsAt?.value - now;
            if (timeUntilGameStarts > 0) {
                setGameStarted(true);
            } else {
                setGameStarted(false);
            }
        } else {
            setGameStarted(true);
        }
    }, [gameState, bettingEndsAt]);

    return (
        <>
            <Navbar credits={credits} setCredits={setCredits} walletContext={walletContext} setWalletContext={setWalletContext} />
            <div className="w-100 d-flex flex-row custom-margin">
                <Sidebar setPopRoomKey={setPopRoomKey} roomClient={popRoomClient} setPlayers={setPlayers} sessionId={playerSessionId} gameStarted={gameStarted} />
                <div className="m-auto d-flex flex-column">
                    <Arena
                        players={players}
                        balloons={balloons}
                        ballistas={ballistas}
                        darts={darts}
                        setAnimationRun={markPoppedAnimationRun}
                        gameState={gameState}
                        player={players[playerSessionId]}
                        roomClient={popRoomClient}
                        bettingEndsAt={bettingEndsAt}
                        balloonPrice={balloonPrice}
                        winningPlayer={winningPlayer}
                    />
                    <Interface
                        gameState={gameState}
                        player={players[playerSessionId]}
                        players={players}
                        roomClient={popRoomClient}
                        balloonPrice={balloonPrice}
                        credits={credits}
                        winningPlayer={winningPlayer}
                        bettingEndsAt={bettingEndsAt}
                    />
                </div>
                <ChatBox chatRoomClient={chatRoomClient} messages={messages} />
            </div>

            <Modal show={promptShow} backdrop="static" aria-labelledby="contained-modal-title-vcenter" centered>
                <div className="prompt-container d-flex flex-column align-items-center">
                    <span className="fw-bold text-white">You have to make an account!</span>
                    <button type="button" className="btn w-50 connect-btn text-white text-center" onClick={goToSignup}>
                        OK
                    </button>
                </div>
            </Modal>
        </>
    );
}

export default Home;
