import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useParams } from "react-router-dom";
import { setGameStarted, setPopRoomKey } from "../../store/slices/appSlice";
import { setCredits } from "../../store/slices/accountSlice";
import PopChat from "../../utils/PopChat";
import MainLayout from "../../layouts/MainLayout";
import { Arena, ChatBox, Sidebar } from "../../components";
import "./room.css";

export default function Room() {
    const { roomKey } = useParams();
    const dispatch = useDispatch();
    const wallet = useSelector(state => state.account.wallet);
    const loggedIn = useSelector(state => state.account.loggedIn);
    const gameState = useSelector(state => state.app.gameState);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const bettingEndsAt = useSelector(state => state.app.bettingEndsAt);
    const winningWallet = useSelector(state => state.app.winningWallet);

    //chat moved to arena 
    
    // const [chatRoomClient, setChatRoomClient] = useState();
    // const [popChat, setPopChat] = useState();
    // const [messages, setMessages] = useState([]);
    // const [chatHistory, setChatHistory] = useState([]);

    useEffect(() => {
        if (popRoomKey !== roomKey) {
            dispatch(setPopRoomKey(roomKey));
        }
    }, []);

    // useEffect(() => {
    //     setMessages(popChat?.chatHistory);
    // }, [chatHistory]);

    useEffect(() => {
        // This could probably be idempotent too
        // if (!popChat && loggedIn) {
        //     const newPopChat = new PopChat(wallet?.publicKey);
        //     newPopChat.setUpEvents(setChatHistory).then(chatRoomClient => {
        //         setChatRoomClient(chatRoomClient);
        //         setPopChat(newPopChat);
        //     });
        // }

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

            const timeUntilGameStarts = bettingEndsAt?.value - new Date().getTime();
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
            <div className="room-container">
                <div className="room-view">
                    <Sidebar />

                    <Arena />
                </div>

                {/* <ChatBox chatRoomClient={chatRoomClient} messages={messages} /> */}
            </div>
        </MainLayout>
    );
}
