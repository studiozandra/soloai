<script lang="ts">
  interface Props {
    distanceTop?: string;
    distanceLeft?: string;
  }

  let { distanceTop = "top-5", distanceLeft = "left-1" }: Props = $props();
</script>

<div class="font-bold tracking-tight relative inline-block">
  <div class="block logo-primary outline-text w-max drop-shadow-md">Be Smart</div>
  <div class="absolute logo-secondary {distanceLeft} {distanceTop} w-max transform translate-x-1 translate-y-1 outline-text drop-shadow-md">on Social</div>
</div>

<style lang="postcss">
  .outline-text {
    text-shadow: 
      -1px -1px 0 #fff,  
      1px -1px 0 #fff,
      -1px 1px 0 #fff,
      1px 1px 0 #fff
  }
  .logo-primary {
    color: #0068FF;
  }
  .logo-secondary {
    color: #4539A0;
  }

</style>