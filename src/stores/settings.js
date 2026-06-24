import { defineStore } from "pinia";
import { ref, computed } from "vue";
import fetchNui from "@utils/fetchNui";
import useColors from "@utils/useColors";
import { theme } from "@stores/theme";

const { hexToRgb } = useColors;

export const useSettingsStore = defineStore("settings", () => {
  const display = ref(false);
  const disabled = ref([]);
  const messageBox = ref(false);
  const inTimeout = ref(false);
  const fnTimeout = ref(null);
  const notifications = ref(true);
  const chatMessage = ref("");
  const chatInput = ref(null);
  const block = ref([]);
  const active = ref("");
  const tags = ref([]);
  const messages = ref([]);
  const indexCommand = ref(null);
  const commands = ref([]);
  const me = ref([]);

  const themeColors = computed(() => {
    const result = {};
    Object.keys(theme.value?.chat || {}).forEach((key) => {
      const cfg = theme.value.chat[key];
      if (cfg && "object" == typeof cfg) {
        result[key.toUpperCase()] = {};
        if (cfg.background) {
          const rgb = hexToRgb(cfg.background);
          if (rgb && result[key.toUpperCase()])
            result[key.toUpperCase()].background = `${rgb.r} ${rgb.g} ${rgb.b}`;
        }
        if (cfg.letter || cfg.text) {
          const rgb = hexToRgb(cfg.letter || cfg.text);
          if (rgb && result[key.toUpperCase()])
            result[key.toUpperCase()].letter = `${rgb.r} ${rgb.g} ${rgb.b}`;
        }
      }
    });
    return result;
  });

  const reset = () => {
    indexCommand.value =
      commands.value.length > 0 ? commands.value.length : null;
  };

  const close = () => {
    fetchNui("Close");
    if (inTimeout.value && fnTimeout.value) clearTimeout(fnTimeout.value);
    display.value = false;
    messageBox.value = false;
  };

  return {
    display,
    disabled,
    messageBox,
    inTimeout,
    fnTimeout,
    notifications,
    chatMessage,
    chatInput,
    block,
    active,
    tags,
    messages,
    indexCommand,
    commands,
    me,
    theme: themeColors,
    tagBgColor: (tag) =>
      (themeColors.value[tag.toUpperCase()] &&
        themeColors.value[tag.toUpperCase()]?.background) ||
      getComputedStyle(document.documentElement)
        .getPropertyValue("--main")
        .trim(),
    tagTextColor: (tag) =>
      (themeColors.value[tag.toUpperCase()] &&
        themeColors.value[tag.toUpperCase()]?.letter) ||
      document.documentElement.style.getPropertyValue("--mainText"),
    tagMessages: (tag) =>
      "GERAL" === tag
        ? messages.value
        : messages.value.filter((m) => m.Tag == tag),
    getNotifications: () => {
      let val = true;
      if (localStorage && localStorage.getItem("chat:notifications"))
        val = "true" === localStorage.getItem("chat:notifications");
      notifications.value = val;
    },
    setNotifications: (val) => {
      localStorage.setItem("chat:notifications", val.toString());
      notifications.value = val;
    },
    addChatMessage: (author, message, tag, html, highlight) => {
      const now = new Date();
      const clock =
        String(now.getHours()).padStart(2, "0") +
        ":" +
        String(now.getMinutes()).padStart(2, "0");
      messages.value.push({
        Tag: tag,
        Author: author,
        Message: message,
        Html: html,
        Highlight: highlight,
        Clock: clock,
      });
      if (!tags.value.find((t) => "GERAL" == t)) tags.value.push("GERAL");
      if (!tags.value.find((t) => "OOC" == t)) tags.value.push("OOC");
      if (!active.value) active.value = "GERAL";
      if (notifications.value) {
        if (inTimeout.value && fnTimeout.value) clearTimeout(fnTimeout.value);
        active.value =
          "OOC" == tag && "GERAL" == active.value ? "GERAL" : active.value;
        messageBox.value = true;
        inTimeout.value = true;
        fnTimeout.value = setTimeout(() => {
          if (!display.value) messageBox.value = false;
          inTimeout.value = false;
          inTimeout.value = false;
        }, 5000);
      }
    },
    reset,
    close,
    submit: () => {
      const pattern = "(" + block.value.join("|") + ")\\b";
      const re = new RegExp(pattern, "i");
      if (block.value.length > 0) {
        if (re.test(chatMessage.value)) return;
      }
      if (chatMessage.value) {
        const first = chatMessage.value.substring(0, 1);
        const second = chatMessage.value.substring(1, 2);
        if ("/" === first && !second) return;
        fetchNui("ChatSubmit", {
          Tag: "GERAL" == active.value ? "OOC" : active.value,
          Message:
            chatMessage.value.length > 200
              ? chatMessage.value.substring(0, 200)
              : chatMessage.value,
        });
        if ("/" === first && second) {
          if (commands.value.length > 0) {
            if (commands.value[commands.value.length - 1] !== chatMessage.value)
              commands.value.push(chatMessage.value);
          } else commands.value.push(chatMessage.value);
          messageBox.value = false;
          display.value = false;
        }
        reset();
        chatMessage.value = "";
      } else close();
    },
  };
});
