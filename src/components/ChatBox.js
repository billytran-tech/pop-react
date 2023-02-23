import axios from "axios";
import { useEffect } from "react";
// import {}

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

    console.log("updating handle to", handleInput);

    await chatRoomClient.send("handle-update", { handle: handleInput, jwt });
  };

  console.log("Messages", messages);

  const sendMessageToChatRoom = async () => {
    const jwt = localStorage.getItem("pop-access-token");
    const chatInput = document.getElementById("chat-message");

    const message = chatInput.value;
    if (message.trim().length == 0) return;

    // console.log(chatRoomClient);
    await chatRoomClient.send("message", { jwt, message: chatInput.value });
  };

  useEffect(() => {}, [messages]);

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
          return <div key={index}>{`${chatMessage}`}</div>;
        })}
      <div style={{ marginTop: "auto" }}>
        <button onClick={sendMessageToChatRoom}>Send Message</button>
        <input id="chat-message"></input>
      </div>
    </div>
  );
}

export default ChatBox;
