import { PublicKey, Connection } from "@solana/web3.js";
import * as Colyseus from "colyseus.js";
import { wsUrl } from "../services/http.common.js";

export const appWallet = new PublicKey(process.env.REACT_APP_DEPOSIT_WALLET);

export const endpoint = process.env.REACT_APP_ENDPOINT;

export const conn = new Connection(endpoint);

export const gameClient = new Colyseus.Client(`${wsUrl}`);

export const BALLOON_COLORS = ["yellow", "red", "blue", "purple", "orange", "green", "pink", "robot", "gradient", "solana"];

export const MIN_WITHDRAWAL_AMOUNT = 0.1;

export const DEFAULT_USER_COUNT_PER_PAGE = 10;

export const LAST_CONFIRM_BTN_DISABLE_SEC = 1;

export const ROOM_KEYS = ["pop_0_05", "pop_0_1a", "pop_0_1b", "pop_0_25", "pop_0_5", "pop_1_0", "pop_2_0", "pop_5_0", "pop_10_0"];

export const translateBalloonState = {
    1: "unpopped",
    2: "popping",
    3: "popped",
};

export const MAX_PLAYERS_PER_ROOM = 10;

export const MAX_BALLOONS_PER_PLAYER = 10;

export const CANVAS_SIDE = 935;

export const POP_GAME_STATES = {
    initializing: "initializing",
    starting: "starting",
    betting: "betting",
    running: "running", // The round is running
    intermission: "intermission", // The summary time after a round has run
    gameOver: "game-over",
};
