import "../assets/styles/gametabs.css";
import { useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { removePlayer, setPopRoomKey } from "../store/slices/appSlice";

function GameTabs() {
    const dispatch = useDispatch();
    const sessionId = useSelector(state => state.account.sessionId);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const gameStarted = useSelector(state => state.app.gameStarted);
    const [accountItem, setAccountItem] = useState(1);

    return (
        <div className="game-tabs">
            <ul className="game-tabs-items">
                <li
                    className={accountItem === 1 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 1 || gameStarted) return;
                        setAccountItem(1);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_0_1a"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div yellow"></div>
                    <p>0.1 SOL</p>
                </li>
                <li
                    className={accountItem === 2 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 2 || gameStarted) return;
                        setAccountItem(2);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_0_1b"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div blue"></div>
                    <p>0.1 SOL</p>
                </li>
                <li
                    className={accountItem === 3 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 3 || gameStarted) return;
                        setAccountItem(3);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_0_25a"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div pink"></div>
                    <p>0.25 SOL</p>
                </li>
                <li
                    className={accountItem === 4 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 4 || gameStarted) return;
                        setAccountItem(4);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_0_25b"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div purple"></div>
                    <p>0.25 SOL</p>
                </li>
                <li
                    className={accountItem === 5 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 5 || gameStarted) return;
                        setAccountItem(5);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_0_5"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div red"></div>
                    <p>0.5 SOL</p>
                </li>
                <li
                    className={accountItem === 6 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 6 || gameStarted) return;
                        setAccountItem(6);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_1_0"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div robot"></div>
                    <p>1.0 SOL</p>
                </li>
                <li
                    className={accountItem === 7 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 7 || gameStarted) return;
                        setAccountItem(7);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_2_0"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div gradient"></div>
                    <p>2.0 SOL</p>
                </li>
                <li
                    className={accountItem === 8 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 8 || gameStarted) return;
                        setAccountItem(8);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_5_0"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div solana"></div>
                    <p>5.0 SOL</p>
                </li>
                <li
                    className={accountItem === 9 ? `game-tab-active` : `game-tab`}
                    onClick={() => {
                        if (accountItem === 9 || gameStarted) return;
                        setAccountItem(9);
                        popRoomClient?.leave();
                        dispatch(setPopRoomKey("pop_10_0"));
                        dispatch(removePlayer(sessionId));
                    }}
                >
                    <div className="image-div yellow"></div>
                    <p>10.0 SOL</p>
                </li>
            </ul>
        </div>
    );
}

export default GameTabs;
