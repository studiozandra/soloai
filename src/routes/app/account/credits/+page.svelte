<!-- page.svelte -->
<script lang="ts">
  import Tenant from "$lib/components/Tenant.svelte";
  import { credits_used, dashboard_aitool_creditusage_h1, dashboard_aitool_buycredits, date, website } from "$lib/paraglide/messages";
  import type { PageData } from "./$types";
  import { goto } from "$app/navigation";
  import { browser } from "$app/environment";

  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();

  async function goToNextPage() {
      if (browser && data.pagination?.hasNextPage && data.pagination.nextCursor) {
          const url = new URL(window.location.href);
          url.searchParams.set('cursor', data.pagination.nextCursor);
          url.searchParams.set('direction', 'next');
          await goto(url.toString(), { keepFocus: true });
      }
  }

  async function goToPreviousPage() {
      if (browser && data.pagination?.hasPreviousPage) {
          const url = new URL(window.location.href);

          if (data.pagination.prevCursor) {
              url.searchParams.set('cursor', data.pagination.prevCursor);
              url.searchParams.set('direction', 'previous');
          } else {
              // Remove cursor and direction to go back to the first page
              url.searchParams.delete('cursor');
              url.searchParams.delete('direction');
          }

          await goto(url.toString(), { keepFocus: true });
      }
  }
</script>

<section class="bg-base-300 flex flex-col h-screen overflow-auto pb-32 lg:pb-4">
  <div class="m-4 rounded-md bg-base-100 flex flex-col items-start justify-start">
    <div class="p-4">
      <h2 class="ll-app-h1">{dashboard_aitool_buycredits()}</h2>
    </div>
    <hr class="bg-secondary w-full">
    <div class="px-4 pb-4">
      <!-- Pricing Details - config-driven (only shows for BSOS) -->
      <Tenant component="PricingDetails" silent />
    </div>
  </div>
  <div class="m-4 rounded-md bg-base-100 flex flex-col items-start justify-start">
    <div class="p-4">
        <h2 class="ll-app-h1">{dashboard_aitool_creditusage_h1()}</h2>
    </div>
    <hr class="bg-secondary w-full">
    <div class="p-4 w-full">
			{#if data.creditLogs && data.creditLogs.length > 0}
				<div class="overflow-x-auto">
					<table class="table">
						<thead>
								<tr>
										<th class="w-4">{date()}</th>
										<th class="w-4">{credits_used()}</th>
										<th>{website()}</th>
								</tr>
						</thead>
						<tbody>
								{#each data.creditLogs as log (log.runId)}
									<tr>
										<td class="w-4">{log.createdAt.toLocaleDateString()}</td>
										<td class="w-4">{log.credits}</td>
										<td>{log.url}</td>
									</tr>
								{/each}
						</tbody>
					</table>
				</div>

				<div class="join mt-4 w-full flex justify-center">
						<button 
								class="join-item btn btn-sm" 
								disabled={!data.pagination.hasPreviousPage}
								onclick={goToPreviousPage}
						>Previous</button>
						
						<button 
								class="join-item btn btn-sm"
								disabled={!data.pagination.hasNextPage}
								onclick={goToNextPage}
						>Next</button>
				</div>
			{:else}
					<p>No records found.</p>
			{/if}
	</div>
  </div>
</section>

<style lang="postcss">
  .table :where(:global(td)) {
      padding-top: 2px;
      padding-bottom: 2px;
      font-size: smaller;
  }
</style>
