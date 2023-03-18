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
import axios from "axios";
import bs58 from "bs58";
import * as buffer from "buffer";
import PopChat from "../PopChat";
import ChatBox from "../components/ChatBox";

logger.setLevel(logger.levels.DEBUG);

window.Buffer = buffer.Buffer;

function Home() {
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

    setInterval(() => {
        setMessages(popChat?.chatHistory);
        var messageDiv = document.getElementById("messages");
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
        const accessToken = localStorage.getItem("pop-access-token");

        axios
            .get(`${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/api/credits`, {
                headers: { Authorization: `Bearer ${accessToken}` },
            })
            .then(resp => {
                setCredits(resp.data.balance);
            });
    };

    const refreshWinnerBalance = winnerPubkey => {
        if (winnerPubkey !== walletContext?.publicKey) {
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

    useEffect(() => {
        // Check to see if we need to clear being logged in
        // This logic can be cleaned up
        if (loggedIn && !walletContext?.connected) {
            setLoggedIn(false);
            localStorage.removeItem("pop-access-token");
        }
        if (localStorage.getItem("pop-access-token") && walletContext?.disconnecting) {
            setLoggedIn(false);
            popRoomClient.leave();
            localStorage.removeItem("pop-access-token");
        }

        if (walletContext && walletContext.publicKey) {
            setPubkey(walletContext.publicKey.toBase58());
        }

        // TODO: Move this flow to another file. Cluttering up this file
        // If we're not logged in try to do the login flow
        if (!loggedIn && walletContext?.publicKey) {
            // Check if the access token is in localstorage
            const accessToken = localStorage.getItem("pop-access-token");

            if (accessToken) {
                setLoggedIn(true);
                getCreditBalance();
            } else {
                const message = new TextEncoder().encode("pop!012345678901234567890123456789");

                walletContext.signMessage(message).then(signature => {
                    axios
                        .post(`${process.env.REACT_APP_PROTOCOL}://${process.env.REACT_APP_BASE_URL}/api/doLogin`, {
                            publicKey: walletContext.publicKey.toBase58(),
                            signature: bs58.encode(signature),
                        })
                        .then(loginResp => {
                            // If successful set jwt in local storage and set logged in
                            if (loginResp.data?.accessToken) {
                                localStorage.setItem("pop-access-token", loginResp.data.accessToken);
                                setLoggedIn(true);
                                getCreditBalance();
                            }
                        });
                });
            }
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

    const markPoppedAnimationRun = balloon => {
        balloon.poppedAnimationRun = true;

        setBalloons(currentBalloons => {
            return {
                ...currentBalloons,
                [balloon.label]: balloon,
            };
        });
    };

    return (
        <>
            <Navbar credits={credits} setCredits={setCredits} walletContext={walletContext} setWalletContext={setWalletContext} />
            <div className="w-100 d-flex flex-row custom-margin">
                <Sidebar setPopRoomKey={setPopRoomKey} roomClient={popRoomClient} setPlayers={setPlayers} sessionId={playerSessionId} />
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
        </>
    );
}

export default Home;
