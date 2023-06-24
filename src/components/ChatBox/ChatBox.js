import { useRef, useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { setUser } from "../../store/slices/accountSlice";
import arrowRight from "../../assets/img/arrow-right.svg";
import "./chatbox.css";
import { editUser, getUserByAuthority, parseUser, signAndSendTransaction } from "../../integration/pop-integration";
import send from "../../assets/img/send.png";

function ChatBox({ chatRoomClient, messages }) {
    const dispatch = useDispatch();
    const chatInput = useRef();
    const ref = useChatScroll(messages?.length);
    const loggedIn = useSelector(state => state.account.loggedIn);
    const user = useSelector(state => state.account.user);
    const wallet = useSelector(state => state.account.wallet);
    const program = useSelector(state => state.account.program);

    const [userHandle, setUserHandle] = useState();
    const [showEdit, setShowEdit] = useState(false);
    // const [boxHidden, setBoxHidden] = useState(true);

    const getUserHandle = async () => {
        if (!loggedIn || !program) return;

        getUserByAuthority(wallet?.publicKey, program).then(res => {
            setUserHandle(res.name);
        });
    };

    // TODO: Add endpoint to update handle
    // TODO: Add some validations here
    const setHandle = async () => {
        if (!loggedIn || !program || user.authority === "") return;

        const handleInput = document.getElementById("handle");
        const newHandle = handleInput.value;
        if (newHandle.trim().length === 0) return;

        const updateUserRes = await editUser(newHandle, user.discord, user.twitter, wallet.publicKey, program);
        if (updateUserRes.success) {
            const txId = await signAndSendTransaction(updateUserRes.data, program.provider.connection, wallet);
            if (txId.success) {
                getUserByAuthority(wallet.publicKey, program).then(res => {
                    setUser(parseUser(res));
                });
            }
            // console.log(txId);
        }
        setUserHandle(newHandle);
        setShowEdit(false);
    };

    const sendMessageToChatRoom = async (client, chatInput) => {
        const jwt = localStorage.getItem("pop-access-token");

        const message = chatInput.current.value;
        if (message.trim().length === 0) return;

        await client.send("message", {
            jwt,
            message: message,
        });

        // chatOutAudio.play();

        // Clear the chatbox
        chatInput.current.value = "";
    };

    const handleChatEnterKeypress = event => {
        if (event.key === "Enter") {
            sendMessageToChatRoom(chatRoomClient, chatInput);
        }
    };

    const getHandleDisplay = chatHandle => {
        if (!chatHandle) return "";

        chatHandle = chatHandle.trim();
        let formattedHandle;

        if (chatHandle?.length > 22) {
            formattedHandle = `${chatHandle.slice(0, 6)}...${chatHandle.slice(chatHandle.length - 6, chatHandle.length)}`;
        } else {
            formattedHandle = chatHandle;
        }

        return formattedHandle;
    };

    useEffect(() => {
        // Load Chat info about this user
        if (!userHandle) getUserHandle();

        // Watch for enter
        chatInput.current.addEventListener("keypress", handleChatEnterKeypress);

        // Remove the bit that was watching for the keypress
        return () => {
            chatInput.current?.removeEventListener("keypress", handleChatEnterKeypress);
        };
    }, [chatRoomClient]);

    function useChatScroll(dep) {
        const ref = useRef();
        useEffect(() => {
            if (ref.current) {
                ref.current.scrollTop = ref.current.scrollHeight;
            }
        }, [dep]);
        return ref;
    }

    return (
        <div className="chat-box">
            <div className="set-handle-container">
                {/* <div
                    className={`chatbox-button ${boxHidden ? "chatbox-button-left" : "chatbox-button-right"}`}
                    onClick={() => {
                        setBoxHidden(!boxHidden);
                    }}
                >
                    <img src={arrowRight} />
                </div> */}
                <div className="your-name-container">
                    {!showEdit && (
                        <>
                            <p>{getHandleDisplay(user.name || userHandle)}</p>
                            <div className="edit-image" onClick={() => setShowEdit(true)}></div>
                        </>
                    )}
                    {showEdit && (
                        <>
                            <input type="text" id="handle" defaultValue={user.name || userHandle} />
                            <div className="check-image" onClick={setHandle}></div>
                        </>
                    )}
                </div>
            </div>
            <div className="messages" id="messages" ref={ref}>
                <div className="message-container">
                    {messages &&
                        messages.map((chatMessage, index) => {
                            return (
                                <div key={`chat-${index}`} className="message-body">
                                    <div className="avatar-image"></div>
                                    <div className="message-text">
                                        <p className="player-name">{getHandleDisplay(chatMessage.chatHandle)}</p>
                                        <p className="player-message">{chatMessage.message}</p>
                                    </div>
                                </div>
                            );
                        })}
                </div>
            </div>
            <div className="send-message">
            <div className="input-button-container">
                <input ref={chatInput} id="chat-message" placeholder="type here"></input>
                <button className="send-button" onClick={() => sendMessageToChatRoom(chatRoomClient, chatInput)}>
                    <img src={send} alt="send" />
                </button>
            </div>
            </div>
        </div>
    );
}

export default ChatBox;
