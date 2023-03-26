import { createSlice } from "@reduxjs/toolkit";

export const appSlice = createSlice({
    name: "app",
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
        credits: 0,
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
        setCredits: (state, action) => {
            state.credits = action.payload;
        },
    },
});

export const { setWallet, setLoggedIn, setSessionId, setCredits } = appSlice.actions;

export default appSlice.reducer;
