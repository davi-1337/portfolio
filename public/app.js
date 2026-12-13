(() => {
  "use strict";
  const root = document.documentElement;
  const get = (key) => {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  };
  const save = (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch {
      /* Settings still work in this tab. */
    }
  };
  const locale = get("language") || navigator.languages?.[0] || navigator.language;
  root.lang = /^pt(-|$)/i.test(locale) ? "pt" : "en";
  root.dataset.theme = get("theme") === "light" ? "light" : "dark";

  document.addEventListener("DOMContentLoaded", () => {
    const theme = document.querySelector("#theme");
    const portrait = document.querySelector(".portrait");
    const languages = document.querySelectorAll("[data-lang]");
    const description = document.querySelector('meta[name="description"]');
    const englishTitle = document.title;
    const englishDescription = description.content;
    function label(button, text) {
      button.title = text;
      button.setAttribute("aria-label", text);
    }
    function update() {
      const pt = root.lang === "pt";
      const light = root.dataset.theme === "light";
      languages.forEach((button) => button.setAttribute("aria-pressed", button.dataset.lang === root.lang));
      label(
        theme,
        light ? (pt ? "Usar tema escuro" : "Use dark theme") : pt ? "Usar tema claro" : "Use light theme",
      );
      if (portrait) label(portrait, pt ? "Retrato em ASCII" : "ASCII portrait");
      document.title = (pt && document.body.dataset.ptTitle) || englishTitle;
      description.content = (pt && description.dataset.pt) || englishDescription;
    }
    languages.forEach((button) =>
      button.addEventListener("click", () => {
        root.lang = button.dataset.lang;
        save("language", root.lang);
        update();
      }),
    );
    theme.addEventListener("click", () => {
      root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
      save("theme", root.dataset.theme);
      update();
    });
    portrait?.addEventListener("click", () => {
      portrait.setAttribute("aria-pressed", portrait.getAttribute("aria-pressed") !== "true");
    });
    update();

    const audio = document.querySelector("audio");
    if (!audio) return;
    const toggle = document.querySelector("#listen");
    const samples = document.querySelector("#samples");
    const buttons = document.querySelectorAll("[data-voice]");
    const error = document.querySelector("#audio-error");
    const progress = document.querySelector("progress");
    let selected;
    function sync() {
      buttons.forEach((button) => {
        const playing = button === selected && !audio.paused;
        button.setAttribute("aria-pressed", playing);
        button.querySelector("use").setAttribute("href", "/assets/icons.svg#" + (playing ? "pause" : "play"));
      });
      progress.value = audio.ended ? 0 : audio.currentTime / audio.duration || 0;
    }
    ["play", "pause", "ended", "timeupdate", "emptied"].forEach((event) =>
      audio.addEventListener(event, sync),
    );
    toggle?.addEventListener("click", () => {
      samples.hidden = !samples.hidden;
      toggle.setAttribute("aria-expanded", !samples.hidden);
      if (samples.hidden) {
        audio.pause();
        audio.currentTime = 0;
      }
    });
    buttons.forEach((button) =>
      button.addEventListener("click", async () => {
        error.hidden = true;
        if (selected === button && !audio.paused) return audio.pause();
        if (selected !== button || audio.error) {
          selected = button;
          audio.src = "/assets/" + button.dataset.voice + ".wav";
        }
        try {
          await audio.play();
        } catch (e) {
          if (e.name !== "AbortError" && selected === button) error.hidden = false;
          sync();
        }
      }),
    );
    window.addEventListener("pagehide", () => audio.pause());
  });
})();
