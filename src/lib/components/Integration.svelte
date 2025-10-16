<script lang="ts">
  import { ArrowRight } from 'lucide-svelte';
</script>


<section class="py-8 lg:py-20" id="aiwiki">
  <div class="container">
    <div class="text-center">
      <h2 class="text-4xl font-semibold">Quick Integrations</h2>
      <p class="mt-2 text-lg sm:text-center">
        Effortless Collaboration: Seamlessly integrate tools for unified efficiency with our
        SaaS platform.
      </p>
    </div>
    <div class="mt-12 rounded-lg bg-base-300 p-8 text-base-content lg:px-24 lg:py-14">
      <div class="grid items-center gap-8 lg:grid-cols-2">
        <div class="inline-flex flex-col text-center lg:text-start">
          <h3 class="text-3xl font-medium leading-snug">
            Effortless expert Saas integrations, just a snap away.
          </h3>
          <p class="mt-4 text-lg leading-normal">
            Elevate efficiency with our SaaS platform's seamless integration feature. Connect
            tools effortlessly for a unified digital workspace.
          </p>

          <div class="mt-8 flex justify-center lg:justify-start">
            <button class="btn btn-outline btn-primary">Quick Connect</button>
          </div>
        </div>

        <div class="mt-8 grid grid-cols-2 gap-14 md:grid-cols-3">
          <div class="flex justify-center lg:justify-end">
            <div
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-white shadow">
              <img loading="lazy" alt="amazon" class="h-12 w-12" src="/logo/amazon-mini.svg" />
            </div>
          </div>

          <div class="flex justify-center lg:justify-end">
            <div
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-white shadow">
              <img loading="lazy" alt="slack" class="h-12 w-12" src="/logo/slack.svg" />
            </div>
          </div>

          <div class="flex justify-center lg:justify-end">
            <div
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-white shadow">
              <img loading="lazy" alt="openai" class="h-12 w-12" src="/logo/openai.svg" />
            </div>
          </div>

          <div class="flex justify-center lg:justify-end">
            <div
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-white shadow">
              <img loading="lazy" alt="meta" class="h-12 w-12" src="/logo/meta-mini.svg" />
            </div>
          </div>

          <div class="flex justify-center lg:justify-end">
            <div
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-white shadow">
              <img loading="lazy" alt="whatsapp" class="h-12 w-12" src="/logo/whatsapp.svg" />
            </div>
          </div>

          <div class="flex justify-center lg:justify-end">
            <div
              class="inline-flex h-24 w-24 items-center justify-center rounded-full bg-white shadow">
              <img loading="lazy" alt="x" class="h-12 w-12" src="/logo/x.svg"/>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="mt-6 grid gap-6 lg:grid-cols-3">
      <div
        class="card cursor-pointer border border-base-content/10 p-6 transition-all hover:shadow">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="flex h-16 w-16 items-center justify-center rounded-full bg-base-300">
              <img loading="lazy" alt="slack" class="h-8 w-8" src="/logo/slack.svg" />
            </div>
            <h3 class="text-xl font-semibold">Slack</h3>
          </div>
          <button class="btn btn-circle" aria-label="Details">
            <ArrowRight class="text-2xl"></ArrowRight>
          </button>
        </div>
        <p class="mt-4 text-sm">
          Streamline project discussions, share updates, and boost real-time collaboration
          effortlessly.
        </p>
      </div>

      <div
        class="card cursor-pointer border border-base-content/10 p-6 transition-all hover:shadow">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="flex h-16 w-16 items-center justify-center rounded-full bg-base-300">
              <img loading="lazy" alt="google drive" class="h-8 w-8" src="/logo/g-drive.svg" />
            </div>
            <h3 class="text-xl font-semibold">Google Drive</h3>
          </div>
          <button class="btn btn-circle" aria-label="Details">
            <ArrowRight class="text-2xl"></ArrowRight>
          </button>
        </div>

        <p class="mt-4 text-sm">
          File management, Enhance collaboration, and Elevate your productivity with the
          convenience of this integrated solution
        </p>
      </div>

      <div
        class="card cursor-pointer border border-base-content/10 p-6 transition-all hover:shadow">
        <div class="flex items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="flex h-16 w-16 items-center justify-center rounded-full bg-base-300">
              <img
                loading="lazy" 
                alt="bitbucket"
                class="h-8 w-8"
                src="/logo/bitbucket-mini.svg" />
            </div>
            <h3 class="text-xl font-semibold">Bitbucket</h3>
          </div>
          <button class="btn btn-circle" aria-label="Details">
            <ArrowRight class="text-2xl"></ArrowRight>
          </button>
        </div>

        <p class="mt-4 text-sm">
          Streamline version control, collaboration, and project management with ease. Embrace
          the power of seamless GitHub integration.
        </p>
      </div>
    </div>
  </div>
</section>
