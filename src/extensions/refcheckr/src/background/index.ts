// src/background/index.ts
import { identifyUser } from '../lib/services/verification';

// Create context menu on install
chrome.runtime.onInstalled.addListener(() => {
    chrome.contextMenus.create({
        id: 'refcheckr-verify',
        title: 'RefCheckr: Verify Claim',
        contexts: ['selection']
    });
});

// Open side panel on icon click
chrome.action.onClicked.addListener((tab) => {
    if (tab.id) {
        // Just open the side panel, do NOT set isNewRequest
        chrome.sidePanel.open({ tabId: tab.id });
    }
});

// Handle context menu click
chrome.contextMenus.onClicked.addListener((info: chrome.contextMenus.OnClickData, tab?: chrome.tabs.Tab) => {
    if (info.menuItemId === 'refcheckr-verify' && info.selectionText) {
        // 1. Save selection to storage and flag as NEW request
        chrome.storage.local.set({
            selectedClaim: info.selectionText,
            isNewRequest: true, // This tells the side panel to start a new scan
            verificationStatus: 'scanning'
        });

        // 2. Open Side Panel
        if (tab?.id) {
            chrome.sidePanel.open({ tabId: tab.id });
        }
    }
});

// Handle identity updates from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.type === 'PAGE_ORIGIN' && message.origin) {
        chrome.storage.local.set({ pageOrigin: message.origin });
    }
    if (message.type === 'IDENTIFY_USER' && message.email) {
        chrome.storage.local.get(['manualSignOut'], (result) => {
            if (result.manualSignOut) {
                return;
            }
            console.log('[Background] Received user identity:', message.email);

            // 1. Save to local storage for the extension UI
            chrome.storage.local.set({ userEmail: message.email, manualSignOut: false });

            // 2. Sync with backend (Lead Capture)
            identifyUser(message.email).then(result => {
                console.log('[Background] Identity sync result:', result);
            });
        });
    }
});
