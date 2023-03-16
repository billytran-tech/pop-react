import "../assets/styles/sidebar.css";
import GameTabs from "./GameTabs";

function Sidebar({ setPopRoomKey, roomClient, setPlayers, sessionId }) {
    return (
        <>
            <GameTabs setPopRoomKey={setPopRoomKey} roomClient={roomClient} setPlayers={setPlayers} sessionId={sessionId} />
        </>
    );
}

export default Sidebar;
