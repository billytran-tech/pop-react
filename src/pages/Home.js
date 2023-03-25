import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { Modal } from "react-bootstrap";
import bs58 from "bs58";
import logger from "loglevel";
import { setGameStarted } from "../store/slices/appSlice";
import { setLoggedIn, setCredits } from "../store/slices/accountSlice";
import authService from "../services/auth.service";
import creditService from "../services/credit.service";
import userService from "../services/user.service";
import gameClient from "../utils/getPopGameClient";
import PopChat from "../utils/PopChat";
import MainLayout from "../layouts/MainLayout";
import Sidebar from "../components/Sidebar";
import Arena from "../components/Arena";
import Interface from "../components/Interface";
import ChatBox from "../components/ChatBox";
import { gamblingAudio } from "../data/audios";
import "bootstrap/dist/css/bootstrap.min.css";
import "../App.css";

export default function Home() {
    const navigate = useNavigate();

    const dispatch = useDispatch();
    const wallet = useSelector(state => state.account.wallet);
    const loggedIn = useSelector(state => state.account.loggedIn);
    const gameState = useSelector(state => state.app.gameState);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const bettingEndsAt = useSelector(state => state.app.bettingEndsAt);
    const gameStarted = useSelector(state => state.app.gameStarted);
    const winningWallet = useSelector(state => state.app.winningWallet);

    const [chatRoomClient, setChatRoomClient] = useState();
    const [popChat, setPopChat] = useState();
    const [messages, setMessages] = useState([]);
    const [promptShow, setPromptShow] = useState(false);

    setInterval(() => {
        setMessages(popChat?.chatHistory);
        var messageDiv = document.getElementById("messages");
        if (!messageDiv) return;
        messageDiv.scrollTop = messageDiv.scrollHeight;
    }, 2000);

    useEffect(() => {
        gamblingAudio.addEventListener(
            "ended",
            () => {
                gamblingAudio.play();
            },
            false,
        );
        gamblingAudio.loop = true;
        const gamblingAudioPromise = gamblingAudio.play();
        if (gamblingAudioPromise) {
            gamblingAudioPromise.catch(e => {}).then(() => {});
        }
    }, []);

    useEffect(() => {
        // Check to see if we need to clear being logged in
        // This logic can be cleaned up
        if (loggedIn && !wallet?.connected) {
            dispatch(setLoggedIn(false));
            localStorage.removeItem("pop-access-token");
        }
        if (localStorage.getItem("pop-access-token") && wallet?.disconnecting) {
            dispatch(setLoggedIn(false));
            if (!gameStarted) {
                popRoomClient.leave();
            }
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
                            .getProfileByWallet()
                            .then(res => {
                                if (res.data.user.userProfile) {
                                    dispatch(setLoggedIn(true));

                                    creditService.getCreditBalance().then(resp => {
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

        // Connect to the game room and the chat
        // Only if you're logged in (and by logged in all you have to do is select a wallet)
        if (loggedIn) {
            gameClient.getPopGameClient(dispatch);
        }

        // This could probably be idempotent too
        if (!popChat && loggedIn) {
            const newPopChat = new PopChat(wallet?.publicKey);
            newPopChat.setUpEvents().then(chatRoomClient => {
                logger.debug(`Setting Chat room client`, chatRoomClient);
                setChatRoomClient(chatRoomClient);
                setPopChat(newPopChat);
            });
        }

        // Handle the winning wallet being set, then clear it
        // TODO: Revisit this
        if (winningWallet) {
            if (wallet.publicKey === winningWallet.winnerWallet) {
                dispatch(setCredits(winningWallet.newCreditBalance));
            }
        }
    }, [wallet?.publicKey, popRoomKey, loggedIn, wallet?.disconnecting, gameState]);

    useEffect(() => {
        const affiliateCode = window.location.pathname.substring(1);
        if (affiliateCode) {
            localStorage.setItem("AffiliateCode", affiliateCode);
        }

        if (!loggedIn) return;
        console.log("loggedIn", loggedIn);
        userService
            .getUser()
            .then(res => {})
            .catch(err => {
                if (wallet) {
                    wallet.disconnect();
                }
            });
    }, [wallet?.connected]);

    useEffect(() => {
        if (gameState === "betting") {
            if (!bettingEndsAt?.value) {
                dispatch(setGameStarted(false));
                return;
            }

            const now = new Date().getTime();
            const timeUntilGameStarts = bettingEndsAt?.value - now;
            if (timeUntilGameStarts > 0) {
                dispatch(setGameStarted(true));
            } else {
                dispatch(setGameStarted(false));
            }
        } else {
            dispatch(setGameStarted(true));
        }
    }, [gameState, bettingEndsAt]);

    return (
        <MainLayout>
            <div className="w-100 d-flex flex-row custom-margin">
                <Sidebar />

                <div className="m-auto d-flex flex-column">
                    <Arena />

                    <Interface />
                </div>

                <ChatBox chatRoomClient={chatRoomClient} messages={messages} />
            </div>

            <Modal show={promptShow} backdrop="static" aria-labelledby="contained-modal-title-vcenter" centered>
                <div className="prompt-container d-flex flex-column align-items-center">
                    <span className="fw-bold text-white">You have to make an account!</span>
                    <button type="button" className="btn w-50 connect-btn text-white text-center" onClick={() => navigate("/signup", { replace: true })}>
                        OK
                    </button>
                </div>
            </Modal>
        </MainLayout>
    );
}
