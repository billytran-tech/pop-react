import { useEffect } from "react";

function ChatBox({ chatRoomClient, messages }) {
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

  const sendMessageToChatRoom = async () => {
    const jwt = localStorage.getItem("pop-access-token");
    const chatInput = document.getElementById("chat-message");

    const message = chatInput.value;
    if (message.trim().length == 0) return;

    await chatRoomClient.send("message", { jwt, message: chatInput.value });
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
      }}
    >
      <button onClick={setHandle}>Set Handle</button>
      <input id="handle"></input>
      {messages &&
        messages.map((chatMessage, index) => {
          return (
            <div
              key={index}
            >{`[${chatMessage.chatHandle}]:${chatMessage.message}`}</div>
          );
        })}
      <div style={{ marginTop: "auto" }}>
        <button onClick={sendMessageToChatRoom}>Send Message</button>
        <input id="chat-message"></input>
      </div>
    </div>
  );
}

export default ChatBox;
