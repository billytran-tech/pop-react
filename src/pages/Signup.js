import { useState } from "react";
import "../assets/styles/signup.css";
import discordIcon from "../assets/img/logo-discord.svg";
import twitterIcon from "../assets/img/logo-twitter.svg";

function SignUp() {
    const [usrname, setUserName] = useState("");
    const [code, setCode] = useState("");
    const [checkbox, setCheckBox] = useState(false);
    const [legal, setLegal] = useState(false);

    return (
        <div className="signup-container d-flex flex-column">
            <div className="d-flex align-items-center gap-2">
                <label for="username" className="fw-bold text-white">
                    Username<span className="text-danger">*</span>
                </label>
                <input
                    type="text"
                    id="username"
                    value={usrname}
                    onChange={val => setUserName(val.target.value)}
                    placeholder="username"
                    className="border border-0 w-100 rounded ps-2 py-2 fw-semibold fs-6"
                />
            </div>

            <div className="d-flex flex-column gap-1 w-100">
                <div className="d-flex align-items-center gap-4 py-2">
                    <button type="button" className="btn w-50 connect-btn text-white text-center">
                        <img alt="discord" src={twitterIcon} width={20} className="me-1" />
                        <span>Connect Twitter</span>
                    </button>

                    <button type="button" className="btn gap-2 w-50 connect-btn text-white text-center">
                        <img alt="discord" src={discordIcon} width={20} className="me-1" />
                        <span>Connect Discord</span>
                    </button>
                </div>

                <div className="w-100 d-flex flex-column align-items-start gap-2">
                    <div className="form-check">
                        <input className="form-check-input" type="checkbox" value={checkbox} onChange={() => setCheckBox(!checkbox)} id="flexCheckChecked" />
                        <label className="form-check-label text-white fw-semibold" for="flexCheckChecked">
                            I confirm that I am at least 18 (eighteen) years old<span className="text-danger">*</span>
                        </label>
                    </div>

                    <div className="form-check">
                        <input className="form-check-input" type="checkbox" value={legal} onChange={() => setLegal(!checkbox)} id="CheckChecked" />
                        <label className="form-check-label text-white fw-semibold" for="CheckChecked">
                            The gambling is legal<span className="text-danger">*</span>
                        </label>
                    </div>

                    <input
                        type="text"
                        value={code}
                        onChange={val => setCode(val.target.value)}
                        placeholder="affiliate code"
                        className="border border-0 w-100 rounded ps-2 py-2 fw-semibold fs-6"
                    />
                </div>
            </div>

            <button type="button" className="btn connect-btn text-white text-center mx-auto">
                Save
            </button>
        </div>
    );
}

export default SignUp;
