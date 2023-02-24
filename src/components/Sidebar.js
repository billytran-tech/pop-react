import React, { useState } from "react";
import "../assets/styles/sidebar.css";
import hamburger from "../assets/img/hamburger.png";
import GameTabs from "./GameTabs";

function Sidebar({ setPopRoomKey, roomClient }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <>
      <div className="menu-container">
        <img
          src={hamburger}
          alt="arrow"
          className="menu-toggle"
          onClick={() => {
            setMenuOpen(!menuOpen);
          }}
        />
      </div>
      <div className={`${menuOpen ? "sidebar" : "sidebar-collapsed"}`}>
        <div className="flex-container">
          <aside className={`${menuOpen ? "show" : "hide"}`}>
            <ul className="main-menu">
              <li>
                <a href="#">Home</a>
              </li>
              <li>
                <a href="#">Leaderboard</a>
              </li>
              <li>
                <a href="#">How to Play</a>
              </li>
              <li>
                <a href="#">FAQ</a>
              </li>
            </ul>
          </aside>
          <aside>
            <GameTabs setPopRoomKey={setPopRoomKey} roomClient={roomClient} />
          </aside>
        </div>
      </div>
    </>
  );
}

export default Sidebar;
