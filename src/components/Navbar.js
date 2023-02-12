import React, { useState } from "react";
import Wallet from "./Wallet";
import "../assets/styles/navbar.css";
import logo from "../assets/img/pop_logo.png";
import solanaLogo from "../assets/img/solana_image_transparent.png";
import dropdownArrow from "../assets/img/dropdown_arrow.png";

function Navbar() {
  const [dropDownOpen, setDropDownOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [accountItem, setAccountItem] = useState(1);

  return (
    <div className="navbar">
      <header className="navbar-header">
        <div className="logo-div">
          <img src={logo} />
        </div>

        <div className="navbar-balance">
          <button
            className={`balance-div menu-trigger ${
              dropDownOpen ? "opened" : "unopened"
            }`}
            onClick={() => {
              setDropDownOpen(!dropDownOpen);
            }}
          >
            <img src={solanaLogo} />
            0.000
            <ul
              className={`dropdown-menu ${
                dropDownOpen ? "active" : "inactive"
              }`}
            >
              <DropdownItem img={solanaLogo} text={"Solana"} />
            </ul>
            <img className="dropdown-arrow" src={dropdownArrow} />
          </button>
          <button
            className="game-wallet"
            onClick={() => {
              setAccountOpen(!accountOpen);
            }}
          >
            Wallet
          </button>
          <div
            className={`account-interface ${
              accountOpen ? "active" : "inactive"
            }`}
          >
            <div className="overlay"></div>
            <div className="account-interface-content">
              <ul className="account-item-tabs">
                <li
                  className={accountItem == 1 ? `tab-active` : `tab`}
                  onClick={() => {
                    setAccountItem(1);
                  }}
                >
                  Deposit
                </li>
                <li
                  className={accountItem == 2 ? `tab-active` : `tab`}
                  onClick={() => {
                    setAccountItem(2);
                  }}
                >
                  Withdraw
                </li>
                <li
                  className={accountItem == 3 ? `tab-active` : `tab`}
                  onClick={() => {
                    setAccountItem(3);
                  }}
                >
                  History
                </li>
              </ul>
              <div className="account-item"></div>
            </div>
          </div>
        </div>
        <div id="wallet">
          <Wallet />
        </div>
      </header>
    </div>
  );
}

function DropdownItem(props) {
  return (
    <li className="dropdownItem">
      <img src={props.img}></img>
      <a>{props.text}</a>
    </li>
  );
}

export default Navbar;
