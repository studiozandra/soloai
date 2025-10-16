<script lang="ts">
  import { Edit, PlusCircle, Trash, ChartArea, Share } from 'lucide-svelte';

  interface Props {
    element: {href: string, icon: string, title: string, description: string, type: "Edit" | "Add" | "Delete" | "Analytics" | "Export"};
  }

  let { element }: Props = $props();

</script>
  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <!-- svelte-ignore a11y_mouse_events_have_key_events -->
  <div class="card card-normal bg-base-100 dark:bg-gray-800 card-border cursor-pointer hover:shadow-lg hover:shadow-accent">
    <div class="flex flex-col">
      <div class="flex flex-row items-center justify-start px-2 pt-2">
        <h4 class="ltr:pr-2 rtl:pl-2 text-md font-medium">{element.title}</h4>
        <div class="ltr:ml-auto rtl:mr-auto">
          <button class="btn btn-circle btn-sm" aria-label="Details">
            {#if element.type === "Edit"}
              <Edit class="text-md text-primary"></Edit>
            {:else if element.type === "Add"}
              <PlusCircle class="text-md text-primary"></PlusCircle>
            {:else if element.type === "Delete"}
              <Trash class="text-md text-primary"></Trash>
            {:else if element.type === "Export"}
              <Share class="text-md text-primary"></Share>                
            {:else if element.type === "Analytics"}
              <ChartArea class="text-md text-primary"></ChartArea>
            {/if}
          </button>                
        </div>
      </div>
      <div class="p-2 flex flex-row items-end">
        <p class="text-xs italic">
          {element.description}
        </p>
      </div>
    </div>
  </div>
