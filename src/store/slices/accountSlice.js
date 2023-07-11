import { createSlice } from "@reduxjs/toolkit";

export const accountSlice = createSlice({
    name: "account",
    initialState: {
        wallet: {
            publicKey: "",
            signMessage: "",
            signTransaction: "",
            connected: false,
            connecting: false,
            disconnecting: false,
        },
        loggedIn: false,
        sessionId: "",
        user: {
            authority: "",
            referrer: "",
            balance: 0,
            promoBalance: 0,
            solWagered: 0,
            balloonsBought: 0,
            wonGames: 0,
            solWon: 0,
            name: "",
            discord: "",
            twitter: "",
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        credits: 0,
        config: {
            authority: "",
            rooms: [],
            treasury: "",
            balance: 0,
            promoBalance: 0,
            feePercent: 0,
            referredPercent: 0,
            createdAt: new Date(),
            updatedAt: new Date(),
        },
        program: undefined,
    },
    reducers: {
        setWallet: (state, action) => {
            state.wallet = action.payload;
        },
        setLoggedIn: (state, action) => {
            state.loggedIn = action.payload;
        },
        setSessionId: (state, action) => {
            state.sessionId = action.payload;
        },
        setUser: (state, action) => {
            state.user = action.payload;
        },
        setCredits: (state, action) => {
            state.user.balance = action.payload;
        },
        setConfig: (state, action) => {
            state.config = action.payload;
        },
        setProgram: (state, action) => {
            state.program = action.payload;
        },
    },
});

export const { setWallet, setLoggedIn, setSessionId, setName, setCredits, setConfig, setProgram, setUser } = accountSlice.actions;

export default accountSlice.reducer;
