<script>
  import { onMount, onDestroy } from 'svelte';
  import Handsontable from 'handsontable/base';
  import 'handsontable/dist/handsontable.full.min.css';

  // @ts-ignore
  let hotInstance;
  // @ts-ignore
  let container = $state();

  // Sample data for the table
  let data = [
    ['', 'Ford', 'Volvo', 'Toyota', 'Honda'],
    ['2016', 10, 11, 12, 13],
    ['2017', 20, 11, 14, 13],
    ['2018', 30, 15, 12, 13],
  ];

  onMount(() => {
    // Initialize Handsontable
    // @ts-ignore
    hotInstance = new Handsontable(container, {
      data: data,
      rowHeaders: true,
      colHeaders: true,
      licenseKey: 'non-commercial-and-evaluation', // Use your license key here
    });
  });

  onDestroy(() => {
    // Clean up the Handsontable instance
    // @ts-ignore
    if (hotInstance) {
      hotInstance.destroy();
    }
  });
</script>

<style>
  /* Optional: Adjust the container's dimensions */
  div {
    width: 100%;
    height: 300px;
  }
</style>

<!-- Bind the container div to the 'container' variable -->
 <p>Handsontable example</p>
<div bind:this={container}></div>
