import { useState } from "react";

// Handles connection to the chat room and anything else
class PopChat {
  static defaultGlobal = "pop-global";

  CHAT_HISTORY_MAX_LENGTH = 20;

  chatHistory;
  roomName;
  colyseusClient;
  chatRoom;
  lastMessageReceivedAt;
  setChatData; // Use state function

  constructor(colyseusClient, setChatData, roomName) {
    this.colyseusClient = colyseusClient;

    if (roomName) {
      this.roomName = roomName;
    }

    this.setChatData = setChatData;
  }

  async setUpEvents() {
    const chatRoom = await this.colyseusClient.joinOrCreate(
      this.chatRoom || PopChat.defaultGlobal
    );

    // Receiveing for the history backend
    chatRoom.onMessage("history-data", (historyData) => {
      console.log("Receiving Chat History", historyData);
      this.chatHistory = historyData;
      this.setChatData(historyData);
    });

    // Receive Broadcast on the frontend when someone sends a new message
    chatRoom.onMessage("chat-messages", (messagePayload) => {
      console.log("Rx", messagePayload);
      this.addMessageToChatHistory(messagePayload.chatMessage);

      this.setChatData((currentHistory) => {
        return [...currentHistory, messagePayload.chatMessage];
      });
    });

    // Receive
    chatRoom.onMessage("handle-change", (handleChange) => {
      console.log("Handle Change", handleChange);

      this.setChatData((currentChatData) => {
        const updatedChatData = currentChatData.map((chatMessage) => {
          console.log(chatMessage);

          if (chatMessage.publicKey === handleChange.userPubKey) {
            chatMessage.chatHandle = handleChange.newHandle;

            return chatMessage;
          } else {
            return chatMessage;
          }
        });

        return updatedChatData;
      });
    });

    chatRoom.send("history"); // Tell the backend you want the history

    return chatRoom;
  }

  // Adds message to chat history
  addMessageToChatHistory(message) {
    if (!this.chatHistory) this.chatHistory = [];

    this.chatHistory.push(message);

    if (this.chatHistory.length > this.CHAT_HISTORY_MAX_LENGTH)
      this.chatHistory.shift();

    this.lastMessageReceivedAt = new Date().getTime();
  }
}

export default PopChat;
