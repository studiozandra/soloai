<script lang="ts">
  import { onMount } from 'svelte';
  import type { HomepageAlert } from '$lib/services/strapi-types';
  import { localizeUrl, getLocale } from '$lib/paraglide/runtime';
  
  // Alert dismissal functions
  function dismissAlert(alertId: string): void {
    if (typeof window === 'undefined') return;
    
    const dismissedAlerts = JSON.parse(
      localStorage.getItem('dismissedAlerts') || '[]'
    );
    
    if (!dismissedAlerts.includes(alertId)) {
      dismissedAlerts.push(alertId);
      localStorage.setItem('dismissedAlerts', JSON.stringify(dismissedAlerts));
    }
  }
  
  function isAlertDismissed(alertId: string): boolean {
    if (typeof window === 'undefined') return false;
    
    const dismissedAlerts = JSON.parse(
      localStorage.getItem('dismissedAlerts') || '[]'
    );
    
    return dismissedAlerts.includes(alertId);
  }
  
  function formatAlertContent(content: Array<{
    type: string;
    children: Array<{
      text: string;
      type: string;
      bold?: boolean;
    }>;
  }>): string {
    // Convert Strapi rich text blocks to HTML
    return content.map(block => {
      if (block.type === 'paragraph') {
        const paragraphContent = block.children.map(child => {
          let text = child.text;
          if (child.bold) {
            text = `<strong>${text}</strong>`;
          }
          return text;
        }).join('');
        return `<p>${paragraphContent}</p>`;
      }
      return '';
    }).join('');
  }
  
  interface Props {
    alert: HomepageAlert | null;
  }
  
  let { alert }: Props = $props();
  let isVisible = $state(true);
  let isDismissed = $state(false);
  
  onMount(() => {
    if (alert && alert.dismissible) {
      isDismissed = isAlertDismissed(alert.documentId);
      isVisible = !isDismissed;
    }
  });
  
  function handleDismiss() {
    if (alert) {
      dismissAlert(alert.documentId);
      isVisible = false;
    }
  }
  
  function getAlertClass(type: string) {
    const baseClasses = 'relative w-full px-4 py-3 rounded-lg shadow-md';
    
    switch (type) {
      case 'info':
        return `${baseClasses} bg-blue-50 dark:bg-blue-900/20 text-blue-800 dark:text-blue-200 border border-blue-200 dark:border-blue-800`;
      case 'warning':
        return `${baseClasses} bg-yellow-50 dark:bg-yellow-900/20 text-yellow-800 dark:text-yellow-200 border border-yellow-200 dark:border-yellow-800`;
      case 'success':
        return `${baseClasses} bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200 border border-green-200 dark:border-green-800`;
      case 'error':
        return `${baseClasses} bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-200 border border-red-200 dark:border-red-800`;
      case 'promotion':
        return `${baseClasses} bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 text-purple-800 dark:text-purple-200 border border-purple-200 dark:border-purple-800`;
      default:
        return `${baseClasses} bg-gray-50 dark:bg-gray-900/20 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-800`;
    }
  }
  
  function getIconForType(type: string) {
    switch (type) {
      case 'info':
        return `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clip-rule="evenodd"></path></svg>`;
      case 'warning':
        return `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clip-rule="evenodd"></path></svg>`;
      case 'success':
        return `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path></svg>`;
      case 'error':
        return `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clip-rule="evenodd"></path></svg>`;
      case 'promotion':
        return `<svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"></path></svg>`;
      default:
        return '';
    }
  }
  
  function getLocalizedCtaUrl(url: string): string {
    // Localize the CTA button URL using the current locale
    const currentLocale = getLocale();
    const localizedUrl = localizeUrl(url, { locale: currentLocale });
    return localizedUrl.pathname;
  }
</script>

{#if alert && isVisible}
  <div class={getAlertClass(alert.type)} role="alert">
    <div class="flex items-start">
      <!-- Icon -->
      <div class="flex-shrink-0 mr-3">
        {@html getIconForType(alert.type)}
      </div>
      
      <!-- Content -->
      <div class="flex-1">
        {#if alert.title}
          <h3 class="font-semibold mb-1">{alert.title}</h3>
        {/if}
        
        <div class="prose prose-sm dark:prose-invert max-w-none">
          {@html formatAlertContent(alert.content)}
        </div>
        
        {#if alert.ctaButton}
          <a 
            href={getLocalizedCtaUrl(alert.ctaButton.url)}
            target={alert.ctaButton.openInNewTab ? '_blank' : '_self'}
            rel={alert.ctaButton.openInNewTab ? 'noopener noreferrer' : undefined}
            class="inline-flex items-center mt-3 px-4 py-2 rounded-md bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm font-medium transition-colors"
          >
            {alert.ctaButton.text}
            {#if alert.ctaButton.openInNewTab}
              <svg class="ml-2 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
              </svg>
            {/if}
          </a>
        {/if}
      </div>
      
      <!-- Dismiss button -->
      {#if alert.dismissible}
        <button
          onclick={handleDismiss}
          class="flex-shrink-0 ml-4 p-1 rounded-md hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          aria-label="Dismiss alert"
        >
          <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
            <path fill-rule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clip-rule="evenodd"></path>
          </svg>
        </button>
      {/if}
    </div>
  </div>
{/if}