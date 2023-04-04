import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import logger from "loglevel";
import { setGameStarted, setPopRoomKey } from "../store/slices/appSlice";
import { setCredits } from "../store/slices/accountSlice";
import gameClient from "../utils/getPopGameClient";
import PopChat from "../utils/PopChat";
import MainLayout from "../layouts/MainLayout";
import Sidebar from "../components/Sidebar/Sidebar";
import Arena from "../components/Arena/Arena";
import Interface from "../components/Interface";
import ChatBox from "../components/ChatBox";
import "bootstrap/dist/css/bootstrap.min.css";
import "../App.css";

export default function Room() {
    const { roomKey } = useParams();
    const dispatch = useDispatch();
    const wallet = useSelector(state => state.account.wallet);
    const loggedIn = useSelector(state => state.account.loggedIn);
    const gameState = useSelector(state => state.app.gameState);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const bettingEndsAt = useSelector(state => state.app.bettingEndsAt);
    const winningWallet = useSelector(state => state.app.winningWallet);

    const [chatRoomClient, setChatRoomClient] = useState();
    const [popChat, setPopChat] = useState();
    const [messages, setMessages] = useState([]);
    const [chatHistory, setChatHistory] = useState([]);

    useEffect(() => {
        if (!popRoomKey) {
            dispatch(setPopRoomKey(roomKey));
        }
    }, []);

    useEffect(() => {
        setMessages(popChat?.chatHistory);
    }, [chatHistory]);

    useEffect(() => {
        // Connect to the game room and the chat
        // Only if you're logged in (and by logged in all you have to do is select a wallet)
        if (loggedIn) {
            gameClient.getPopGameClient(popRoomKey, dispatch);
        }

        // This could probably be idempotent too
        if (!popChat && loggedIn) {
            const newPopChat = new PopChat(wallet?.publicKey);
            newPopChat.setUpEvents(setChatHistory).then(chatRoomClient => {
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

                <div className="m-auto d-flex flex-column pe-xxl-124">
                    <Arena />

                    <Interface />
                </div>

                <ChatBox chatRoomClient={chatRoomClient} messages={messages} />
            </div>
        </MainLayout>
    );
}
