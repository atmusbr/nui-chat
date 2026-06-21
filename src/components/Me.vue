<script setup>
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";

const settings = useSettingsStore();
</script>

<template>
  <div
    v-for="item in settings.me"
    :key="item.Id"
    class="absolute z-0 w-72 flex flex-col justify-end"
    :style="{
      top: 100 * item.Position.Y + '%',
      left: 100 * item.Position.X + (item.Postit ? 0 : 3) + '%',
    }"
  >
    <div
      :class="[
        'absolute bottom-0 left-0 rounded max-w-72 bg-black/50 pt-1 pb-2 px-3',
        item.Postit
          ? '-translate-x-1/2'
          : 'after:absolute after:top-full after:left-4 after:size-0 after:border-solid after:border-transparent after:border-b-[1rem] after:border-l-[2rem] after:border-l-black/50',
      ]"
    >
      <div class="relative -mt-3 flex flex-col items-start">
        <div
          :class="[
            'rounded py-0.5 px-1.5 whitespace-nowrap text-xs font-semibold',
            item.Postit
              ? 'bg-yellow-500 text-black'
              : theme.grayscale
                ? 'bg-white text-black'
                : 'bg-main text-mainText',
          ]"
        >
          {{ item.Author }}
        </div>
      </div>
      <p class="mt-0.5">{{ item.Message }}</p>
    </div>
  </div>
</template>
