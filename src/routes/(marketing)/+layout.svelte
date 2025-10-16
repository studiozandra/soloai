<script lang="ts">
	import smoothScroll from "$lib/helpers/smoothScroll";
	import TopMenu from '$lib/components/TopMenu.svelte';
	import CaptureContactPopup from "$lib/components/CaptureContactPopup.svelte";
	import { onMount, setContext } from "svelte";
	import type { TimerContext } from "$lib/datatypes";
	import Footer from "$lib/components/Footer.svelte";
	import type { LayoutData } from './$types';
	
	interface Props {
		data: LayoutData;
		children?: import('svelte').Snippet;
	}

	let { data, children }: Props = $props();

  let hasScrolled = $state(false);
	const scrolled = $derived(hasScrolled ? 'shadow-md z-10 dark:bg-neutral dark:text-neutral-content' : '');

	function onScroll(element: UIEvent) {
		const el = element.currentTarget as HTMLElement;
		if (el) {
			hasScrolled = el.scrollTop > 0;
		};
	}

	let visible = $state(false);
	let timer: NodeJS.Timeout | null = null;

	const timerContext: TimerContext = {
		getTimer: () => timer,
		setTimer: (newTimer) => timer = newTimer
	};

	setContext<TimerContext>('timer', timerContext);

	onMount(() => {
		const newTimer = setTimeout(() => {
			visible = true;
		}, 5000);
		timerContext.setTimer(newTimer);

		return () => {
			const currentTimer = timerContext.getTimer();
			if (currentTimer) clearTimeout(currentTimer);
		};
	});

</script>
<CaptureContactPopup {visible} />
<div class="flex flex-col h-screen" use:smoothScroll={{containerSelector: "#lupinmain"}}>
	<div class="{scrolled} bg-base-300">
		<TopMenu alert={data.topAlert} />
	</div>
	<!-- svelte-ignore a11y_click_events_have_key_events -->
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div id="lupinmain" class="flex-1 overflow-y-auto z-5" onscroll={(el) => onScroll(el)}>
		<div id="lupinmaintop"></div>
			{@render children?.()}
		<Footer/>
	</div>
</div>