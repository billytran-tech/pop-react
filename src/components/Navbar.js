import Wallet from "./Wallet";
import "../assets/styles/navbar.css";
import logo from "../assets/img/pop_logo.png";

function Navbar() {
  return (
    <div className="navbar">
      <header className="navbar-header">
        <div className="logo-div">
          <img src={logo} />
        </div>
        <div id="wallet">
          <Wallet />
        </div>
      </header>
    </div>
  );
}

export default Navbar;
