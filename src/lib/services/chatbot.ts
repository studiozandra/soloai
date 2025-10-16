import * as m from '../paraglide/messages.js';

let websiteId = 'YOUR_WEBSITE_ID';

export function setWebsiteId(id: string) {
  websiteId = id;
}

export function getConfig(websiteId: string) {
  const url = `https://www.lupinlearn.org/api/chatbot/${websiteId}/config`;
  return fetch(url, {
    method: 'GET',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${websiteId}`
    },
  })
    .then((res) => res.json())
    .catch((err) => {
      console.error('Error:', err);
      return null;
    });
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function sendMessage (messages: any[]) {
  const url = `https://www.lupinlearn.org/api/chatbot/${websiteId}/messages`;
  
  return fetch(url, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${websiteId}`
    },
    body: JSON.stringify({ messages }),
  })
    .then(async (res) => {
        const data = await res.json();
        const botResponse = data.message;
        return [...messages, { sender: 'bot', text: botResponse }];
    })
    .catch((err) => {
      console.error('Error:', err);
      return [...messages, { sender: 'bot', text: m.chatbot_error_message()}];
    });
};