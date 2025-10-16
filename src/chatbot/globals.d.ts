// src/globals.d.ts

export {};

declare global {
  interface Window {
    ChatbotWidget: {
      initChatbot: (options?: {
        target?: HTMLElement;
        props?: {
          primaryColor?: string;
          welcomeMessage?: string;
          onMessageSend?: (message: string) => void;
          [key: string]: string | ((message: string) => void) | undefined;
        };
      }) => void;
    };
  }
}