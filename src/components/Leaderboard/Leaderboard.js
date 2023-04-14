import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import { Modal } from "react-bootstrap";
import Pagination from "@mui/material/Pagination";
import userService from "../../services/user.service";
import { trimNumber, trimString } from "../../utils/trim";
import "../../App.css";
import "./leaderboard.css";

const DEFAULT_USER_COUNT_PER_PAGE = 10;

const getCleanValue = val => {
    return val ? val : 0;
};

export default function Leaderboard(props) {
    const wallet = useSelector(state => state.account.wallet);

    const [board, setBoard] = useState(0);
    const [players, setPlayers] = useState([]);
    const [pageCount, setPageCount] = useState(1);
    const [page, setPage] = useState(0);

    useEffect(() => {
        if (!props.show) return;

        userService
            .getPagedUsers(DEFAULT_USER_COUNT_PER_PAGE, page, board)
            .then(res => {
                setPageCount(Math.ceil(res.data.count / DEFAULT_USER_COUNT_PER_PAGE));
                setPlayers(res.data.users);
            })
            .catch(err => {});
    }, [props.show]);

    const handleSelect = item => {
        setPage(0);
        setBoard(item);

        userService
            .getPagedUsers(DEFAULT_USER_COUNT_PER_PAGE, 0, item)
            .then(res => {
                setPageCount(Math.ceil(res.data.count / DEFAULT_USER_COUNT_PER_PAGE));
                setPlayers(res.data.users);
            })
            .catch(err => {});
    };

    const handleChange = (event, value) => {
        setPage(value - 1);

        userService
            .getPagedUsers(DEFAULT_USER_COUNT_PER_PAGE, value - 1, board)
            .then(res => {
                setPageCount(Math.ceil(res.data.count / DEFAULT_USER_COUNT_PER_PAGE));
                setPlayers(res.data.users);
            })
            .catch(err => {});
    };

    return (
        <Modal {...props} aria-labelledby="contained-modal-title-vcenter" centered>
            <div className="layout"></div>

            <div className="leaderboard-container">
                <ul className="leaderboard-tabs">
                    <li className={`leaderboard-tab ${board === 0 ? "leaderboard-tab-active" : ""}`} onClick={() => handleSelect(0)}>
                        SOL Won
                    </li>
                    <li className={`leaderboard-tab ${board === 1 ? "leaderboard-tab-active" : ""}`} onClick={() => handleSelect(1)}>
                        Balloons Purchased
                    </li>
                    <li className={`leaderboard-tab ${board === 2 ? "leaderboard-tab-active" : ""}`} onClick={() => handleSelect(2)}>
                        Game Won
                    </li>
                    <li className={`leaderboard-tab ${board === 3 ? "leaderboard-tab-active" : ""}`} onClick={() => handleSelect(3)}>
                        SOL Wagered
                    </li>
                </ul>

                <div className="leaderboard-pane">
                    <table className="w-100">
                        <thead>
                            <tr>
                                <th>Player</th>
                                <th>Amount</th>
                                <th>Wallet</th>
                            </tr>
                        </thead>
                        <tbody>
                            {players.length === 0 && (
                                <tr className="text-center">
                                    <td colSpan="3">No player exist</td>
                                </tr>
                            )}
                            {players.length > 0 &&
                                players.map(player => {
                                    return (
                                        <tr key={player.name} className={`${wallet && wallet.publicKey && wallet.publicKey.toString() === player.wallet ? "player-active" : ""}`}>
                                            <td>{trimString(player.name)}</td>
                                            <td>
                                                {new Intl.NumberFormat("en-US").format(
                                                    trimNumber(
                                                        board === 0
                                                            ? getCleanValue(player.solWon) / Math.pow(10, 9)
                                                            : board === 1
                                                            ? getCleanValue(player.balloonPurchased)
                                                            : board === 2
                                                            ? getCleanValue(player.gameWon)
                                                            : getCleanValue(player.totalSolWagered) / Math.pow(10, 9),
                                                        2,
                                                    ),
                                                )}
                                            </td>
                                            <td>
                                                {player.wallet.slice(0, 4)}...{player.wallet.slice(0, 4)}
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>

                    <div className="mt-3">
                        <Pagination count={pageCount} page={page + 1} onChange={handleChange} showFirstButton showLastButton />
                    </div>
                </div>
            </div>

            <span className="position-absolute end-0 p-2" onClick={props.onHide} style={{ cursor: "pointer" }}>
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
