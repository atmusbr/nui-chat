<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";

defineProps({
  tag: {},
  author: {},
  clock: {},
  message: {},
  html: { type: Boolean },
  highlight: { type: Boolean },
});

const settings = useSettingsStore();
</script>

<template>
  <div
    class="pt-2"
    :style="{
      '--main': settings.tagBgColor(tag),
      '--mainText': settings.tagTextColor(tag),
    }"
  >
    <div class="relative bg-black/50 p-3 rounded-md [direction:ltr]">
      <div
        v-if="highlight"
        class="absolute top-0 left-0 size-full rounded-md bg-main/20 ring-1 ring-main"
      ></div>
      <div class="relative z-10 flex items-end justify-between gap-1.5">
        <div class="relative flex-1 -mt-4 flex items-center gap-1.5">
          <div
            v-if="author"
            class="font-semibold py-0.5 px-1.5 rounded text-xs tracking-widest bg-neutral-900"
          >
            {{ author }}
          </div>
          <div
            :class="[
              'font-semibold py-0.5 px-1.5 rounded text-xs uppercase tracking-widest',
              [
                theme.grayscale && !settings.theme.hasOwnProperty(tag)
                  ? 'bg-white text-black'
                  : 'bg-main text-mainText',
              ],
            ]"
          >
            {{ tag }}
          </div>
        </div>
      </div>
      <div
        class="absolute z-10 top-2 right-3 whitespace-nowrap opacity-50 text-xs"
      >
        {{ clock }}
      </div>
      <p
        v-if="html"
        class="relative z-10 text-xs pt-1.5 text-white/70 message-html"
        v-html="message"
      ></p>
      <p v-else class="relative z-10 text-xs pt-1.5 text-white/70">{{
        message
      }}</p>
    </div>
  </div>
</template>
