<script lang="ts">
	import { isItBot } from "$lib/helpers/helpers";
	import { onMount } from "svelte";

	interface Props {
		noBots?: boolean;
		children?: import('svelte').Snippet;
	}

	let { noBots = false, children }: Props = $props();
	let show = $state(true);
		
	onMount(() => {
		show = !noBots || (noBots && !isItBot());
	});

</script>

{#if typeof window !== "undefined" && show}
	{@render children?.()}
{/if}