import { createSlice } from "@reduxjs/toolkit";

export const appSlice = createSlice({
    name: "app",
    initialState: {
        menu: false,
        signup: false,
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
        setMenu: state => {
            state.menu = !state.menu;
        },
        setSignup: (state, action) => {
            state.signup = action.payload;
        },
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

export const { setMenu, setSignup, setWallet, setLoggedIn, setSessionId, setCredits } = appSlice.actions;

export default appSlice.reducer;
