<script lang="ts">
	import { onMount } from 'svelte';
	import { marked } from 'marked';
	import type { FeaturedSection, FeaturedContentComponent } from '$lib/services/strapi-types';
	import { getLocale } from "$lib/paraglide/runtime.js";

	interface Props {
		featuredSectionPromise: Promise<FeaturedSection | null>;
	}

	let { featuredSectionPromise }: Props = $props();

	let imageVersion = $state('-mobile');
	let lang = getLocale();

	onMount(() => {
		const width = window.innerWidth;
		if (width >= 600) {
			imageVersion = '';
		}
	});

	// Process featured content to handle markdown in descriptions
	function processContent(featuredSection: FeaturedSection | null) {
		if (!featuredSection?.featuredContent) return [];

		return featuredSection.featuredContent
			.sort((a, b) => a.order - b.order)
			.map((item) => {
				// Process image URL for mobile/desktop versions
				let processedImageUrl = item.imageUrl;
				if (processedImageUrl && !processedImageUrl.startsWith('http')) {
					// Replace -en with -lang and add mobile suffix if needed
					processedImageUrl = processedImageUrl
						.replace('-en', `-${lang}`)
						.replace(/(\.\w+)$/, `${imageVersion}$1`);
				}

				return {
					...item,
					descriptionHtml: marked(item.description || ''),
					imageUrl: processedImageUrl
				};
			});
	}
</script>

{#await featuredSectionPromise}
	<!-- Loading skeleton while data is being fetched -->
	<section class="relative py-8 lg:py-20" id="benefits">
		<div class="container">
			<div class="flex flex-col items-center">
				<div class="h-12 bg-base-300 rounded-lg w-3/4 animate-pulse mb-4"></div>
				<div class="h-6 bg-base-300 rounded-lg w-1/2 animate-pulse"></div>
			</div>

			<!-- Skeleton for content blocks -->
			{#each [0, 1, 2, 3] as index}
				<div class="mt-8 grid gap-8 lg:mt-12 lg:grid-cols-2 lg:gap-12">
					<div class="h-64 bg-base-300 rounded-lg animate-pulse"></div>
					<div class="flex flex-col justify-center space-y-4">
						<div class="h-6 bg-base-300 rounded-lg w-20 animate-pulse"></div>
						<div class="h-8 bg-base-300 rounded-lg w-3/4 animate-pulse"></div>
						<div class="h-20 bg-base-300 rounded-lg animate-pulse"></div>
					</div>
				</div>
			{/each}
		</div>
	</section>
{:then featuredSection}
	{#if featuredSection}
		{@const processedContent = processContent(featuredSection)}
		<section class="relative py-8 lg:py-20" id="benefits">
			<div class="container">
				<div class="flex flex-col items-center">
					<h2 class="ll-home-h2">
						{featuredSection.headline}
					</h2>
					<p class="ll-home-h2-subheading">
						{featuredSection.subHeadline}
					</p>
				</div>

				{#each processedContent as item, index}
					<div id="benefit" class:order-reverse={index % 2 === 1}>
						{#if index % 2 === 0}
							<div id="benefit-img">
								<img
									loading={index === 0 ? "eager" : "lazy"}
									alt={item.imageAlt || item.title}
									src={item.imageUrl || ''}
									width="600"
									height="400"/>
							</div>
							<div id="benefit-text">
								{#if item.badge}
									<div class="badge badge-secondary">{item.badge}</div>
								{/if}
								<h3 class="ll-home-h3">{item.title}</h3>
								<div class="ll-home-h3-subheading prose prose-base">
									{@html item.descriptionHtml}
								</div>
							</div>
						{:else}
							<div id="benefit-text">
								{#if item.badge}
									<div class="badge badge-secondary">{item.badge}</div>
								{/if}
								<h3 class="ll-home-h3">{item.title}</h3>
								<div class="ll-home-h3-subheading prose prose-base">
									{@html item.descriptionHtml}
								</div>
							</div>
							<div class="order-first lg:order-last">
								<div id="benefit-img">
									<img
										loading="lazy"
										alt={item.imageAlt || item.title}
										src={item.imageUrl || ''}
										width="600"
										height="400"
									/>
								</div>
							</div>
						{/if}
					</div>
				{/each}
			</div>
		</section>
	{/if}
{:catch error}
	<!-- Error state -->
	<section class="relative py-8 lg:py-20" id="benefits">
		<div class="container">
			<div class="alert alert-warning">
				<span>Failed to load featured content. Please try refreshing the page.</span>
			</div>
		</div>
	</section>
{/await}

<style lang="postcss">
	@reference "../../app.css";
	#benefit {
		@apply mt-8 grid gap-8 lg:mt-12 lg:grid-cols-2 lg:gap-12;
		#benefit-text {
			@apply flex flex-col items-start justify-center;
		}
		#benefit-img {
			img {
				@apply m-2 transform hover:scale-103 transition-transform duration-300;
				border-radius: 0.5rem;
				box-shadow: 0 0 12px #00000026;
			}
			img:hover {
				box-shadow: unset;
			}
		}
	}
</style>