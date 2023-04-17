import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

import { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import logger from "loglevel";
import * as buffer from "buffer";
import bs58 from "bs58";
import { Modal } from "react-bootstrap";
import { WalletProvider, ConnectionProvider, useWallet } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { setLoggedIn, setCredits, setWallet } from "./store/slices/accountSlice";
import { setMusicVolume, setSoundVolume, updateRoom } from "./store/slices/appSlice";
import authService from "./services/auth.service";
import creditService from "./services/credit.service";
import userService from "./services/user.service";
import { Home, Room, SignUp } from "./pages";
import gameClientObject from "./utils/getPopGameClient";
import { gamblingAudio } from "./data/audios";

logger.setLevel(logger.levels.DEBUG);

window.Buffer = buffer.Buffer;

const bestWidth = 1024;
const bestHeight = 1180;

function useWindowSize() {
    const [size, setSize] = useState([0, 0]);
    useLayoutEffect(() => {
        function updateSize() {
            setSize([window.innerWidth, window.innerHeight]);
        }
        window.addEventListener("resize", updateSize);
        updateSize();
        return () => window.removeEventListener("resize", updateSize);
    }, []);
    return size;
}

function App() {
    const appRef = useRef();
    const dispatch = useDispatch();
    const { disconnect } = useWallet();
    const [width, height] = useWindowSize();
    const searchParams = new URLSearchParams(document.location.search);

    const musicVolume = useSelector(state => state.app.musicVolume);
    const wallet = useSelector(state => state.account.wallet);
    const loggedIn = useSelector(state => state.account.loggedIn);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const gameStarted = useSelector(state => state.app.gameStarted);
    const rooms = useSelector(state => state.app.rooms);

    const [isPlayed, setIsPlayed] = useState(false);
    const [promptShow, setPromptShow] = useState(false);
    const [ratio, setRatio] = useState();

    const network = WalletAdapterNetwork.Mainnet;
    const endpoint = process.env.REACT_APP_ENDPOINT;
    const wallets = useMemo(() => [new PhantomWalletAdapter(), new SolflareWalletAdapter({ network })], [network]);

    useEffect(() => {
        const musicVal = localStorage.getItem("MusicVolume");
        if (musicVal) {
            dispatch(setMusicVolume(Number(musicVal)));
        }
        const soundVal = localStorage.getItem("SoundVolume");
        if (soundVal) {
            dispatch(setSoundVolume(Number(soundVal)));
        }
    }, []);

    useEffect(() => {
        const wRatio = window.innerWidth / bestWidth;
        const hRatio = window.innerHeight / bestHeight;
        setRatio(wRatio <= hRatio ? wRatio : hRatio);
    }, [width, height]);

    useEffect(() => {
        appRef.current.addEventListener("click", playGamblingAudio);
    }, [appRef]);

    useEffect(() => {
        appRef.current.setAttribute("music-volume", musicVolume);
        gamblingAudio.volume = musicVolume / 100;
    }, [musicVolume]);

    const playGamblingAudio = () => {
        if (isPlayed) return;

        gamblingAudio.volume = appRef.current.getAttribute("music-volume") / 100;
        gamblingAudio.loop = true;
        const gamblingAudioPromise = gamblingAudio.play();
        if (gamblingAudioPromise) {
            gamblingAudioPromise.catch(e => {}).then(() => {});
        }

        setIsPlayed(true);
    };

    useEffect(() => {
        // Check to see if we need to clear being logged in
        // This logic can be cleaned up
        if (loggedIn && !wallet?.connected) {
            dispatch(setLoggedIn(false));
            localStorage.removeItem("pop-access-token");
        }

        if (!loggedIn && wallet?.publicKey) {
            const message = new TextEncoder().encode("pop!012345678901234567890123456789");

            wallet.signMessage(message).then(signature => {
                authService.login(wallet.publicKey.toBase58(), bs58.encode(signature)).then(loginResp => {
                    // If successful set jwt in local storage and set logged in
                    if (loginResp.data?.accessToken) {
                        localStorage.setItem("pop-access-token", loginResp.data.accessToken);

                        userService
                            .getUserByWallet(wallet?.publicKey.toBase58())
                            .then(res => {
                                if (res.data.user.userProfile) {
                                    dispatch(setLoggedIn(true));

                                    creditService.getCreditBalance(wallet.publicKey.toBase58()).then(resp => {
                                        dispatch(setCredits(resp.data.balance));
                                    });
                                } else {
                                    setPromptShow(true);
                                }
                            })
                            .catch(err => {
                                setPromptShow(true);
                            });
                    }
                });
            });
        }
    }, [wallet?.publicKey, loggedIn]);

    useEffect(() => {
        if (localStorage.getItem("pop-access-token") && wallet?.disconnecting) {
            dispatch(setLoggedIn(false));
            dispatch(
                setWallet({
                    publicKey: "",
                    signMessage: "",
                    signTransaction: "",
                    connected: false,
                    connecting: false,
                    disconnecting: false,
                }),
            );
            if (!gameStarted && popRoomClient) {
                popRoomClient.leave();
            }
            localStorage.removeItem("pop-access-token");
            setTimeout(() => {
                window.location.href = "/";
            }, 500);
        }
    }, [wallet?.disconnecting]);

    useEffect(() => {
        const affiliateCode = searchParams.get("affiliate");
        if (affiliateCode) {
            sessionStorage.setItem("AffiliateCode", affiliateCode);
        }

        if (!loggedIn) return;

        userService
            .getUserByWallet(wallet.publicKey.toBase58())
            .then(res => {})
            .catch(err => {
                if (wallet) {
                    disconnect();
                }
            });
    }, [wallet?.connected]);

    useEffect(() => {
        if (!loggedIn) return;

        const gameClient = gameClientObject.getGameClient();
        const accessToken = localStorage.getItem("pop-access-token");

        Object.keys(rooms).forEach(currentRoomKey => {
            gameClient
                .joinOrCreate(currentRoomKey, { accessToken, role: "visitor" })
                .then(room => {
                    const currentRoom = Object.assign({}, rooms[currentRoomKey]);
                    currentRoom.players = room.state.players.$items.size;
                    dispatch(updateRoom({ key: currentRoomKey, value: currentRoom }));

                    room.state.players.onAdd = function (player, sessionId) {
                        console.log(`Player ${player?.wallet}::${sessionId} joined.`);
                        const thisRoom = Object.assign({}, rooms[currentRoomKey]);
                        thisRoom.players = room.state.players.size;
                        dispatch(updateRoom({ key: currentRoomKey, value: thisRoom }));
                    };

                    room.state.players.onRemove = function (player, sessionId) {
                        console.log(`Player ${player?.wallet}::${sessionId} left.`);
                        const thisRoom = Object.assign({}, rooms[currentRoomKey]);
                        thisRoom.players = room.state.players.size;
                        dispatch(updateRoom({ key: currentRoomKey, value: thisRoom }));
                    };
                })
                .catch(err => {});
        });
    }, [loggedIn]);

    return (
        <ConnectionProvider endpoint={endpoint}>
            <WalletProvider wallets={wallets} autoConnect>
                <WalletModalProvider>
                    <style>
                        {`#arena {
                                zoom: ${ratio}
                            }`}
                    </style>

                    <div className="App" ref={appRef}>
                        <BrowserRouter>
                            <Routes>
                                <Route path="/" element={<Home />} />
                                <Route path="/signup" element={<SignUp />} />
                                <Route path="/room/:roomKey" element={<Room />} />
                                <Route path="/*" element={<Home />} />
                            </Routes>
                        </BrowserRouter>
                    </div>

                    <Modal show={promptShow} backdrop="static" aria-labelledby="contained-modal-title-vcenter" centered>
                        <div className="prompt-container d-flex flex-column align-items-center">
                            <span className="fw-bold text-white">You have to make an account!</span>
                            <button
                                type="button"
                                className="btn w-50 connect-btn text-white text-center"
                                onClick={() => {
                                    window.location.href = "/signup";
                                }}
                            >
                                OK
                            </button>
                        </div>
                    </Modal>
                </WalletModalProvider>
            </WalletProvider>
        </ConnectionProvider>
    );
}

export default App;
