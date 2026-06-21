<script setup>
import { ref, watch, nextTick, onMounted } from "vue";
import Item from "./Item.vue";

defineOptions({ inheritAttrs: false });

const props = defineProps({
  messages: {},
  tag: {},
});

const list = ref(null);
const scrollToBottom = () => {
  nextTick(() => {
    if (list.value) list.value.scrollTop = list.value.scrollHeight;
  });
};

watch(
  () => props.messages,
  () => {
    scrollToBottom();
  },
  { deep: true },
);

onMounted(() => {
  nextTick(() => {
    scrollToBottom();
  });
});
</script>

<template>
  <div
    class="absolute top-0 left-0 w-full h-full overflow-hidden overflow-y-auto scrollbar-custom space-y-1.5 pl-2 [direction:rtl] opacity-0 transition-opacity"
    ref="list"
    v-bind="$attrs"
  >
    <Item
      v-for="(item, index) in messages"
      :key="index"
      :tag="item.Tag"
      :author="item.Author"
      :clock="item.Clock"
      :message="item.Message"
      :html="item.Html || false"
      :highlight="item.Highlight || false"
    />
  </div>
</template>
