<script setup>
import { onMounted } from "vue";
import registerTheme from "@utils/registerTheme";
import { useSettingsStore } from "@stores/settings";
import { useNuiEvent } from "@composables/useNuiEvent";
import { useKeyboard } from "@composables/useKeyboard";
import Chat from "@components/Chat.vue";
import Me from "@components/Me.vue";

const settings = useSettingsStore();

useNuiEvent("Chat", (e) => {
  if (settings.inTimeout && settings.fnTimeout)
    clearTimeout(settings.fnTimeout);
  const { Tags, Block, Disabled } = e;
  settings.tags = ["GERAL", "OOC", ...Tags];
  settings.block = Block;
  settings.disabled = Disabled;
  settings.active = settings.active ? settings.active : settings.tags[0];
  settings.display = true;
  settings.messageBox = true;
  settings.reset();
  if (settings.chatInput) settings.chatInput.focus();
});

useNuiEvent("Message", (e) => {
  const { Tag, Author, Message, Html, Highlight } = e;
  settings.addChatMessage(Author, Message, Tag, Html, Highlight);
});

useNuiEvent("ShowMe", (e) => {
  const { Id, Author, Message, X, Y, Postit } = e;
  if (!settings.me.find((m) => m.Id === Id))
    settings.me.push({
      Id,
      Author,
      Message,
      Postit: Postit || false,
      Position: { X, Y },
    });
});

useNuiEvent("UpdateMe", (e) => {
  const { Id, Message, X, Y } = e;
  const m = settings.me.find((m) => m.Id === Id);
  if (m) {
    m.Message = Message;
    m.Position.X = X;
    m.Position.Y = Y;
  }
});

useKeyboard("Escape", () => {
  if (settings.display) settings.close();
});

useNuiEvent("RemoveMe", (e) => {
  const i = settings.me.findIndex((m) => m.Id === e);
  if (-1 !== i) settings.me.splice(i, 1);
});

onMounted(() => {
  registerTheme({
    main: {
      rgb: true,
      fromTo: true,
      hover: true,
      grayscaleCheck: true,
      default: "#5865f2",
    },
    mainText: { rgb: true, default: "#ffffff" },
    chat: { variable: "chat", default: {} },
  });
});
</script>

<template>
  <div class="size-full flex items-center justify-center">
    <Chat />
    <Me />
  </div>
</template>
