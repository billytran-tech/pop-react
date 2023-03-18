import { createContext, useReducer } from "react";

export const GlobalContext = createContext({});

const initialState = {
    isOpen: false,
    open:false
};

function reducer(state, action) {
    switch (action.type) {
        case "TOGGLE":
            return {
                ...state,
                isOpen: !state.isOpen,
            };
        case "SignUp":
            return {
                ...state,
                open: !state.open,
            };
        default:
            return state;
    }
}

export const GlobalContextProvider = ({ children }) => {
    const [state, dispatch] = useReducer(reducer, initialState);
    return <GlobalContext.Provider value={{ state, dispatch }}>{children}</GlobalContext.Provider>;
};
