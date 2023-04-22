import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setPopRoomKey } from "../../store/slices/appSlice";
import { MAX_PLAYERS_PER_ROOM } from "../../data/constants";
import "./sidebar.css";

export default function Sidebar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const rooms = useSelector(state => state.app.rooms);

    const handleSelectRoom = key => {
        if (popRoomKey === key) return;

        popRoomClient?.leave();
        dispatch(setPopRoomKey(key));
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
                            <div className={`room-players ${rooms[key].players >= MAX_PLAYERS_PER_ROOM ? "room-full" : ""}`}>
                                ({rooms[key].players}/{MAX_PLAYERS_PER_ROOM})
                            </div>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
