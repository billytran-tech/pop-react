import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

import { useState, useEffect, useMemo, useRef, useLayoutEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import * as buffer from "buffer";
import bs58 from "bs58";
import { Modal } from "react-bootstrap";
import { WalletProvider, ConnectionProvider, useWallet } from "@solana/wallet-adapter-react";
import { WalletAdapterNetwork } from "@solana/wallet-adapter-base";
import { WalletModalProvider } from "@solana/wallet-adapter-react-ui";
import { PhantomWalletAdapter } from "@solana/wallet-adapter-phantom";
import { SolflareWalletAdapter } from "@solana/wallet-adapter-solflare";
import { setLoggedIn, setCredits, setWallet, setConfig, setUser, setProgram } from "./store/slices/accountSlice";
import { setMusicVolume, setSoundVolume, updateRoom, addRoom } from "./store/slices/appSlice";
import authService from "./services/auth.service";
import { Home, Room, SignUp } from "./pages";
import { gameClient } from "./data/constants";
import { gamblingAudio } from "./data/audios";
import * as anchor from "@coral-xyz/anchor";
import { getUserByAuthority, parseUser, initPopProgram, getConfig, parseConfig } from "./integration/pop-integration";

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
    const program = useSelector(state => state.account.program);
    const config = useSelector(state => state.account.config);
    const user = useSelector(state => state.account.user);

    const [isPlayed, setIsPlayed] = useState(false);
    const [promptShow, setPromptShow] = useState(false);
    const [ratio, setRatio] = useState();

    const network = WalletAdapterNetwork.Mainnet;
    const endpoint = process.env.REACT_APP_ENDPOINT;
    const connection = new anchor.web3.Connection(endpoint, { commitment: "confirmed" });
    const programId = new anchor.web3.PublicKey(process.env.REACT_APP_POP_PROGRAM);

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
        if (loggedIn && !wallet.connected) {
            dispatch(setLoggedIn(false));
            localStorage.removeItem("pop-access-token");
        }

        if (!loggedIn && wallet.publicKey) {
            const message = new TextEncoder().encode("pop!012345678901234567890123456789");

            wallet.signMessage(message).then(signature => {
                authService.login(wallet.publicKey.toBase58(), bs58.encode(signature)).then(loginResp => {
                    // If successful set jwt in local storage and set logged in
                    if (loginResp.data?.accessToken) {
                        localStorage.setItem("pop-access-token", loginResp.data.accessToken);
                        const popProgram = initPopProgram(connection, wallet, programId);
                        dispatch(setProgram(popProgram));
                        getConfig(popProgram).then(configRes => {
                            console.log(parseConfig(configRes));
                            if (configRes) {
                                configRes.rooms = configRes.rooms.sort((a, b) => {
                                    if (a.balloonPrice > b.balloonPrice) return 1;
                                    else if (a.balloonPrice < b.balloonPrice) return -1;
                                    else return 0;
                                });
                                console.log(parseConfig(configRes));
                                dispatch(setConfig(parseConfig(configRes)));
                                getUserByAuthority(wallet.publicKey, popProgram).then(userRes => {
                                    if (userRes) {
                                        dispatch(setUser(parseUser(userRes)));
                                        dispatch(setLoggedIn(true));
                                    } else {
                                        dispatch(setLoggedIn(false));
                                        setPromptShow(true);
                                    }
                                });
                            }
                        });
                    }
                });
            });
        }
    }, [wallet.publicKey, loggedIn]);

    useEffect(() => {
        if (localStorage.getItem("pop-access-token") && wallet.disconnecting) {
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
            dispatch(setProgram(undefined));
            dispatch(
                setConfig({
                    authority: "",
                    rooms: [],
                    treasury: "",
                    balance: 0,
                    feePercent: 0,
                    referredPercent: 0,
                    createdAt: new Date(),
                    updatedAt: new Date(),
                }),
            );
            dispatch(
                setUser({
                    authority: "",
                    referrer: "",
                    balance: 0,
                    solWagered: 0,
                    balloonsBought: 0,
                    wonGames: 0,
                    solWon: 0,
                    name: "",
                    discord: "",
                    twitter: "",
                    createdAt: new Date(),
                    updatedAt: new Date(),
                }),
            );
            if (!gameStarted) {
                popRoomClient?.leave();
            }
            localStorage.removeItem("pop-access-token");
            setTimeout(() => {
                window.location.href = "/";
            }, 500);
        }
    }, [wallet.disconnecting]);

    useEffect(() => {
        const affiliateCode = searchParams.get("affiliate");
        if (affiliateCode) {
            sessionStorage.setItem("AffiliateCode", affiliateCode);
        }

        if (!loggedIn) return;
        if (!wallet?.publicKey) disconnect();
    }, [wallet.connected]);

    useEffect(() => {
        if (!loggedIn || !program || config.authority === "") return;
        console.log(config.rooms);
        const accessToken = localStorage.getItem("pop-access-token");
        config.rooms.forEach(curRoom => {
            gameClient
                .joinOrCreate(curRoom.roomName, { accessToken, role: "visitor" })
                .then(room => {
                    console.log(room);
                    const currentRoom = { color: curRoom.color, amount: curRoom.balloonPrice, players: 0 };
                    currentRoom.players = room.state.players.$items.size;

                    dispatch(addRoom({ key: curRoom.roomName, value: currentRoom }));

                    room.state.players.onAdd = function (player, sessionId) {
                        const thisRoom = { color: curRoom.color, amount: curRoom.balloonPrice, players: room.state.players.size };
                        dispatch(updateRoom({ key: curRoom.roomName, value: thisRoom }));
                    };

                    room.state.players.onRemove = function (player, sessionId) {
                        const thisRoom = { color: curRoom.color, amount: curRoom.balloonPrice, players: room.state.players.size };
                        dispatch(updateRoom({ key: curRoom.roomName, value: thisRoom }));
                    };
                })
                .catch(err => {
                    console.log(err);
                });
        });
    }, [loggedIn, config]);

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
                                className="btn-ok"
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
