import type { Action } from 'svelte/action';
import { pushState } from '$app/navigation';

type SmoothScrollParams = {
  containerSelector?: string;
};

export const scrollToElement = (targetElement: HTMLElement, container: HTMLElement | Window, updateHistory: boolean = true) => {
  // Handle both container element and window scrolling
  if (container === window) {
    targetElement.scrollIntoView({
      behavior: 'smooth',
      block: 'start'
    });
  } else {
    const containerEl = container as HTMLElement;
    const containerRect = containerEl.getBoundingClientRect();
    const targetRect = targetElement.getBoundingClientRect();
    const scrollTop = targetRect.top - containerRect.top + containerEl.scrollTop;

    containerEl.scrollTo({
      top: scrollTop,
      behavior: 'smooth'
    });
  }

  if (updateHistory) {
    const newUrl = `${window.location.pathname}${window.location.search}#${targetElement.id}`;
    pushState(newUrl, { scrollTop: targetElement.id });
  }
};

export const smoothScroll: Action<HTMLElement, SmoothScrollParams> = (node, params: SmoothScrollParams) => {
  const containerSelector = params.containerSelector || '#lupinmain';

  const handleClick = (event: MouseEvent) => {
    const anchor = (event.target as HTMLElement).closest('a');
    if (!anchor) return;

    const href = anchor.getAttribute('href');
    
    // Check if it's a hash link
    if (href && href.includes('#')) {
      const [path, hash] = href.split('#');
      const targetId = hash?.split('?')[0];
      
      if (!targetId) return;
      
      const currentPath = window.location.pathname;
      
      // Determine if we should handle this click
      // Case 1: Just a hash (#anchor)
      // Case 2: Current path with hash (/current/path#anchor or /fr#anchor)
      // Case 3: Root with hash (/#anchor)
      
      // Normalize paths for comparison (remove trailing slash and handle full URLs)
      const normalizePath = (p: string) => {
        // Handle full URLs - extract just the pathname
        if (p.startsWith('http://') || p.startsWith('https://')) {
          try {
            const url = new URL(p);
            p = url.pathname;
          } catch (e) {
            // If URL parsing fails, use as is
          }
        }
        if (p === '' || p === '/') return '/';
        return p.endsWith('/') ? p.slice(0, -1) : p;
      };
      
      const normalizedCurrent = normalizePath(currentPath);
      const normalizedTarget = normalizePath(path);
      
      // Check if we're on the home page (either /, /en, /fr, etc.)
      const isHomePage = (p: string) => {
        return p === '/' || p.match(/^\/[a-z]{2,3}$/i);
      };
      
      const currentIsHome = isHomePage(normalizedCurrent);
      const targetIsHome = normalizedTarget === '' || isHomePage(normalizedTarget);
      
      // Should handle if:
      // - No path specified (just #anchor)
      // - Same exact path
      // - Both are home pages (regardless of locale)
      const shouldHandle = !path || 
                          normalizedTarget === normalizedCurrent ||
                          (currentIsHome && targetIsHome);
      
      if (shouldHandle) {
        event.preventDefault();
        const container = document.querySelector(containerSelector) as HTMLElement;
        const targetElement = document.getElementById(targetId);

        if (targetElement) {
          // Use container if available, otherwise use window
          scrollToElement(targetElement, container || window);
        }
      }
    }
  };

  const handleScroll = (targetId: string, updateHistory: boolean = true) => {
    const container = document.querySelector(containerSelector) as HTMLElement;
    const targetElement = document.getElementById(targetId);
    
    if (targetElement) {
      // Use container if available, otherwise use window
      scrollToElement(targetElement, container || window, updateHistory);
    }
  };

  const handlePopState = (event: PopStateEvent) => {
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1).split("?")[0];
      // Small delay to ensure DOM is ready
      setTimeout(() => handleScroll(targetId, false), 100);
    }
  };

  const handleInitialScroll = () => {
    if (window.location.hash) {
      const targetId = window.location.hash.slice(1).split("?")[0];
      // Delay to ensure DOM is fully loaded
      setTimeout(() => handleScroll(targetId, false), 300);
    }
  };

  node.addEventListener('click', handleClick);
  window.addEventListener('popstate', handlePopState);
  
  // Handle initial scroll on page load
  handleInitialScroll();

  return {
    destroy() {
      node.removeEventListener('click', handleClick);
      window.removeEventListener('popstate', handlePopState);
    },
    // update(newParams: SmoothScrollParams) {
    //   // Update params if needed
    // }
  };
};

export default smoothScroll;