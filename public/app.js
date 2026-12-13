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
  root.lang = get("language") === "pt" ? "pt" : "en";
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
      document.querySelectorAll("button[data-pt]").forEach((b) => label(b, b.dataset[root.lang]));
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

    const countryButtons = document.querySelectorAll(".country-flag");
    let clockTick;
    function closeClock() {
      clearInterval(clockTick);
      countryButtons.forEach((b) => {
        b.setAttribute("aria-expanded", false);
        b.nextElementSibling.hidden = true;
      });
    }
    countryButtons.forEach((b) =>
      b.addEventListener("click", () => {
        const box = b.nextElementSibling;
        const show = box.hidden;
        closeClock();
        if (!show) return;
        const format = new Intl.DateTimeFormat("pt-BR", {
          timeZone: "America/Sao_Paulo",
          hour: "2-digit",
          minute: "2-digit",
        });
        const tick = () => {
          box.querySelector("time").textContent = format.format(new Date());
        };
        tick();
        clockTick = setInterval(tick, 1000);
        box.hidden = false;
        b.setAttribute("aria-expanded", true);
        box.style.marginRight = "0px";
        const { left, right } = box.getBoundingClientRect();
        box.style.marginRight =
          (left < 10 ? left - 10 : Math.max(0, right - document.documentElement.clientWidth + 10)) + "px";
      }),
    );
    if (countryButtons.length) {
      document.addEventListener("click", (e) => {
        if (!e.target.closest(".country")) closeClock();
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape") closeClock();
      });
      document.addEventListener("focusin", (e) => {
        if (!e.target.closest(".country")) closeClock();
      });
      window.addEventListener("resize", closeClock);
      window.addEventListener("pagehide", closeClock);
    }

    const discord = document.querySelector("#discord");
    let feedback;
    discord?.addEventListener("click", async () => {
      const handle = discord.querySelector("span");
      try {
        await navigator.clipboard.writeText(handle.textContent);
        const copied = document.querySelector("#copied");
        copied.hidden = false;
        clearTimeout(feedback);
        feedback = setTimeout(() => {
          copied.hidden = true;
        }, 1600);
      } catch {
        const range = document.createRange();
        range.selectNodeContents(handle);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
    });

    const audio = document.querySelector("audio");
    if (!audio) return;
    // A loop of filtered noise with two slow, independent gusts. Nothing plays on page load.
    const ambience = document.querySelectorAll(".ambient");
    let breeze;
    function wind() {
      const context = new AudioContext();
      const sound = context.createBuffer(2, context.sampleRate * 7, context.sampleRate);
      for (let ch = 0; ch < 2; ch++) {
        const data = sound.getChannelData(ch);
        for (let i = 0; i < data.length; i++) data[i] = 2 * Math.random() - 1;
      }
      const source = context.createBufferSource();
      source.buffer = sound;
      source.loop = true;
      const high = context.createBiquadFilter();
      high.type = "highpass";
      high.frequency.value = 86;
      const low = context.createBiquadFilter();
      low.type = "lowpass";
      low.frequency.value = 720;
      low.Q.value = 0.4;
      const volume = context.createGain();
      volume.gain.value = 0;
      volume.gain.linearRampToValueAtTime(0.32, context.currentTime + 1.8);
      source.connect(high).connect(low).connect(volume).connect(context.destination);
      for (const [hz, amount] of [
        [0.072, 260],
        [0.127, 165],
      ]) {
        const gust = context.createOscillator();
        gust.frequency.value = hz;
        const depth = context.createGain();
        depth.gain.value = amount;
        gust.connect(depth).connect(low.frequency);
        gust.start();
      }
      source.start();
      return { context, volume };
    }
    function setWind(active) {
      ambience.forEach((button) => {
        button.setAttribute("aria-pressed", active);
        button.title =
          button.closest("[lang]").lang === "pt"
            ? active
              ? "Parar o vento"
              : "Ouvir o vento no gelo"
            : active
              ? "Stop the wind"
              : "Listen to the wind on the ice";
        button
          .querySelector("use")
          .setAttribute("href", "/assets/icons.svg?v=2#" + (active ? "pause" : "audio"));
      });
    }
    function stopWind() {
      if (!breeze) return;
      const { context, volume } = breeze;
      breeze = null;
      volume.gain.cancelScheduledValues(context.currentTime);
      volume.gain.setTargetAtTime(0, context.currentTime, 0.03);
      setTimeout(() => context.close(), 200);
      setWind(false);
    }
    ambience.forEach((button) =>
      button.addEventListener("click", async () => {
        if (breeze) return stopWind();
        audio.pause();
        try {
          breeze = wind();
          const track = breeze;
          await track.context.resume();
          if (breeze === track) setWind(true);
        } catch {
          stopWind();
          ambience.forEach((node) => (node.disabled = true));
        }
      }),
    );
    audio.addEventListener("play", stopWind);
    window.addEventListener("pagehide", stopWind);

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
        button
          .querySelector("use")
          .setAttribute("href", "/assets/icons.svg?v=2#" + (playing ? "pause" : "play"));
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
