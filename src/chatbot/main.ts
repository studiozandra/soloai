/* eslint-disable @typescript-eslint/no-explicit-any */
import { getConfig } from '../lib/services/chatbot';
import Chatbot from '../lib/components/Chatbot.svelte';
import { mount } from "svelte";

let chatbotInstance: Chatbot | null = null;

function initLupinLearnChatbot(options: {
  target?: HTMLElement;
  props?: {
    primaryColor?: string;
    secondaryColor?: string;
    welcomeMessage?: string;
    websiteId?: string;
    open?: string;
    position?: string;
    hidden?: boolean;
    [key: string]: any;
  };
} = {}) {
  if (chatbotInstance) {
    // Chatbot is already initialized
    console.error('Chatbot is already initialized');
    return;
  }

  const initialize = () => {
    const scriptUrl = findScriptUrl();
    const styleUrl = findStyleUrl();
    if (scriptUrl && scriptUrl.length > 0 && styleUrl.length === 0) {
      const cssHref = scriptUrl[0].replace('.iife.js', '.css');
      injectCSS(cssHref);
    }
    
    if (scriptUrl && scriptUrl.length > 0) {
      const params = getScriptParams(scriptUrl[0]);
      const websiteId = params.websiteId || options.props?.websiteId;
      const open = params.open || options.props?.open;
      const position = params.position || options.props?.position;
  
      if (!websiteId) {
        console.error('Chatbot initialization failed: No websiteId provided');
        return;
      }
  
      if (!getChatBotElement()) {
        const targetElement = options.target || createDefaultTarget();
        chatbotInstance = mount(Chatbot, {
                  target: targetElement,
                  props: {...options.props, websiteId, open, position },
                });
      }

      getConfig(websiteId).then((config) => {
        if (config) interceptUrlChange(config);
      })
    }
  };

  if (document.readyState === 'loading' || !document.body) {
    document.addEventListener('DOMContentLoaded', initialize);
  } else {
    initialize();
  }
}

function interceptUrlChange(config: any) {
  const originalPushState = history.pushState;
  const originalReplaceState = history.replaceState;

  history.pushState = function (...args) {
    const result = originalPushState.apply(this, args);
    window.dispatchEvent(new Event('locationchange'));
    return result;
  };

  history.replaceState = function (...args) {
    const result = originalReplaceState.apply(this, args);
    window.dispatchEvent(new Event('locationchange'));
    return result;
  };

  window.addEventListener('popstate', () => {
    window.dispatchEvent(new Event('locationchange'));
  });

  // Listen for the custom 'locationchange' event
  window.addEventListener('locationchange', handleUrlChange);

  function handleUrlChange() {
    const currentUrl = window.location.href;
    if (shouldShowChatbot(config.allowedUrl, currentUrl)) {
      const chatbotElement = getChatBotElement();
      if (chatbotElement) {
        // Remove the "lupinlearn-hidden" class to show the chatbot
        chatbotElement.classList.remove('lupinlearn-chatbot-container-hide');
      }
    } else {
      const chatbotElement = getChatBotElement();
      if (chatbotElement) {
        // Add the "lupinlearn-hidden" class to show the chatbot
        chatbotElement.classList.add('lupinlearn-chatbot-container-hide');
      }
    }
  }

  function shouldShowChatbot(allowedUrl: string[], url:string) {
    // Replace this logic with your own condition
    // For example, show chatbot on '/chatbot' page
    return allowedUrl.some((allowed) => url.includes(allowed));
  }

  // Initial check on page load
  handleUrlChange();
}

function createDefaultTarget(): HTMLElement {
  const div = document.createElement('div');
  document.body.appendChild(div);
  return div;
}

function injectCSS(href: string): void {
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = href;
  document.head.appendChild(link);
}

function getChatBotElement(): Element | null {
  // Find the chatbot based on the class name "chatbot-container"
  return document.querySelector('.lupinlearn-chatbot-container');
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
function injectJS(href:string): void {
  const script = document.createElement('script');
  script.src = href;
  document.head.appendChild(script);
}

function findScriptUrl(): string[] {
  const scripts = Array.from(document.getElementsByTagName('script'));
  if (scripts && scripts.length > 0) {
    const srcs = scripts.filter((script) => script.src.includes('chatbot-widget.iife.js')).map((script) => script.src);
    return srcs;
  }
  return [];
}

function findStyleUrl(): string[] {
  const links = Array.from(document.getElementsByTagName('link'));
  if (links && links.length > 0) {
    const hrefs = links.filter((link) => link.href.includes('chatbot-widget.css')).map((link) => link.href);
    return hrefs;
  }
  return [];
}

function getScriptParams(scriptUrl: string): { [key: string]: string } {
  const url = new URL(scriptUrl);
  const params = Object.fromEntries(url.searchParams.entries());
  return params;
}

// Automatically initialize the chatbot
// Intercept URL changes and show/hide the chatbot based on the URL
(function() {
  initLupinLearnChatbot();
})();

// Export initChatbot for manual initialization if needed
export { initLupinLearnChatbot };