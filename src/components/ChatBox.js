import { useEffect } from "react";

function ChatBox({ chatRoomClient, messages }) {
  const testMessages = [
    { userHandle: "Joonbas", message: "Hello" },
    { userHandle: "Toast", message: "World" },
    { userHandle: "Chungus", message: " Test" },
  ];

  // TODO: Add endpoint to update handle
  // TODO: Add some validations here
  const setHandle = async () => {
    const jwt = localStorage.getItem("pop-access-token");
    const handleInput = document.getElementById("handle");

    console.log("updating handle to", handleInput.value);

    await chatRoomClient.send("set-handle", {
      newHandle: handleInput.value,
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

  console.log("messages", messages);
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
