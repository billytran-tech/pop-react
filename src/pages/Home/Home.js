import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setPopRoomKey } from "../../store/slices/appSlice";
import MainLayout from "../../layouts/MainLayout";
import { Ballista, RoomItem } from "../../components";
import "./home.css";

export default function Home() {
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const popRoomClient = useSelector(state => state.app.popRoomClient);
    const rooms = useSelector(state => state.app.rooms);

    const [board, setBoard] = useState();
    const [windowSize, setWindowSize] = useState();
    const [sortedRooms, setSortedRooms] = useState();

    useEffect(() => {
        popRoomClient?.leave();
        dispatch(setPopRoomKey(""));
    }, []);

    useEffect(() => {
        if (rooms) {
            const roomsTemp = {};
            Object.keys(rooms)
                .sort(function (a, b) {
                    return rooms[a].amount - rooms[b].amount;
                })
                .forEach(function (key) {
                    roomsTemp[key] = rooms[key];
                });
            setSortedRooms(roomsTemp);
        }
    }, [rooms]);

    // useEffect(() => {
    //     if (rooms) {
    //         const roomsTemp = {};
    //         Object.keys(rooms)
    //             .sort(function(a, b) {
    //                 return rooms[a].amount - rooms[b].amount;
    //             })
    //             .slice(0, -3)  // Exclude the last 3 rooms these have to be removed via admin pannel once snowy comes back
    //             .forEach(function(key) {
    //                 roomsTemp[key] = rooms[key];
    //             });
    //         setSortedRooms(roomsTemp)
    //     }
    // }, [rooms])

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
        dispatch(setPopRoomKey(key));
        navigate(`/room/${key}`);
    };

    return (
        <MainLayout>
            <div className="room-items" id="panel">
                {sortedRooms ? (
                    Object.keys(sortedRooms).map(key => {
                        return (
                            <RoomItem
                                key={key}
                                color={sortedRooms[key].color}
                                amount={sortedRooms[key].amount}
                                players={sortedRooms[key].players}
                                clickFunc={() => {
                                    handleSelectRoom(key);
                                }}
                            />
                        );
                    })
                ) : (
                    <></>
                )}

                <div className="ballista-items">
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
