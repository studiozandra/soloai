<script lang="ts">
  import type { PageData } from './$types';
	import { onMount } from 'svelte';
    
  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();
  onMount(() => {
      console.log(data);
      // if data.paymentSession.url is not null, then redirect to that url
      if (data?.paymentSession?.url) {
        window.location.href = data.paymentSession.url;
      }
  });
</script>

<h1>Checkout</h1>
