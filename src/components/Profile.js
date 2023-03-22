import { useState, useCallback } from "react";
import Modal from "react-bootstrap/Modal";
import CircularProgress from "@mui/material/CircularProgress";
import "../assets/styles/signup.css";
import discordIcon from "../assets/img/logo-discord.svg";
import twitterIcon from "../assets/img/logo-twitter.svg";
import userService from "../services/user.service";

export default function Profile(props) {
    const [usrname, setUserName] = useState("");
    const [code, setCode] = useState("");
    const [adult, setAdult] = useState(false);
    const [legal, setLegal] = useState(false);
    const [saving, setSaving] = useState(false);

    const canSave = useCallback(() => {
        return usrname && adult && legal;
    }, [usrname, adult, legal]);

    const saveUserProfile = () => {
        if (!canSave()) return;

        setSaving(true);

        userService
            .createProfile(usrname, code)
            .then(res => {})
            .catch(err => {})
            .finally(() => setSaving(false));
    };

    return (
        <Modal {...props} aria-labelledby="contained-modal-title-vcenter" centered>
            <div className="layout"></div>

            <div className="signup-container d-flex flex-column">
                <form className="was-validated">
                    <div className="d-flex align-items-center gap-2 mb-2">
                        <label for="username" className="fw-bold text-white">
                            Username<span className="text-danger">*</span>
                        </label>
                        <input
                            type="text"
                            id="username"
                            value={usrname}
                            onChange={val => setUserName(val.target.value)}
                            placeholder="username"
                            className="form-control border border-0 w-100 rounded ps-2 py-2 fw-semibold fs-6"
                            required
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
                                <input className="form-check-input" type="checkbox" value={adult} onChange={() => setAdult(!adult)} id="adultCheck" required />
                                <label className="form-check-label text-white fw-semibold" for="adultCheck">
                                    I confirm that I am at least 18 (eighteen) years old<span className="text-danger">*</span>
                                </label>
                            </div>

                            <div className="form-check">
                                <input className="form-check-input" type="checkbox" value={legal} onChange={() => setLegal(!legal)} id="legalCheck" required />
                                <label className="form-check-label text-white fw-semibold" for="legalCheck">
                                    I confirm that online gambling is legal in my region.<span className="text-danger">*</span>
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
                </form>

                {saving && (
                    <button type="button" className="btn connect-btn text-white text-center mx-auto" disabled>
                        <CircularProgress style={{ color: "white" }} />
                    </button>
                )}
                {!saving && !canSave() && (
                    <button type="button" className="btn connect-btn text-white text-center mx-auto" disabled>
                        Save
                    </button>
                )}
                {!saving && canSave() && (
                    <button type="button" className="btn connect-btn text-white text-center mx-auto" onClick={saveUserProfile}>
                        Save
                    </button>
                )}
            </div>

            <span className="position-absolute end-0 p-2" onClick={props.onHide}>
                <svg width={20} height={20} viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12.5001 37.5C11.733 36.7329 11.733 35.4893 12.5001 34.7222L34.7223 12.5C35.4894 11.7329 36.733 11.7329 37.5001 12.5C38.2672 13.267 38.2672 14.5107 37.5001 15.2778L15.2779 37.5C14.5108 38.267 13.2672 38.267 12.5001 37.5Z"
                        fill="white"
                    />
                    <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12.5001 12.5C13.2672 11.733 14.5108 11.733 15.2779 12.5L37.5001 34.7222C38.2672 35.4893 38.2672 36.733 37.5001 37.5C36.733 38.2671 35.4894 38.2671 34.7223 37.5L12.5001 15.2778C11.733 14.5107 11.733 13.2671 12.5001 12.5Z"
                        fill="white"
                    />
                </svg>
            </span>
        </Modal>
    );
}
