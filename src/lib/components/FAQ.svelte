<script lang="ts">
  import { marked } from 'marked';
  import { homepage_faq_morebutton } from '$lib/paraglide/messages';
  import QuestionAnswer from './QuestionAnswer.svelte';
  import type { FAQSection } from '$lib/services/strapi-types';

  interface Props {
    faqSectionPromise: Promise<FAQSection | null>;
  }

  let { faqSectionPromise }: Props = $props();

  const itemsPerBatch = 5;

  // Initialize itemsToShow to display the first batch
  let itemsToShow = $state(itemsPerBatch);

  function showMore() {
    // Increase itemsToShow by itemsPerBatch
    itemsToShow += itemsPerBatch;
  }

  // Process FAQ content to sort by order and convert markdown to HTML
  function processFAQs(faqSection: FAQSection | null) {
    if (!faqSection?.faqs) return [];

    return faqSection.faqs
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .map((faq) => ({
        ...faq,
        answerHtml: marked(faq.answer || '')
      }));
  }
</script>

{#await faqSectionPromise}
  <!-- Loading skeleton while data is being fetched -->
  <section class="py-8 lg:py-20" id="faq">
    <div class="container">
      <div class="text-center">
        <div class="h-12 bg-base-300 rounded-lg w-3/4 mx-auto animate-pulse mb-4"></div>
        <div class="h-6 bg-base-300 rounded-lg w-1/2 mx-auto animate-pulse"></div>
      </div>
      <div class="mt-12 flex justify-center gap-6">
        <div class="space-y-4 lg:w-1/2">
          <div class="skeleton h-20 w-full"></div>
          <div class="skeleton h-20 w-full"></div>
          <div class="skeleton h-20 w-full"></div>
        </div>
      </div>
    </div>
  </section>
{:then faqSection}
  {#if faqSection}
    {@const processedFAQs = processFAQs(faqSection)}
    <section class="py-8 lg:py-20" id="faq">
      <div class="container">
        <div class="text-center">
          <h2 class="ll-home-h2">{faqSection.headline}</h2>
          <p class="ll-home-h2-subheading">{faqSection.subHeadline}</p>
        </div>

        <div class="mt-12 flex justify-center gap-6">
          <div class="space-y-4 lg:w-1/2">
            <!-- Loop over processed FAQ items -->
            {#each processedFAQs as faq, index}
              {#if index < itemsToShow}
                <QuestionAnswer
                  qa={{
                    question: faq.question,
                    answerHtml: faq.answerHtml,
                    checked: index === 0,
                  }}
                />
              {/if}
            {/each}

            <!-- Display "More" button if there are more items to show -->
            {#if itemsToShow < processedFAQs.length}
              <div class="flex justify-center my-4">
                <button name="more" class="mt-4 btn btn-accent btn-md btn-wide" onclick={showMore}>
                  {homepage_faq_morebutton()}
                </button>
              </div>
            {/if}
          </div>
        </div>
      </div>
    </section>
  {/if}
{:catch error}
  <!-- Error state -->
  <section class="py-8 lg:py-20" id="faq">
    <div class="container">
      <div class="alert alert-warning">
        <span>Failed to load FAQ content. Please try refreshing the page.</span>
      </div>
    </div>
  </section>
{/await}

