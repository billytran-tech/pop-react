import { useNavigate } from "react-router-dom";
import Modal from "react-bootstrap/Modal";
import useBreakpoint from "../../hooks/useBreakpoint";
import "./menulist.css";
import { useState } from "react";
import profileImage from "../../assets/img/profile.svg";
import speakerImage from "../../assets/img/speaker.svg";

export default function MenuList({ show, onHide, setModalShown }) {
    const navigate = useNavigate();
    const breakpoint = useBreakpoint();
    const [hoverTarget, setHoverTarget] = useState('Home');

    return (
        <>
            <Modal show={show} onHide={onHide} aria-labelledby="contained-modal-title-vcenter" dialogClassName="profile-modal-content" centered>
                <ul className="menu-list d-flex flex-column align-items-start">
                <div className="d-flex justify-content-between align-items-center">
                    <h2 className="menu-header" style={{ marginRight: '100px' }}>Main Menu</h2>
                    <span className="closeBtn" onClick={onHide}>
                        <svg width={50} height={50} viewBox="0 0 50 50" fill="none" xmlns="http://www.w3.org/2000/svg">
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
                </div>

                    {breakpoint === "xs" && (
                        <>
                            <div
                                type="button"
                                className="mobile-menu"
                                onClick={() => {
                                    onHide();
                                    setModalShown("Profile");
                                }}
                            >
                                <img alt="signup" src={profileImage} width={22} className="mobile-image"/>
                                My Profile
                            </div>
                            <div
                                type="button"
                                className="mobile-menu"
                                onClick={() => {
                                    onHide();
                                    setModalShown("AudioSettings");
                                }}
                            >
                                <img alt="speaker" src={speakerImage} width={22}className="mobile-image"/>
                                Audio Volumes
                            </div>
                        </>
                    )}
                    <div
                        type="button"
                        className={`btn-wrapper ${hoverTarget === 'Home' ? 'red-wrapper' : ''}`}
                        onMouseEnter={() => setHoverTarget('Home')}
                        onClick={() => {
                            onHide();
                            navigate("/");
                        }}
                    >
                        <div className="home-menu-btn">Home</div>
                    </div>

                    <div
                        type="button"
                        className={`btn-wrapper ${hoverTarget === 'Leaderboard' ? 'red-wrapper' : ''}`}
                        onMouseEnter={() => setHoverTarget('Leaderboard')}
                        onMouseLeave={() => setHoverTarget('')}
                        onClick={() => {
                            onHide();
                            setModalShown("Leaderboard");
                        }}
                    >
                        <div className="menu-btn">Leaderboard</div>
                    </div>
                    <div
                        type="button"
                        className={`btn-wrapper ${hoverTarget === 'HowToPlay' ? 'red-wrapper' : ''}`}
                        onMouseEnter={() => setHoverTarget('HowToPlay')}
                        onMouseLeave={() => setHoverTarget('')}
                        onClick={() => {
                            onHide();
                            navigate("/howtoplay");
                        }}
                    >
                        <div className="menu-btn">How to Play</div>
                    </div>

                    <div
                        type="button"
                        className={`btn-wrapper ${hoverTarget === 'FAQ' ? 'red-wrapper' : ''}`}
                        onMouseEnter={() => setHoverTarget('FAQ')}
                        onMouseLeave={() => setHoverTarget('')}
                        onClick={() => {
                            onHide();
                            navigate("/faq");
                        }}
                    >
                        <div className="menu-btn">FAQ</div>
                    </div>

                    <div
                        type="button"
                        className={`btn-wrapper ${hoverTarget === 'Twitter' ? 'red-wrapper' : ''}`}
                        onMouseEnter={() => setHoverTarget('Twitter')}
                        onMouseLeave={() => setHoverTarget('')}
                        onClick={() => {
                            onHide();
                            window.open("https://twitter.com/PopRoyaleNFT", "_blank");
                        }}
                    >
                        <div className="menu-btn">Twitter</div>
                    </div>

                    <div
                        type="button"
                        className={`btn-wrapper ${hoverTarget === 'Discord' ? 'red-wrapper' : ''}`}
                        onMouseEnter={() => setHoverTarget('Discord')}
                        onMouseLeave={() => setHoverTarget('')}
                        onClick={() => {
                            onHide();
                            window.open("https://discord.gg/popnft", "_blank");
                        }}
                    >
                        <div className="menu-btn">Discord</div>
                    </div>

                </ul>
            </Modal>
        </>
    );
}
