import "../assets/styles/gametabs.css";
import { useState } from "react";
import yellowBalloon from "../assets/img/balloons/yellow_balloon.png";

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
          <div className="image-div yellow"></div>
          <p>0.1 SOL</p>
        </li>
        <li
          className={accountItem == 2 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(2);
            roomClient?.leave();
            setPopRoomKey("pop_0_2");
          }}
        >
          <div className="image-div blue"></div>
          <p>0.2 SOL</p>
        </li>
        <li
          className={accountItem == 3 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(5);
            roomClient?.leave();
            setPopRoomKey("pop_0_3");
          }}
        >
          <div className="image-div pink"></div>
          <p>0.3 SOL</p>
        </li>
        <li
          className={accountItem == 4 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(6);
            roomClient?.leave();
            setPopRoomKey("pop_0_4");
          }}
        >
          <div className="image-div purple"></div>
          <p>0.4 SOL</p>
        </li>
        <li
          className={accountItem == 5 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(7);
            roomClient?.leave();
            setPopRoomKey("pop_1_0");
          }}
        >
          <div className="image-div red"></div>
          <p>1.0 SOL</p>
        </li>
        <li
          className={accountItem == 6 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(7);
            roomClient?.leave();
            setPopRoomKey("pop_2_0");
          }}
        >
          <div className="image-div robot"></div>
          <p>2.0 SOL</p>
        </li>
        <li
          className={accountItem == 7 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(7);
            roomClient?.leave();
            setPopRoomKey("pop_3_0");
          }}
        >
          <div className="image-div gradient"></div>
          <p>3.0 SOL</p>
        </li>
        <li
          className={accountItem == 8 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(7);
            roomClient?.leave();
            setPopRoomKey("pop_5_0");
          }}
        >
          <div className="image-div solana"></div>
          <p>5.0 SOL</p>
        </li>
        <li
          className={accountItem == 9 ? `game-tab-active` : `game-tab`}
          onClick={() => {
            setAccountItem(7);
            roomClient?.leave();
            setPopRoomKey("pop_8_0");
          }}
        >
          <div className="image-div yellow"></div>
          <p>8.0 SOL</p>
        </li>
      </ul>
    </div>
  );
}

export default GameTabs;
