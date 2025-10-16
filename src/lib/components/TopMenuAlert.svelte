<script lang="ts">
  import { SquareX } from 'lucide-svelte';
  import { onMount } from 'svelte';
  import { marked } from 'marked';
  import type { HomepageAlert } from '$lib/services/strapi-types';
  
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
  
  function formatAlertContent(content: string): string {
    // Convert markdown to HTML
    // Configure marked to not wrap in <p> tags for inline content
    marked.setOptions({
      breaks: true,
      gfm: true,
      async: false
    });
    
    // Parse markdown synchronously - parseInline doesn't wrap in <p> tags
    const html = marked.parseInline(content) as string;
    
    return html;
  }
  
  interface Props {
    alert?: HomepageAlert | null;
    fallbackContent?: string;
    onClose?: () => void;
  }
  
  let { alert, fallbackContent, onClose }: Props = $props();
  let isVisible = $state(true);
  let isDismissed = $state(false);
  
  onMount(() => {
    if (alert && alert.dismissible) {
      isDismissed = isAlertDismissed(alert.documentId);
      isVisible = !isDismissed;
    }
  });
  
  function handleClose() {
    if (alert) {
      dismissAlert(alert.documentId);
    }
    isVisible = false;
    onClose?.();
  }
  
  function getAlertClass(type?: string) {
    const baseClasses = 'py-1.5 text-sm alert rounded-none border-none flex flex-row justify-center';
    
    if (!type || type === 'info') {
      return `${baseClasses} bg-neutral dark:bg-slate-500 text-neutral-content`;
    }
    
    switch (type) {
      case 'warning':
        return `${baseClasses} bg-yellow-500 dark:bg-yellow-600 text-white`;
      case 'success':
        return `${baseClasses} bg-green-500 dark:bg-green-600 text-white`;
      case 'error':
        return `${baseClasses} bg-red-500 dark:bg-red-600 text-white`;
      case 'promotion':
        return `${baseClasses} bg-gradient-to-r from-purple-500 to-pink-500 dark:from-purple-600 dark:to-pink-600 text-white`;
      default:
        return `${baseClasses} bg-neutral dark:bg-slate-500 text-neutral-content`;
    }
  }
  
  // Use alert content if available, otherwise fallback
  const displayContent = $derived(alert?.content ? formatAlertContent(alert.content) : fallbackContent);
  const alertType = $derived(alert?.type);
  const showAlert = $derived(isVisible && (alert || fallbackContent));
</script>

{#if showAlert}
  <div role="alert" class={getAlertClass(alertType)}>
    <div class="flex items-center gap-2">
      {#if displayContent}
        {@html displayContent}
      {/if}
      {#if alert?.ctaButton}
        <a 
          href={alert.ctaButton.url}
          target={alert.ctaButton.openInNewTab ? '_blank' : '_self'}
          rel={alert.ctaButton.openInNewTab ? 'noopener noreferrer' : undefined}
          class="ml-2 underline hover:no-underline"
        >
          {alert.ctaButton.text}
        </a>
      {/if}
    </div>
    <div>
      <button 
        aria-label="Close banner" 
        class="btn btn-sm btn-ghost" 
        onclick={handleClose}
      >
        <SquareX/>
      </button>
    </div>
  </div>
{/if}