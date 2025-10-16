<script lang="ts">
	import { cost, credits, dashboard_aitool_creditspurchased, dashboard_loading, date, description } from "$lib/paraglide/messages";
	import type { PageData } from "./$types";
  interface Props {
    data: PageData;
  }

  let { data }: Props = $props();
</script>

<section class="bg-base-300 flex flex-col h-screen overflow-auto pb-32 lg:pb-4">
  <div class="m-4 rounded-md bg-base-100 flex flex-col items-start justify-start">
    <div class="p-4">
      <h2 class="ll-app-h1">{dashboard_aitool_creditspurchased()}</h2>
    </div>
    <hr class="bg-secondary w-full">
    <div class="px-4 pb-4">
      {#if data.paymentSession}
        <div class="overflow-x-auto">
          <table class="table">
            <thead>
              <tr>
                <th>{date()}</th>
                <th>{credits()}</th>
                <th>{cost()}</th>
                <th>{description()}</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>{data.paymentSession.createdAt.toLocaleDateString()}</td>
                <td>{data.paymentSession.creditsLeft} / {data.paymentSession.credits}</td>
                <td>{new Intl.NumberFormat('en-US', {style: 'currency', currency: data.paymentSession.currency, maximumSignificantDigits: 2}).format(data.paymentSession.amount)}</td>
                <td>{data.paymentSession.description}</td>
              </tr>
            </tbody>
          </table>
        </div>
      {/if}
    </div>
  </div>
</section>
