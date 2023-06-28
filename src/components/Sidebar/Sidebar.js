import { useSelector, useDispatch } from "react-redux";
import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { setPopRoomKey } from "../../store/slices/appSlice";
import { MAX_PLAYERS_PER_ROOM } from "../../data/constants";
import "./sidebar.css";

import { ThemeContext } from '../contexts/ThemeContext';

export default function Sidebar() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const popRoomKey = useSelector(state => state.app.popRoomKey);
    const rooms = useSelector(state => state.app.rooms);

    const { theme } = useContext(ThemeContext);

    const [sortedRooms, setSortedRooms] = useState();

    const handleSelectRoom = key => {
        if (popRoomKey === key) return;

        popRoomClient?.leave();
        dispatch(setPopRoomKey(key));
        navigate(`/room/${key}`);
    };

    // useEffect(() => {
    //     if (rooms) {
    //         const roomsTemp = {};
    //         Object.keys(rooms)
    //             .sort(function(a, b) {
    //                 return rooms[a].amount - rooms[b].amount;
    //             })
    //             .forEach(function(key) {
    //                 roomsTemp[key] = rooms[key];
    //             });
    //         setSortedRooms(roomsTemp)
    //     }
    // }, [rooms])

    useEffect(() => {
        if (rooms) {
            const roomsTemp = {};
            Object.keys(rooms)
                .sort(function(a, b) {
                    return rooms[a].amount - rooms[b].amount;
                })
                .slice(0, -3)  // Exclude the last 3 rooms these have to be removed via admin pannel once snowy comes back
                .forEach(function(key) {
                    roomsTemp[key] = rooms[key];
                });
            setSortedRooms(roomsTemp)
        }
    }, [rooms])

    return (
        <div className={`game-tabs ${theme}`}>
            <div className={`header ${theme}`}>Lobbies</div>
            <ul className="game-tabs-items">
                {sortedRooms ? Object.keys(sortedRooms).map(key => {
                    return (
                        <li
                            key={key}
                            className={`game-tab ${popRoomKey === key ? "game-tab-active" : ""} color-${sortedRooms[key].color} ${theme}`}
                            onClick={() => {
                                handleSelectRoom(key);
                            }}
                        >
                            <div className={`image-div ${sortedRooms[key].color}`}></div>
                            <div className="room-info">
                                <div className="room-amount">Betting - {sortedRooms[key].amount} SOL min</div>
                                <div className={`room-players ${sortedRooms[key].players >= MAX_PLAYERS_PER_ROOM ? "room-full" : ""}`}>
                                   Players - {sortedRooms[key].players}/{MAX_PLAYERS_PER_ROOM}
                                </div>
                            </div>
                        </li>
                    );
                }): <></>}
            </ul>
        </div>
    );
}
