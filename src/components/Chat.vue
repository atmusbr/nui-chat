<script setup>
import { nextTick, onMounted } from "vue";
import { storeToRefs } from "pinia";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import List from "./List.vue";
import EmojiMenu from "./EmojiMenu.vue";
import Bell from "@icons/Bell.vue";
import BellOff from "@icons/BellOff.vue";

const settings = useSettingsStore();
const { chatInput } = storeToRefs(settings);

const scrollLeft = () => {
  setTimeout(() => {
    if (chatInput.value)
      chatInput.value.scrollLeft = chatInput.value.scrollWidth;
  }, 0);
};

const restoreCursor = () => {
  if (
    settings.chatMessage &&
    settings.chatMessage.length > 0 &&
    chatInput.value
  )
    setTimeout(
      () =>
        chatInput.value.setSelectionRange(
          settings.chatMessage.length,
          settings.chatMessage.length,
        ),
      0,
    );
};

const onKeydown = (e) => {
  if (
    "ArrowUp" === e.key &&
    settings.commands.length > 0 &&
    "number" == typeof settings.indexCommand &&
    settings.indexCommand > 0
  ) {
    settings.indexCommand--;
    settings.chatMessage = settings.commands[settings.indexCommand] || "";
    restoreCursor();
  }
  if (
    "ArrowDown" === e.key &&
    settings.commands.length > 0 &&
    null !== settings.indexCommand &&
    settings.indexCommand < settings.commands.length
  ) {
    settings.indexCommand++;
    settings.chatMessage = settings.commands[settings.indexCommand] || "";
    restoreCursor();
  }
};

const toggleNotifications = () => {
  settings.setNotifications(!settings.notifications);
};

const selectTag = (tag) => {
  if (tag != settings.active) {
    settings.active = tag;
    nextTick(() => {
      if (chatInput.value && !settings.disabled.includes(tag))
        chatInput.value.focus();
    });
  }
};

onMounted(() => {
  settings.getNotifications();
  if (chatInput.value) chatInput.value.focus();
});
</script>

<template>
  <div class="absolute z-10 top-6 left-6 w-[27rem] transition-all">
    <div
      :class="[
        'w-full h-80 transition-opacity relative',
        { 'opacity-0 pointer-events-none': !settings.messageBox },
      ]"
    >
      <List
        v-for="(tag, index) in settings.tags"
        :key="index"
        :messages="settings.tagMessages(tag)"
        :tag="tag"
        :class="settings.active == tag ? '!opacity-100' : 'pointer-events-none'"
      />
    </div>
    <div
      :class="[
        'w-full pl-2 mt-4 flex items-stretch gap-1.5 relative transition-opacity',
        { 'opacity-0 pointer-events-none': !settings.display },
      ]"
    >
      <div class="relative flex-1">
        <input
          :disabled="settings.disabled.includes(settings.active)"
          ref="chatInput"
          type="text"
          placeholder="DIGITE SUA MENSAGEM AQUI..."
          v-model="settings.chatMessage"
          class="w-full bg-black/50 rounded placeholder:text-white/50 text-sm placeholder:text-xs placeholder:tracking-widest h-11 pl-4 pr-11 disabled:cursor-not-allowed"
          @keypress.enter="settings.submit"
          @keydown="onKeydown"
          @blur="scrollLeft"
          @focus="scrollLeft"
          maxlength="200"
        />
        <button
          class="absolute top-1/2 right-3.5 -translate-y-1/2 disabled:cursor-not-allowed"
          :disabled="settings.disabled.includes(settings.active)"
          @click="toggleNotifications"
        >
          <BellOff
            v-if="!settings.notifications"
            class="size-5 opacity-25 hover:opacity-50 transition-opacity"
          />
          <Bell
            v-if="settings.notifications"
            class="size-5 hover:opacity-80 transition-opacity"
          />
        </button>
      </div>
      <EmojiMenu />
    </div>
    <div
      :class="[
        'w-full pl-2 mt-1.5 flex items-center flex-wrap gap-1.5 transition-opacity',
        { 'opacity-0 pointer-events-none': !settings.display },
      ]"
    >
      <button
        v-for="(tag, index) in settings.tags"
        :key="index"
        :class="[
          'text-xs py-1 px-2 rounded transition-all uppercase tracking-widest',
          [
            tag === settings.active
              ? 'pointer-events-none ' +
                (theme.grayscale && !settings.theme.hasOwnProperty(tag)
                  ? 'bg-white text-black'
                  : 'bg-main text-mainText')
              : 'bg-black/50 ' +
                (theme.grayscale && !settings.theme.hasOwnProperty(tag)
                  ? 'hover:bg-white hover:text-black'
                  : 'hover:bg-main hover:text-mainText'),
          ],
        ]"
        :style="{
          '--main': settings.tagBgColor(tag),
          '--mainText': settings.tagTextColor(tag),
        }"
        @click="selectTag(tag)"
      >
        {{ tag }}
      </button>
    </div>
  </div>
</template>
