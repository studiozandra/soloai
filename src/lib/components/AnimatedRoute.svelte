<script lang="ts">
    import { fade, blur } from "svelte/transition";
  	import type { Snippet } from "svelte";

    const { key, children }: { key: string, children: Snippet } = $props();

</script>

{#key key}
  <div transition:blur={{ duration: 250 }}>
    {@render children()}
  </div>
{/key}