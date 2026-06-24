/**
 * Mock de ambiente NUI (FiveM) para rodar no navegador durante o dev.
 *
 * Fora do jogo não existe `GetParentResourceName`, o `fetch` para
 * `https://chat/<callback>` não resolve, e o client nunca dispara os
 * `SendNUIMessage`. Este módulo simula tudo isso. Todo o corpo fica atrás de
 * `import.meta.env.DEV && isBrowser()`, então em produção (`vite build`) vira
 * código morto e some do bundle, e dentro do CEF do FiveM não ativa.
 */
import isBrowser from "@utils/isBrowser";

if (import.meta.env.DEV && isBrowser()) {
  const THEME_URL = "https://atmusbr.github.io/theme.json";
  const BACKGROUND_URL = "https://atmusbr.github.io/background.jpg";
  const FAVICON_URL = "https://atmusbr.github.io/favicon.png";

  // 1) Stub do resource name.
  if (typeof window.GetParentResourceName !== "function") {
    window.GetParentResourceName = () => "chat";
  }

  // 2) Intercepta chamadas NUI (https://chat/<callback> e https://vrp/<callback>).
  const realFetch = window.fetch.bind(window);
  let themeCache = null;

  const getTheme = async () => {
    if (themeCache) return themeCache;
    try {
      const res = await realFetch(THEME_URL);
      themeCache = await res.json();
    } catch (err) {
      console.warn("[mock] falha ao buscar theme.json, usando defaults", err);
      themeCache = {};
    }
    return themeCache;
  };

  const callbacks = {
    Theme: () => getTheme(),
    Close: (body) => {
      console.log("[mock] Close", body);
      return {};
    },
    ChatSubmit: (body) => {
      console.log("[mock] ChatSubmit", body);
      return {};
    },
  };

  window.fetch = async (input, init) => {
    const url = typeof input === "string" ? input : (input?.url ?? "");
    const match = /^https?:\/\/(?:chat|vrp|nui-fallback)\/(.+)$/.exec(url);
    if (!match) return realFetch(input, init);

    const method = match[1];
    let body = {};
    try {
      if (init?.body) body = JSON.parse(init.body);
    } catch {
      /* corpo não-JSON, ignora */
    }
    const handler = callbacks[method];
    const data = handler ? await handler(body) : {};
    return new Response(JSON.stringify(data ?? {}), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  };

  // 3) Favicon + fundo (simula a cena do jogo atrás da NUI transparente).
  const applyAssets = () => {
    let icon = document.querySelector("link[rel~='icon']");
    if (!icon) {
      icon = document.createElement("link");
      icon.rel = "icon";
      document.head.appendChild(icon);
    }
    icon.href = FAVICON_URL;

    const s = document.body.style;
    s.backgroundImage = `url("${BACKGROUND_URL}")`;
    s.backgroundSize = "cover";
    s.backgroundPosition = "center";
    s.backgroundRepeat = "no-repeat";
  };
  if (document.body) applyAssets();
  else document.addEventListener("DOMContentLoaded", applyAssets);

  // 4) Helpers para testar qualquer evento pelo console do navegador (window.nui).
  const send = (Action, Payload) =>
    window.postMessage({ Action, Payload }, "*");

  window.nui = {
    send,
    chat: (tags = ["RPG"], block = [], disabled = []) =>
      send("Chat", { Tags: tags, Block: block, Disabled: disabled }),
    message: (tag, author, message, html = false, highlight = false) =>
      send("Message", {
        Tag: tag,
        Author: author,
        Message: message,
        Html: html,
        Highlight: highlight,
      }),
    showMe: (id, author, message, x = 0.5, y = 0.4, postit = false) =>
      send("ShowMe", {
        Id: id,
        Author: author,
        Message: message,
        X: x,
        Y: y,
        Postit: postit,
      }),
    updateMe: (id, message, x, y) =>
      send("UpdateMe", { Id: id, Message: message, X: x, Y: y }),
    removeMe: (id) => send("RemoveMe", id),
  };

  const seed = () => {
    send("Chat", { Tags: ["RPG"], Block: [], Disabled: [] });
    send("Message", {
      Tag: "GERAL",
      Author: "Sistema",
      Message: "Bem-vindo ao chat!",
      Html: false,
      Highlight: false,
    });
    send("Message", {
      Tag: "OOC",
      Author: "Admin",
      Message: "[OOC] Servidor online.",
      Html: false,
      Highlight: false,
    });
    send("Message", {
      Tag: "RPG",
      Author: "NPC",
      Message: "Você chega na cidade.",
      Html: false,
      Highlight: true,
    });

    console.log(
      [
        "%c[mock] Helpers de teste (window.nui):",
        "  nui.chat(['RPG', 'LOCAL'], [], [])                              // abre chat com tags",
        "  nui.message('GERAL', 'Player', 'Olá mundo!')                   // mensagem GERAL",
        "  nui.message('OOC', 'Admin', 'Servidor ok')                     // mensagem OOC",
        "  nui.message('RPG', 'NPC', 'Texto', false, true)                // mensagem destacada",
        "  nui.showMe(1, 'Player', '*acena para você*', 0.5, 0.4)         // ação /me",
        "  nui.updateMe(1, '*acena novamente*', 0.5, 0.5)                 // atualiza /me",
        "  nui.removeMe(1)                                                // remove /me",
        "  nui.send('Chat', { Tags: [], Block: [], Disabled: [] })         // evento raw",
      ].join("\n"),
      "font-weight:bold",
    );
  };

  setTimeout(seed, 50);
}
