<script lang="ts">
  import { onMount } from 'svelte';
  
  let currentTheme = $state<'winter' | 'dark'>('winter');
  
  onMount(() => {
    // Get the current theme from the document
    const htmlTheme = document.documentElement.getAttribute('data-theme');
    if (htmlTheme === 'dark') {
      currentTheme = 'dark';
    } else if (htmlTheme === 'winter') {
      currentTheme = 'winter';
    } else {
      // If no theme is set, check system preference
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      currentTheme = prefersDark ? 'dark' : 'winter';
      // Save this initial preference
      localStorage.setItem('theme', currentTheme);
      document.documentElement.setAttribute('data-theme', currentTheme);
    }
  });
  
  function toggleTheme() {
    currentTheme = currentTheme === 'winter' ? 'dark' : 'winter';
    document.documentElement.setAttribute('data-theme', currentTheme);
    localStorage.setItem('theme', currentTheme);
  }
</script>

<button 
  class="btn btn-circle btn-ghost"
  onclick={toggleTheme}
  aria-label="Toggle theme"
>
  {#if currentTheme === 'winter'}
    <!-- Sun icon for light mode -->
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
      <path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
    </svg>
  {:else}
    <!-- Moon icon for dark mode -->
    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor" class="w-6 h-6">
      <path stroke-linecap="round" stroke-linejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
    </svg>
  {/if}
</button>