import "../assets/styles/sidebar.css";
import GameTabs from "./GameTabs";

function Sidebar({ setPopRoomKey, roomClient, setPlayers, sessionId, gameStarted }) {
    return (
        <>
            <GameTabs setPopRoomKey={setPopRoomKey} roomClient={roomClient} setPlayers={setPlayers} sessionId={sessionId} gameStarted={gameStarted} />
        </>
    );
}

export default Sidebar;
