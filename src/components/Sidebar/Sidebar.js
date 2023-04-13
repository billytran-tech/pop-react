import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removePlayer, setPopRoomKey } from "../../store/slices/appSlice";
import { roomMaxClients } from "../../utils/getPopGameClient";
import "./sidebar.css";

export default function Sidebar({ setPromptShow, setContent }) {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const sessionId = useSelector(state => state.account.sessionId);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const players = useSelector(state => state.app.players);
    const gameStarted = useSelector(state => state.app.gameStarted);
    const rooms = useSelector(state => state.app.rooms);
    const player = players[sessionId];

    const handleSelectRoom = key => {
        if (popRoomKey === key) return;
        if (gameStarted && player?.startingBalloons) {
            console.log("Already playing game");
            setContent("Please wait until game ends");
            setPromptShow(true);
            return;
        }

        popRoomClient?.leave();
        dispatch(setPopRoomKey(key));
        dispatch(removePlayer(sessionId));
        navigate(`/room/${key}`);
    };

    return (
        <div className="game-tabs">
            <ul className="game-tabs-items">
                {Object.keys(rooms).map(key => {
                    return (
                        <li
                            key={key}
                            className={popRoomKey === key ? `game-tab-active` : `game-tab`}
                            onClick={() => {
                                handleSelectRoom(key);
                            }}
                        >
                            <div className={`image-div ${rooms[key].color}`}></div>
                            <div className="room-amount">{rooms[key].amount} SOL</div>
                            <div className={`room-players ${rooms[key].players >= roomMaxClients ? "room-full" : ""}`}>
                                ({rooms[key].players}/{roomMaxClients})
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
