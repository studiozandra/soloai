<script lang="ts">
	function handleError(event: Event) {
    if (event.target) {
      const target = event.target as HTMLImageElement;
      target.src = image.src; // Set the source to the fallback image
    }
  }

  interface Props {
    image: any;
    classes?: string;
  }

  let { image = $bindable(), classes = "" }: Props = $props();
  let updImage = $derived.by(() => {
    let img = { ...image };
    if (!img.src && img.icon) {
      img.src = img.icon;
    }
    if (!img.reverse && (img.active === true || img.active === false)) {
      img.reverse = img.active;
    }
    if (!img.name && img.title) {
      img.name = img.title;
    }
    if (!img.srcDark && img.src) { 
      img.srcDark = img.src.split(".")[0] + "-dark." + img.src.split(".")[1];
    }
    return img;
  });
</script>

<img loading="lazy" alt="{updImage.name}" class="{classes} dark:hidden" src="{updImage.reverse ? updImage.srcDark : updImage.src }" />
<img loading="lazy" alt="{updImage.name}" onerror={handleError} class="{classes} hidden dark:inline" src="{updImage.reverse ? updImage.src : updImage.srcDark}" />