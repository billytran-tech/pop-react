import { useRef, useEffect } from "react";
import "../assets/styles/chatbox.css";
import logger from "loglevel";

function ChatBox({ chatRoomClient, messages }) {
  const chatInput = useRef();

  // TODO: Add endpoint to update handle
  // TODO: Add some validations here
  const setHandle = async () => {
    const jwt = localStorage.getItem("pop-access-token");
    const handleInput = document.getElementById("handle");

    const newHandle = handleInput.value;
    if (newHandle.trim().length == 0) return;

    await chatRoomClient.send("set-handle", {
      newHandle,
      jwt,
    });
  };

  const sendMessageToChatRoom = async (client, chatInput) => {
    const jwt = localStorage.getItem("pop-access-token");

    console.log(chatInput);

    const message = chatInput.current.value;
    if (message.trim().length == 0) return;

    console.log("Sending message with", client);

    await client.send("message", {
      jwt,
      message: chatInput.value,
    });
    console.log("Sent");
    chatInput.current.value = "";
  };

  const handleChatEnterKeypress = (event) => {
    if (event.key === "Enter") {
      sendMessageToChatRoom(chatRoomClient, chatInput);
    }
  };

  // // Get the input field
  // var input = document.getElementById("chat-message");

  // // send message on Enter keydown
  // input.addEventListener("keypress", function (event) {
  //   if (event.key === "Enter") {
  //     event.preventDefault();
  //     document.getElementById("submitButton").click();
  //   }
  // });

  useEffect(() => {
    logger.debug(`Chatroom Client`, chatRoomClient);

    // Watch for enter
    chatInput.current.addEventListener("keypress", handleChatEnterKeypress);

    // Remove the bit that was watching for the keypress
    return () => {
      chatInput.current?.removeEventListener(
        "keypress",
        handleChatEnterKeypress
      );
    };
  }, [chatRoomClient]);

  return (
    <div className="chat-box">
      {/* <button onClick={setHandle}>Set Handle</button>
      <input id="handle"></input> */}
      <div className="send-message">
        <div className="input-container">
          <input
            ref={chatInput}
            id="chat-message"
            placeholder="type here"
          ></input>
        </div>
      </div>
      <div className="messages">
        <div className="message-container">
          <div className="set-handle-container">
            <div className="set-avatar-image"></div>
            <div className="your-name-container">
              <p>YOUR NAME</p>
              <div className="edit-image"></div>
            </div>
          </div>
          {messages &&
            messages.map((chatMessage, index) => {
              return (
                <div key={index} className="message-body">
                  <div className="avatar-image"></div>
                  <div className="message-text">
                    <p className="player-name">${chatMessage.chatHandle}</p>
                    <p className="player-message">${chatMessage.message}</p>
                  </div>
                </div>
              );
            })}
        </div>
      </div>
    </div>
  );
}

export default ChatBox;
