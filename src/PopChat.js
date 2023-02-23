import { useState } from "react";

// Handles connection to the chat room and anything else
class PopChat {
  static defaultGlobal = "pop-global";

  CHAT_HISTORY_MAX_LENGTH = 100;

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
    console.log("Setting up chat events");

    const chatRoom = await this.colyseusClient.joinOrCreate(
      this.chatRoom || PopChat.defaultGlobal
    );

    chatRoom.onMessage("history-data", (historyData) => {
      console.log("Receiving Chat History", historyData);
      this.chatHistory = historyData;
      this.setChatData(historyData);
    });

    // Receive Broadcast on the frontend
    chatRoom.onMessage("chat-messages", (messagePayload) => {
      // Push the message into histor to serve it back later
      console.log("Chat message");
      this.addMessageToChatHistory(messagePayload.message);
      console.log(this.chatHistory);

      this.setChatData((currentHistory) => {
        return [...currentHistory, messagePayload.message];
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
