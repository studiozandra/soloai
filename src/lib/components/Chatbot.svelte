<!-- src/lib/Chatbot.svelte -->
<script lang="ts">
  import { onMount, onDestroy } from 'svelte';
  import * as m from '../paraglide/messages.js';
  import { setLocale, isLocale } from "../paraglide/runtime.js";
  import * as chatbot from '../services/chatbot.js';

  interface Props {
    primaryColor?: string;
    welcomeMessage?: string;
    websiteId?: string;
    open?: string;
    position?: string;
  }

  let {
    primaryColor = '#007aff',
    welcomeMessage = $bindable(""),
    websiteId = "",
    open = "false",
    position = "20:-20:350:500"
  }: Props = $props();

  const { left, right, bottom, top, width, maxheight } = positionArray(position);

  let isOpen: boolean = $state(false);
  // Detect if the browser is in RTL mode
  let isRTL = $state(false);
  let messages: { sender: 'user' | 'bot'; text: string }[] = $state([]);
  let userInput: string = $state('');


  $effect(() => {
    if (messages) {
      scrollToBottom();
    }
  });

  const toggleChat = (): void => {
    isOpen = !isOpen;
    if (isOpen) {
      scrollToBottom();
    }
  };

  async function sendMessage () {
    if (userInput.trim() === '') return;
    messages = [...messages, { sender: 'user', text: userInput }];
    userInput = '';
    messages = await chatbot.sendMessage(messages);
  };

  function scrollToBottom() {
    setTimeout(() => {
      const messagesContainer = document.getElementById('lupinlearn-chatbot-messages');
      if (messagesContainer) messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }, 50);
  }

  function positionArray(position: string) {
    const [x, y, width, maxheight] = position.split(':').map((n) => parseInt(n));
    const left = x < 0 ? `${-x}px` : `0px`;
    const right = x >= 0 ? `${x}px` : `0px`;
    const bottom = y < 0 ? `${-y}px` : `0px`;
    const top = y >= 0 ? `${y}px` : `0px`;
    return { left, right, bottom, top, width: `${width}px`, maxheight: `${maxheight}px` };
  }

  onMount(() => {
    chatbot.setWebsiteId(websiteId);
    isRTL = document.documentElement.getAttribute('dir') === 'rtl';
    const language = document.documentElement.lang;
    if (language !== "en" && isLocale(language)) {
      setLocale(language);
    }
    welcomeMessage = m.chatbot_welcome_message();
    
    if (messages.length === 0) {
      // Add welcome message from bot
      messages.push(
        { sender: 'bot', text: welcomeMessage },
        { sender: 'user', text: m.chatbot_mock_message1() },
        { sender: 'bot', text: m.chatbot_mock_message2() },
        { sender: 'user', text: m.chatbot_mock_message3() },
        { sender: 'bot', text: m.chatbot_mock_message4() },
        { sender: 'user', text: m.chatbot_mock_message5() },
      );
    }

    if (open === "true" && !isOpen) {
      toggleChat();
    }
  });

  // Destroy the component
  onDestroy(() => {
    isOpen = false;
    // Remove the chatbot-container from the DOM
    const chatBot = document.querySelector('.chatbot-container');
    if (chatBot) chatBot.remove();
  });
</script>

<!-- Chat Container -->
<div class="lupinlearn-chatbot-container" style="--lupinlearn-primary-color: {primaryColor}; --lupinlearn-left: {left}; --lupinlearn-right: {right}; --lupinlearn-bottom: {bottom}; --lupinlearn-top: {top}; --lupinlearn-width: {width}; --lupinlearn-maxheight:{maxheight}">
  <!-- Chat Button -->
  <button class="lupinlearn-chatbot-button {isRTL ? 'lupinlearn-chatbot-button-rtl' : ''}" onclick={toggleChat}>
    <img src="https://www.lupinlearn.org/icons/aitools/chatbot-avatar.webp" alt="Chatbot Avatar" class="lupinlearn-chatbot-avatar"/>
  </button>

  <!-- Chat Window -->
  {#if isOpen}
    <div class="lupinlearn-chatbot-window {isRTL ? 'lupinlearn-chatbot-window-rtl' : ''}">
      <div class="lupinlearn-chatbot-header">
        {m.chatbot_chat_title()}
      </div>
      <div id="lupinlearn-chatbot-messages" class="lupinlearn-chatbot-messages">
        {#each messages as msg, i}
          <div class="lupinlearn-message {'lupinlearn-message-' + msg.sender} {isRTL ? 'lupinlearn-message-' + msg.sender + '-rtl' : ''}">
            <p>{@html msg.text}</p>
          </div>
        {/each}
      </div>
      <div class="lupinlearn-chat-input-container">
        <input 
          type="text" 
          class="lupinlearn-chat-input {isRTL ? 'lupinlearn-chat-input-rtl' : ''}" 
          placeholder="{m.chatbot_input_placeholder()}..." 
          bind:value={userInput}
          onkeydown={(e) => e.key === 'Enter' && sendMessage()}>
        <label for="file-upload" class="lupinlearn-file-upload-label">
          <svg xmlns="http://www.w3.org/2000/svg" transform="rotate(-45)" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M21.44 11.05l-6.43 6.43a5.25 5.25 0 0 1-7.43-7.43l6.44-6.44a3.5 3.5 0 0 1 4.95 4.95l-6.44 6.43a1.75 1.75 0 0 1-2.47-2.47l6.44-6.43" />
          </svg>
        </label>
        <input type="file" id="file-upload" class="lupinlearn-file-upload">
        <button 
          class="lupinlearn-send-button {isRTL ? 'lupinlearn-send-button-rtl' : ''}"
          onclick={sendMessage}>
            {#if isRTL}
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <line x1="2" y1="2" x2="13" y2="13"></line>
                <polygon points="2 2 9 22 13 13 22 9 2 2"></polygon>
              </svg>
            {:else}
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <line x1="22" y1="2" x2="11" y2="13"></line>
                  <polygon points="22 2 15 22 11 13 2 9 22 2"></polygon>
              </svg>
            {/if}
        </button>
      </div>
    </div>
  {/if}
</div>


<style>
  .lupinlearn-chatbot-container {
    --lupinlearn-primary-color: #007aff; /* Default value */
  }

  .lupinlearn-chatbot-container-hide {
    display: none;
  }

  .lupinlearn-chatbot-button {
    position: fixed;
    bottom: var(--lupinlearn-bottom);
    right: var(--lupinlearn-right);
    background-color: var(--lupinlearn-primary-color);
    color: white;
    border: none;
    border-radius: 50%;
    width: 60px;
    height: 60px;
    font-size: 24px;
    cursor: pointer;
    z-index: 1000;
  }

  .lupinlearn-chatbot-button-rtl {
    right: unset;
    left: var(--lupinlearn-right);
  }

  .lupinlearn-chatbot-window {
    position: fixed;
    bottom: calc(var(--lupinlearn-bottom) + 70px);
    right: var(--lupinlearn-right);
    width: var(--lupinlearn-width);
    max-height: var(--lupinlearn-maxheight);
    background-color: white;
    border: 1px solid #ccc;
    border-radius: 10px;
    display: flex;
    flex-direction: column;
    z-index: 1000;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.2);
  }

  .lupinlearn-chatbot-window-rtl {
    right: unset;
    left: var(--lupinlearn-right);
    text-align: right;
  }

  .lupinlearn-chatbot-header {
    padding: 10px;
    background-color: var(--lupinlearn-primary-color);
    color: white;
    font-weight: bold;
    border-top-left-radius: 10px;
    border-top-right-radius: 10px;
  }

  .lupinlearn-chatbot-avatar {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    border: 4px solid white; /* Outer white ring */
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2); /* Add shadow */
  }

  .lupinlearn-chatbot-messages {
    flex: 1;
    padding: 10px;
    overflow-y: auto;
    background-color: #f9f9f9;
    display: flex;
    flex-direction: column;
    scroll-behavior: smooth;
  }

  .lupinlearn-message {
    margin-bottom: 10px;
    max-width: 80%;
    word-wrap: break-word;
    padding: 8px 12px;
    border-radius: 15px;
    align-self: flex-start;
  }

  .lupinlearn-message-user {
    background-color: var(--lupinlearn-primary-color);
    color: white;
    border-bottom-right-radius: 0;
    align-self: flex-end;
  }

  .lupinlearn-message-user-rtl {
    align-self: flex-start;
  }

  .lupinlearn-message-bot {
    background-color: #e5e5ea;
    color: black;
    border-bottom-left-radius: 0;
  }

  .lupinlearn-message-bot-rtl {
    align-self: flex-end;
  }

  .lupinlearn-chatbot-input {
    display: flex;
    border-top: 1px solid #ccc;
  }

  .lupinlearn-chat-input-container {
      display: flex;
      background-color: white;
      border-radius: 25px;
      padding: 10px;
      box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  }

  .lupinlearn-chat-input {
      border: none;
      outline: none;
      font-size: 16px;
      padding: 10px;
      flex-grow: 1;
      margin-right: 16px;
  }
  .lupinlearn-chat-input-rtl {
      margin-right: 0;
      margin-left: 16px;
  }
  .lupinlearn-chat-input:focus {
      border: none;
      outline: none;
  }
  .lupinlearn-file-upload-label {
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: #4CAF50;
      color: white;
      padding: 10px;
      border-radius: 50%;
      cursor: pointer;
      transition: background-color 0.3s;
  }
  .lupinlearn-file-upload-label:hover {
      background-color: #45a049;
  }
  .lupinlearn-file-upload {
      display: none;
  }
  .lupinlearn-send-button {
      background-color: #008CBA;
      border: none;
      color: white;
      padding: 10px;
      border-radius: 50%;
      cursor: pointer;
      margin-left: 10px;
      transition: background-color 0.3s;
  }
  .lupinlearn-send-button-rtl {
      margin-left: 0;
      margin-right: 10px;
  }
  .lupinlearn-send-button:hover {
      background-color: #007B9A;
  }
</style>


