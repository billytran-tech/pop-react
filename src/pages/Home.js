import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { removePlayer, setGameStarted, setPlayers, setPopRoomKey } from "../store/slices/appSlice";
import MainLayout from "../layouts/MainLayout";
import RoomItem from "../components/RoomItem/RoomItem";
import Ballista from "../components/Ballista";
import gameClientObject from "../utils/getPopGameClient";
import "../assets/styles/home.css";

export default function Home() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const sessionId = useSelector(state => state.account.sessionId);
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const rooms = useSelector(state => state.app.rooms);

    const [board, setBoard] = useState();
    const [windowSize, setWindowSize] = useState();

    useEffect(() => {
        popRoomClient?.leave();
        dispatch(setPlayers({}));
        dispatch(setPopRoomKey(""));
        dispatch(setGameStarted(false));
        gameClientObject.popRoom = undefined;
    }, []);

    useEffect(() => {
        if (!board) {
            const temp = document.getElementById("panel");
            setBoard(temp);
        }

        window.onresize = () => {
            setWindowSize(`${window.innerWidth}x${window.innerHeight}`);
        };
    }, [windowSize]);

    const handleSelectRoom = key => {
        popRoomClient?.leave();
        dispatch(removePlayer(sessionId));
        dispatch(setPopRoomKey(key));
        gameClientObject.popRoom = undefined;
        navigate(`/room/${key}`);
    };

    return (
        <MainLayout>
            <div className="room-items" id="panel">
                {Object.keys(rooms).map(key => {
                    return (
                        <RoomItem
                            key={key}
                            color={rooms[key].color}
                            amount={rooms[key].amount}
                            players={rooms[key].players}
                            clickFunc={() => {
                                handleSelectRoom(key);
                            }}
                        />
                    );
                })}

                <div className="">
                    <Ballista id={"ballista-top-left"} rotate={135} className={"position-absolute top-0 start-0"} />
                    <Ballista id={"ballista-top-right"} rotate={225} className={"position-absolute top-0 end-0"} />
                    <Ballista
                        id={"ballista-bottom-left"}
                        top={board?.getBoundingClientRect().bottom - 120}
                        left={board?.getBoundingClientRect().left + 9}
                        rotate={45}
                        className={"position-absolute bottom-0 start-0"}
                    />
                    <Ballista
                        id={"ballista-bottom-right"}
                        top={board?.getBoundingClientRect().bottom - 120}
                        left={board?.getBoundingClientRect().right - 60}
                        rotate={315}
                        className={"position-absolute bottom-0 end-0"}
                    />
                </div>
            </div>
        </MainLayout>
    );
}
