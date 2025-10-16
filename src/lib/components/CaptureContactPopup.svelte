<!-- src/lib/Popup.svelte -->
<script lang="ts">
	import { capturecontact_popup_title, capturecontact_popup_subtitle, bsos_capturecontact_popup_title } from '$lib/paraglide/messages';
	import CaptureContact from './CaptureContact.svelte';
  import { SquareX, X } from 'lucide-svelte';
	import { onMount } from 'svelte';
	import { tenant } from '$lib/tenant';

  interface Props {
    visible?: boolean;
    header?: string;
    subHeader?: string;
  }

  let { visible = false, header = $bindable(""), subHeader = $bindable("") }: Props = $props();

  // get the HTML Element of the dialog by it id
  let dialog: HTMLDialogElement | null = $state(null);
  
  $effect(() => {
    if (dialog) {
      const hasSeenPopup = sessionStorage.getItem('hasSeenPopup');
  		if (visible && !hasSeenPopup) {
        dialog.showModal();
        // sessionStorage.setItem('hasSeenPopup', 'true');
      }
    }
  });

  onMount(() => {
    if (tenant.isTenant('lupinlearn')) {
      header = capturecontact_popup_title();
    } else if (tenant.isTenant('bsos')) {
      header = bsos_capturecontact_popup_title();
    }
    subHeader = capturecontact_popup_subtitle();
    dialog = document.getElementById('capturecontact') as HTMLDialogElement;
  });
</script>

<dialog id="capturecontact" class="modal">
  <div class="modal-box relative">
    <div class="flex flex-row items-start justify-between">
      <div>
        <h2 class="ll-modal-heading">{@html header}</h2>
        <p class="ll-modal-subheading">{subHeader}</p>
      </div>
      <div>
        <form method="dialog" class="modal-backdrop text-white">
          <!-- <button class="btn btn-sm btn-circle bg-base-300 dark:bg-neutral" aria-label="Close Modal">
            <X class="w-6 h-6"/>
          </button> -->
          <button 
            aria-label="Close banner" 
            class="btn btn-sm hover:btn-neutral" 
          ><SquareX/>
          </button>
        </form>
      </div>
    </div>
    <div class="py-4">
      <CaptureContact/>
    </div>
  </div>
</dialog>
