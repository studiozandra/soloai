<script lang="ts">
  interface Props {
    cards?: any[];
    direction?: string;
  }

  let { cards = [], direction = 'scrolling-down' }: Props = $props();
</script>

<!-- Column scrolling up -->
<div class="column">
  <div class="cards {direction}">
    {#each cards as card}
      <div class="card">{card.content}</div>
    {/each}
  </div>
</div>

<style lang="postcss">
  .column {
    flex: 1;
    overflow: hidden;
    position: relative;
  }

  .cards {
    position: absolute;
    width: 100%;
    height: 200%; /* To accommodate the duplicated cards */
  }

  .cards.scrolling-up {
    animation: scroll-up 10s linear infinite;
  }

  .cards.scrolling-down {
    animation: scroll-down 10s linear infinite;
  }

  .card {
    height: 100px; /* Adjust the card height as needed */
    display: flex;
    align-items: center;
    justify-content: center;
    border: 1px solid #ccc;
    box-sizing: border-box;
  }

  @keyframes scroll-up {
    from {
      transform: translateY(0);
    }
    to {
      transform: translateY(-50%);
    }
  }

  @keyframes scroll-down {
    from {
      transform: translateY(-50%);
    }
    to {
      transform: translateY(0);
    }
  }
</style>