import "../assets/styles/gametabs.css";
import { useState } from "react";

function GameTabs({ setPopRoomKey, roomClient }) {
  const [accountItem, setAccountItem] = useState(1);

  return (
    <div className="game-tabs">
      <ul className="game-tabs-items">
        <li
          className={accountItem == 1 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(1);
            roomClient?.leave();
            setPopRoomKey("pop_0_1");
          }}
        >
          0.1 SOL
        </li>
        <li
          className={accountItem == 2 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(2);
            roomClient?.leave();
            setPopRoomKey("pop_0_2");
          }}
        >
          0.2 SOL
        </li>
        <li
          className={accountItem == 5 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(5);
            roomClient?.leave();
            setPopRoomKey("pop_0_5");
          }}
        >
          0.5 SOL
        </li>
        <li
          className={accountItem == 6 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(6);
            roomClient?.leave();
            setPopRoomKey("pop_1_0");
          }}
        >
          1.0 SOL
        </li>
        <li
          className={accountItem == 7 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(7);
            roomClient?.leave();
            setPopRoomKey("pop_2_0");
          }}
        >
          2.0 SOL
        </li>
      </ul>
    </div>
  );
}

export default GameTabs;
