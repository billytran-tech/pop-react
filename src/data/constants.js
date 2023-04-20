import { PublicKey, Connection } from "@solana/web3.js";

export const appWallet = new PublicKey(process.env.REACT_APP_DEPOSIT_WALLET);

export const endpoint = process.env.REACT_APP_ENDPOINT;

export const conn = new Connection(endpoint);

export const BALLOON_COLORS = ["yellow", "red", "blue", "purple", "orange", "green", "pink", "robot", "gradient", "solana"];

export const MIN_WITHDRAWAL_AMOUNT = 0.1;

export const DEFAULT_USER_COUNT_PER_PAGE = 10;
