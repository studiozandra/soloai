<script lang="ts">
  interface Props {
    qa: {
      question: string;
      answer?: string;
      answerHtml?: string;
      checked: boolean;
    };
  }

  let { qa }: Props = $props();
</script>

<div class="collapse bg-base-300 collapse-plus">
  <label for="{qa.question}"></label>
  <input
    id="{qa.question}"
    type="radio"
    name="{qa.question}"
    class="w-auto h-auto"
    checked={qa.checked}
  />
  <div class="collapse-title text-xl font-medium">
    <h3>{qa.question}</h3>
  </div>
  <div class="collapse-content">
    {#if qa.answerHtml}
      <div class="prose prose-base max-w-none">
        {@html qa.answerHtml}
      </div>
    {:else if qa.answer}
      <p>{qa.answer}</p>
    {/if}
  </div>
</div>
