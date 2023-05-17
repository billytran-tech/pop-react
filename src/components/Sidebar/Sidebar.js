import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect } from "react";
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

    const [sortedRooms, setSortedRooms] = useState();

    const handleSelectRoom = key => {
        if (popRoomKey === key) return;

        popRoomClient?.leave();
        dispatch(setPopRoomKey(key));
        navigate(`/room/${key}`);
    };

    useEffect(() => {
        if (rooms) {
            const roomsTemp = {};
            Object.keys(rooms)
                .sort(function(a, b) {
                    return rooms[a].amount - rooms[b].amount;
                })
                .forEach(function(key) {
                    roomsTemp[key] = rooms[key];
                });
            setSortedRooms(roomsTemp)
        }
    }, [rooms])

    return (
        <div className="game-tabs">
            <ul className="game-tabs-items">
                {sortedRooms ? Object.keys(sortedRooms).map(key => {
                    return (
                        <li
                            key={key}
                            className={popRoomKey === key ? `game-tab-active` : `game-tab`}
                            onClick={() => {
                                handleSelectRoom(key);
                            }}
                        >
                            <div className={`image-div ${sortedRooms[key].color}`}></div>
                            <div className="room-amount">{sortedRooms[key].amount} SOL</div>
                            <div className={`room-players ${sortedRooms[key].players >= MAX_PLAYERS_PER_ROOM ? "room-full" : ""}`}>
                                ({sortedRooms[key].players}/{MAX_PLAYERS_PER_ROOM})
                            </div>
                        </li>
                    );
                }): <></>}
            </ul>
        </div>
    );
}
