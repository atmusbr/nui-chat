<script setup>
import { ref, computed, watch, nextTick, useTemplateRef, inject, onMounted, onBeforeUnmount } from "vue";
import { useWindowSize, useElementBounding } from "@vueuse/core";
import { useSettingsStore } from "@stores/settings";
import { theme } from "@stores/theme";
import Face1 from "@icons/Face1.vue";
import Face2 from "@icons/Face2.vue";
import Face3 from "@icons/Face3.vue";
import Face4 from "@icons/Face4.vue";
import Face5 from "@icons/Face5.vue";
import Face6 from "@icons/Face6.vue";
import Face7 from "@icons/Face7.vue";
import Face8 from "@icons/Face8.vue";
import Face9 from "@icons/Face9.vue";
import Face10 from "@icons/Face10.vue";
import Face11 from "@icons/Face11.vue";
import Face12 from "@icons/Face12.vue";

// Dataset de emojis curado (o original veio corrompido/mojibake no bundle; nomes em
// PT-BR e categorias preservados — substitua por sua lista completa se desejar).
const emojiData = {
  Smileys: {
    "rosto risonho": "😀",
    "rosto risonho com olhos bem abertos": "😃",
    "rosto risonho com olhos sorridentes": "😄",
    "rosto contente com olhos sorridentes": "😁",
    "rosto risonho com olhos semicerrados": "😆",
    "rosto risonho com gota de suor": "😅",
    "rolando no chão de rir": "🤣",
    "rosto chorando de rir": "😂",
    "rosto levemente sorridente": "🙂",
    "rosto de cabeça para baixo": "🙃",
    "rosto com olho piscando": "😉",
    "rosto sorridente com olhos sorridentes": "😊",
    "rosto sorridente com auréola": "😇",
    "rosto sorridente com 3 corações": "🥰",
    "rosto sorridente com olhos de coração": "😍",
    "rosto com olhar maravilhado": "🤩",
    "rosto mandando um beijo": "😘",
    "rosto saboreando comida": "😋",
    "rosto mostrando a língua": "😛",
    "rosto bizarro": "🤪",
    "rosto pensativo": "🤔",
    "rosto neutro": "😐",
    "rosto com sorriso maroto": "😏",
    "rosto com olhos revirados": "🙄",
    "rosto dormindo": "😴",
    "rosto com óculos escuros": "😎",
    "rosto chorando": "😢",
    "rosto chorando aos berros": "😭",
    "rosto furioso": "😡",
    "caveira": "💀",
    "rosto de palhaço": "🤡",
    "fantasma": "👻",
    "alienígena": "👽",
    "rosto de robô": "🤖",
  },
  Pessoas: {
    "mão acenando": "👋",
    "mão levantada": "✋",
    "sinal de ok": "👌",
    "mão em v de vitória": "✌️",
    "dedos cruzados": "🤞",
    "gesto de te amo": "🤟",
    "saudação do rock": "🤘",
    "dedo do meio": "🖕",
    "polegar para cima": "👍",
    "polegar para baixo": "👎",
    "punho levantado": "✊",
    "soco": "👊",
    "mãos aplaudindo": "👏",
    "mãos para cima": "🙌",
    "aperto de mãos": "🤝",
    "mãos juntas": "🙏",
    "bíceps": "💪",
    "cérebro": "🧠",
    "boca": "👄",
    "bebê": "👶",
    "menino": "👦",
    "menina": "👧",
    "homem": "👨",
    "mulher": "👩",
    "policial": "👮",
    "detetive": "🕵️",
    "guarda": "💂",
    "ninja": "🥷",
    "príncipe": "🤴",
    "princesa": "👸",
    "super herói": "🦸",
    "supervilão": "🦹",
    "mago": "🧙",
    "fada": "🧚",
    "vampiro": "🧛",
    "zumbi": "🧟",
  },
  "Animais e Natureza": {
    "rosto de cachorro": "🐶",
    "rosto de gato": "🐱",
    "rosto de camundongo": "🐭",
    "rosto de coelho": "🐰",
    "rosto de raposa": "🦊",
    "rosto de urso": "🐻",
    "rosto de panda": "🐼",
    "rosto de leão": "🦁",
    "rosto de tigre": "🐯",
    "rosto de vaca": "🐮",
    "rosto de porco": "🐷",
    "rosto de macaco": "🐵",
    "galinha": "🐔",
    "pinguim": "🐧",
    "pássaro": "🐦",
    "pato": "🦆",
    "águia": "🦅",
    "coruja": "🦉",
    "sapo": "🐸",
    "cobra": "🐍",
    "dragão": "🐉",
    "baleia": "🐳",
    "golfinho": "🐬",
    "peixe": "🐟",
    "polvo": "🐙",
    "borboleta": "🦋",
    "abelha": "🐝",
    "joaninha": "🐞",
    "flor de cerejeira": "🌸",
    "rosa": "🌹",
    "girassol": "🌻",
    "árvore caidiça": "🌳",
    "cacto": "🌵",
    "trevo de quatro folhas": "🍀",
    "sol": "☀️",
    "lua crescente": "🌙",
    "estrela brilhante": "🌟",
    "fogo": "🔥",
    "gota": "💧",
    "arco íris": "🌈",
  },
  "Comida e Bebida": {
    "uvas": "🍇",
    "melancia": "🍉",
    "banana": "🍌",
    "maçã vermelha": "🍎",
    "morango": "🍓",
    "cereja": "🍒",
    "pêssego": "🍑",
    "abacaxi": "🍍",
    "tomate": "🍅",
    "milho": "🌽",
    "pão": "🍞",
    "queijo": "🧀",
    "carne": "🍖",
    "hambúrguer": "🍔",
    "batata frita": "🍟",
    "pizza": "🍕",
    "cachorro quente": "🌭",
    "taco": "🌮",
    "ovo frito": "🍳",
    "pipoca": "🍿",
    "sushi": "🍣",
    "lámen": "🍜",
    "sorvete": "🍨",
    "donut": "🍩",
    "biscoito": "🍪",
    "bolo de aniversário": "🎂",
    "chocolate": "🍫",
    "pirulito": "🍭",
    "café": "☕",
    "cerveja": "🍺",
    "vinho": "🍷",
    "coquetel": "🍸",
    "taças brindando": "🥂",
  },
  Atividades: {
    "bola de futebol": "⚽",
    "bola de basquete": "🏀",
    "bola de futebol americano": "🏈",
    "bola de beisebol": "⚾",
    "tênis": "🎾",
    "bola de vôlei": "🏐",
    "boliche": "🎳",
    "luva de boxe": "🥊",
    "troféu": "🏆",
    "medalha de ouro": "🥇",
    "medalha de prata": "🥈",
    "medalha de bronze": "🥉",
    "no alvo": "🎯",
    "videogame": "🎮",
    "jogo de dado": "🎲",
    "quebra cabeça": "🧩",
    "máscara": "🎭",
    "paleta de tintas": "🎨",
    "microfone": "🎤",
    "fones de ouvido": "🎧",
    "guitarra": "🎸",
    "trompete": "🎺",
    "violino": "🎻",
    "fogos de artifício": "🎆",
    "balão": "🎈",
    "presente": "🎁",
    "confete": "🎉",
  },
  "Viagens e Locais": {
    "carro": "🚗",
    "táxi": "🚕",
    "ônibus": "🚌",
    "ambulância": "🚑",
    "viatura policial": "🚓",
    "caminhão": "🚚",
    "motocicleta": "🏍️",
    "bicicleta": "🚲",
    "avião": "✈️",
    "foguete": "🚀",
    "helicóptero": "🚁",
    "barco a vela": "⛵",
    "navio": "🚢",
    "âncora": "⚓",
    "montanha com neve": "🏔️",
    "vulcão": "🌋",
    "acampamento": "🏕️",
    "praia e guarda sol": "🏖️",
    "ilha deserta": "🏝️",
    "casa": "🏠",
    "edifício comercial": "🏢",
    "hospital": "🏥",
    "banco": "🏦",
    "hotel": "🏨",
    "escola": "🏫",
    "castelo": "🏰",
    "estátua da liberdade": "🗽",
    "torre de tóquio": "🗼",
    "ponte à noite": "🌉",
    "cidade ao anoitecer": "🌆",
  },
  Objetos: {
    "telefone celular": "📱",
    "laptop": "💻",
    "computador de mesa": "🖥️",
    "impressora": "🖨️",
    "teclado": "⌨️",
    "câmera": "📷",
    "câmera de vídeo": "📹",
    "televisão": "📺",
    "rádio": "📻",
    "relógio de pulso": "⌚",
    "despertador": "⏰",
    "pilha": "🔋",
    "lanterna": "🔦",
    "lâmpada": "💡",
    "livro aberto": "📖",
    "livros": "📚",
    "jornal": "📰",
    "saco de dinheiro": "💰",
    "cartão de crédito": "💳",
    "gema": "💎",
    "chave inglesa": "🔧",
    "martelo": "🔨",
    "cadeado": "🔒",
    "chave": "🔑",
    "bomba": "💣",
    "pílula": "💊",
    "seringa": "💉",
    "telescópio": "🔭",
    "microscópio": "🔬",
    "lupa para a esquerda": "🔍",
  },
  Símbolos: {
    "coração vermelho": "❤️",
    "coração laranja": "🧡",
    "coração amarelo": "💛",
    "coração verde": "💚",
    "coração azul": "💙",
    "coração roxo": "💜",
    "coração preto": "🖤",
    "coração partido": "💔",
    "marca de beijo": "💋",
    "cem pontos": "💯",
    "colisão": "💥",
    "rapidez": "💨",
    "balão de diálogo": "💬",
    "zzz": "💤",
    "marca de seleção branca": "✅",
    "xis": "❌",
    "ponto de exclamação vermelho": "❗",
    "ponto de interrogação vermelho": "❓",
    "cifrão": "💲",
    "alta tensão": "⚡",
    "estrela branca média": "⭐",
    "círculo vermelho": "🔴",
    "círculo verde": "🟢",
    "círculo azul": "🔵",
    "quadrado vermelho": "🟥",
    "quadrado verde": "🟩",
    "quadrado azul": "🟦",
    "botão de música": "🎵",
    "proibido": "🚫",
    "aviso": "⚠️",
  },
};

const icons = [
  Face1,
  Face2,
  Face3,
  Face4,
  Face5,
  Face6,
  Face7,
  Face8,
  Face9,
  Face10,
  Face11,
  Face12,
];

const settings = useSettingsStore();
const currentIcon = ref(0);
const search = ref("");
const cursorPos = ref(0);
const isFocused = ref(false);
const searchInput = useTemplateRef("searchInput");
const isOpen = ref(false);
const selectRef = useTemplateRef("selectRef");
const dropdownRef = useTemplateRef("dropdownRef");
const dialogIgnore = inject("dialogIgnore", []);
const popupIgnore = inject("popupIgnore", []);

const randomizeIcon = () => {
  if (!isOpen.value && !settings.disabled.includes(settings.active)) {
    let idx;
    do {
      idx = Math.floor(Math.random() * icons.length);
    } while (idx === currentIcon.value && icons.length > 1);
    currentIcon.value = idx;
  }
};

const { width, height } = useWindowSize();
const { top, bottom, left, width: selectWidth } = useElementBounding(selectRef);
const dropdownStyle = ref({});

const filtered = computed(() => {
  if (!search.value) return emojiData;
  const q = search.value.toLowerCase();
  const result = {};
  Object.entries(emojiData).forEach(([cat, items]) => {
    const matched = {};
    Object.entries(items).forEach(([name, emoji]) => {
      if (name.toLowerCase().includes(q)) matched[name] = emoji;
    });
    if (Object.keys(matched).length > 0) result[cat] = matched;
  });
  return result;
});

const updatePosition = () => {
  if (selectRef.value) {
    const rect = selectRef.value.getBoundingClientRect();
    const vh = window.innerHeight,
      vw = window.innerWidth;
    const spaceBelow = vh - rect.bottom,
      spaceAbove = rect.top;
    const dropdownH = 384,
      dropdownW = 320;
    const openUp = spaceBelow < dropdownH + 16 && spaceAbove >= dropdownH + 16;
    let top,
      left = rect.left;
    if (openUp) {
      top = rect.top - dropdownH - 8;
      if (top < 0) top = 8;
    } else {
      top = rect.bottom + 8;
      if (top + dropdownH > vh) top = vh - dropdownH - 8;
    }
    if (left + dropdownW > vw) left = vw - dropdownW - 8;
    if (left < 0) left = 8;
    dropdownStyle.value = {
      position: "fixed",
      top: `${Math.max(0, top)}px`,
      left: `${Math.max(0, left)}px`,
      zIndex: "9999",
    };
  }
};

const updateCursor = () => {
  if (settings.chatInput) {
    isFocused.value = document.activeElement === settings.chatInput;
    if (isFocused.value) cursorPos.value = settings.chatInput.selectionStart || 0;
    else cursorPos.value = settings.chatMessage.length;
  }
};

const toggle = async (e) => {
  if (e.currentTarget instanceof HTMLElement) {
    isOpen.value = !isOpen.value;
    if (isOpen.value) {
      await nextTick();
      updatePosition();
      if (searchInput.value) searchInput.value.focus();
    }
  }
};

const insertEmoji = (emoji) => {
  const msg = settings.chatMessage,
    before = msg.slice(0, cursorPos.value),
    after = msg.slice(cursorPos.value);
  settings.chatMessage = before + emoji + after;
  isOpen.value = false;
  search.value = "";
  if (settings.chatInput) {
    settings.chatInput.focus();
    const pos = cursorPos.value + emoji.length;
    setTimeout(() => {
      if (settings.chatInput) settings.chatInput.setSelectionRange(pos, pos);
    }, 0);
  }
};

const onClickOutside = (e) => {
  if (
    e.target instanceof Node &&
    selectRef.value &&
    dropdownRef.value &&
    !selectRef.value.contains(e.target) &&
    !dropdownRef.value.contains(e.target)
  ) {
    isOpen.value = false;
    search.value = "";
    document.body.style.overflowX = "";
  }
};

onMounted(() => {
  document.addEventListener("mousedown", onClickOutside);
});
onBeforeUnmount(() => {
  document.removeEventListener("mousedown", onClickOutside);
  document.body.style.overflowX = "";
  const el = dropdownRef.value;
  if (el) {
    const i = dialogIgnore.indexOf(el);
    if (-1 !== i) dialogIgnore.splice(i, 1);
    const j = popupIgnore.indexOf(el);
    if (-1 !== j) popupIgnore.splice(j, 1);
  }
});

watch([width, height, top, bottom, left, selectWidth], () => {
  if (isOpen.value) updatePosition();
});
watch(isOpen, async (open) => {
  await nextTick();
  const el = dropdownRef.value;
  if (el)
    if (open) {
      document.body.style.overflowX = "hidden";
      dialogIgnore.push(el);
      popupIgnore.push(el);
      updatePosition();
    } else {
      document.body.style.overflowX = "";
      const i = dialogIgnore.indexOf(el);
      if (-1 !== i) dialogIgnore.splice(i, 1);
      const j = popupIgnore.indexOf(el);
      if (-1 !== j) popupIgnore.splice(j, 1);
    }
});
</script>

<template>
  <div
    ref="selectRef"
    class="relative"
    :style="{
      '--main': settings.tagBgColor(settings.active),
      '--mainText': settings.tagTextColor(settings.active),
    }"
  >
    <button
      :disabled="settings.disabled.includes(settings.active)"
      :class="[
        'relative z-0 size-11 rounded-md flex items-center justify-center transition disabled:cursor-not-allowed',
        isOpen
          ? theme.grayscale
            ? 'bg-white text-from'
            : 'bg-main text-mainText'
          : 'bg-black/50 text-white/50 hover:text-white',
      ]"
      @mouseenter="randomizeIcon"
      @mousedown="updateCursor"
      @click="toggle"
    >
      <component :is="icons[currentIcon]" class="size-5" />
    </button>
    <Teleport to="body">
      <div
        :style="{
          ...dropdownStyle,
          '--main': settings.tagBgColor(settings.active),
          '--mainText': settings.tagTextColor(settings.active),
        }"
        :class="[
          'bg-black/50 ring-1 ring-white/10 rounded-lg flex flex-col items-stretch max-h-64 w-56 transition',
          isOpen ? '' : 'opacity-0 translate-y-2 pointer-events-none',
        ]"
        ref="dropdownRef"
      >
        <div class="relative z-10 p-2">
          <input
            ref="searchInput"
            type="text"
            v-model="search"
            placeholder="Pesquisar emoji..."
            class="w-full bg-black/50 ring-1 ring-white/5 rounded-md py-2 px-3 text-sm placeholder:text-white/50 focus:ring-white/20 outline-none transition"
          />
        </div>
        <div
          :class="[
            'flex-1 p-2 overflow-hidden overflow-y-auto space-y-3 relative z-10',
            theme.grayscale ? 'scrollbar-custom-grayscale' : 'scrollbar-custom',
          ]"
        >
          <div v-for="(items, category) in filtered" :key="category" class="space-y-2">
            <h3 class="text-xs font-semibold text-white/70 uppercase py-1">
              {{ category }}
            </h3>
            <div class="grid grid-cols-5 gap-1">
              <button
                v-for="(emoji, name) in items"
                :key="String(name)"
                @click="insertEmoji(emoji)"
                :title="String(name)"
                class="aspect-square flex items-center justify-center text-2xl rounded hover:bg-black/50 transition cursor-pointer"
              >
                {{ emoji }}
              </button>
            </div>
          </div>
          <div
            v-if="0 === Object.keys(filtered).length"
            class="text-white text-center px-4 py-8"
          >
            Nenhum emoji encontrado
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>
