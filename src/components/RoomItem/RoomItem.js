import { MAX_PLAYERS_PER_ROOM } from "../../data/constants";
import "./roomitem.css";

export default function RoomItem({ color, amount, players, clickFunc }) {
    return (
        <div className="room-item" onClick={clickFunc}>
            <div className={`room-img ${color}`}></div>
            <div className="room-amount">{amount} SOL</div>
            <div className={`room-players ${players >= MAX_PLAYERS_PER_ROOM ? "room-full" : ""}`}>
                ({players}/{MAX_PLAYERS_PER_ROOM})
            </div>
        </div>
    );
}
