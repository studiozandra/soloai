<script lang="ts">
  import { preventDefault } from 'svelte/legacy';

	import { dashboard_aitool_chatbot_title, dashboard_aitool_chatbot_form_fields_systemprompt_prompt, dashboard_aitool_chatbot_form_header, dashboard_aitool_chatbot_form_fields_title, dashboard_aitool_chatbot_form_fields_avatar, dashboard_aitool_chatbot_form_fields_avatar_change, dashboard_aitool_chatbot_form_fields_avatar_remove, dashboard_aitool_chatbot_form_fields_systemprompt, dashboard_aitool_chatbot_form_fields_canreadpagecontent, dashboard_aitool_chatbot_form_fields_chatbotposition, dashboard_aitool_chatbot_form_fields_chatbotposition_bottomright, dashboard_aitool_chatbot_form_fields_chatbotposition_bottomleft, dashboard_aitool_chatbot_form_fields_chatbotposition_topright, dashboard_aitool_chatbot_form_fields_chatbotposition_topleft, dashboard_aitool_chatbot_form_fields_colors_primary, dashboard_aitool_chatbot_form_fields_colors_secondary, dashboard_aitool_chatbot_form_fields_colors_text, dashboard_aitool_chatbot_form_saveform } from "$lib/paraglide/messages";
  let title = $state(dashboard_aitool_chatbot_title());
  let avatarImage = '';
  let systemPrompt = $state(dashboard_aitool_chatbot_form_fields_systemprompt_prompt())
  let canReadPageContent = $state(true);
  let reportFrequency = "daily"
  let position = $state("br");
  let primaryColor = $state('#4A90E2');
  let secondaryColor = $state('#F5A623');
  let textColor = $state('#333333');

  function handleSubmit() {
    // Handle form submission logic here
    console.log({ title, avatarImage, systemPrompt, canReadPageContent, reportFrequency, position, primaryColor, secondaryColor, textColor });
  }
</script>

<form onsubmit={preventDefault(handleSubmit)}>
  <h3 class="font-semibold pb-4">{dashboard_aitool_chatbot_form_header()}</h3>

  <div class="flex flex-row items-center justify-between gap-2">
    <div class="form-control w-full mb-4">
      <label for="title" class="label">
        <span class="label-text">{dashboard_aitool_chatbot_form_fields_title()}</span>
      </label>
      <input type="text" id="title" bind:value={title} placeholder="{dashboard_aitool_chatbot_title()}" class="input w-full" />
    </div>
  
    <div class="form-control mb-4">
      <label for="avatar" class="label">
        <span class="label-text">{dashboard_aitool_chatbot_form_fields_avatar()}</span>
      </label>
      <div class="flex flex-row gap-2 justify-start">
        <div class="avatar">
          <div class="w-14 rounded-full">
            <img src="https://www.lupinlearn.org/icons/aitools/chatbot-avatar.webp" alt="Chatbot Avatar"/>
          </div>
        </div>
        <!-- Add a Change and Remove button -->
        <div class="flex flex-col gap-2">
          <button type="button" class="btn btn-accent btn-xs">{dashboard_aitool_chatbot_form_fields_avatar_change()}</button>
          <button type="button" class="btn btn-accent btn-xs">{dashboard_aitool_chatbot_form_fields_avatar_remove()}</button>
        </div>  
      </div>
    </div>
  </div>

  <div class="form-control w-full mb-4">
    <label for="systemPrompt" class="label justify-start gap-2">
      <img loading="lazy" alt="View All Tools" class="h-6 w-6 dark:hidden" src="/icons/aitools/alltools.svg">
      <span class="label-text">{dashboard_aitool_chatbot_form_fields_systemprompt()}</span>
    </label>
    <textarea id="systemPrompt" bind:value={systemPrompt} placeholder="{dashboard_aitool_chatbot_form_fields_systemprompt_prompt()}" class="textarea h-24"></textarea>
  </div>

  <div class="flex flex-row items-start justify-between gap-2 mb-4">
    <label class="label cursor-pointer justify-start gap-2">
      <span class="label-text">{dashboard_aitool_chatbot_form_fields_canreadpagecontent()}</span>
      <input type="checkbox" bind:checked={canReadPageContent} class="checkbox"/>
    </label>
    <!-- <div class="form-control flex flex-col justify-between">
      <label for="reportFrequency" class="label">
        <span class="label-text">{dashboard_aitool_chatbot_form_fields_reportfrequency()}</span>
      </label>
      <select id="reportFrequency" bind:value={reportFrequency} class="select w-full">
        <option value="daily">{dashboard_aitool_chatbot_form_fields_reportfrequency_daily()}</option>
        <option value="weekly">{dashboard_aitool_chatbot_form_fields_reportfrequency_weekly()}</option>
      </select>
    </div> -->
    <div class="form-control flex flex-col justify-between">
      <label for="position" class="label">
        <span class="label-text">{dashboard_aitool_chatbot_form_fields_chatbotposition()}</span>
      </label>
      <select id="position" bind:value={position} class="select w-full">
        <option value="br">{dashboard_aitool_chatbot_form_fields_chatbotposition_bottomright()}</option>
        <option value="bl">{dashboard_aitool_chatbot_form_fields_chatbotposition_bottomleft()}</option>
        <option value="tr">{dashboard_aitool_chatbot_form_fields_chatbotposition_topright()}</option>
        <option value="tl">{dashboard_aitool_chatbot_form_fields_chatbotposition_topleft()}</option>
      </select>
    </div>
  </div>

  <div class="grid grid-cols-3 gap-4 mb-6">
    <div class="form-control">
      <label for="primaryColor" class="label">
        <span class="label-text">{dashboard_aitool_chatbot_form_fields_colors_primary()}</span>
      </label>
      <input type="color" id="primaryColor" bind:value={primaryColor} class="input h-12 p-1" />
    </div>
    <div class="form-control">
      <label for="secondaryColor" class="label">
        <span class="label-text">{dashboard_aitool_chatbot_form_fields_colors_secondary()}</span>
      </label>
      <input type="color" id="secondaryColor" bind:value={secondaryColor} class="input h-12 p-1" />
    </div>
    <div class="form-control">
      <label for="textColor" class="label">
        <span class="label-text">{dashboard_aitool_chatbot_form_fields_colors_text()}</span>
      </label>
      <input type="color" id="textColor" bind:value={textColor} class="input h-12 p-1" />
    </div>
  </div>

  <button type="submit" class="btn  btn-outline btn-primary w-full">{dashboard_aitool_chatbot_form_saveform()}</button>
</form>
