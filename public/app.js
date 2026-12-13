import {
  defaults,
  limits,
  normalize,
  safeImage,
  encodeStory,
  decodeStory,
} from "./story-core.js";
const $ = (s) => document.querySelector(s),
  stage = $("#stage"),
  dialog = $("#editor"),
  form = $("#edit-form");
const key = "little-heart-draft-v1";
let base = defaults,
  story = defaults,
  step = 0,
  recipientMode = false,
  opening = false,
  transitionId = 0,
  photoDraft = [],
  toastTimer,
  musicTimer,
  ctx,
  playing = false,
  closeness = 50;
const names = [
  "Hello my love",
  "I know I hurt you",
  "You mean everything and more to me",
  "I'm so sorry",
  "My promise to you",
  "From my heart",
  "One more chance",
];
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
function bear(
  x = 20,
  y = 0,
  s = 1,
  color = "#c99565",
  sad = false,
  sign = false,
  panda = false,
) {
  return `<g transform="translate(${x} ${y}) scale(${s})" stroke="#80614f" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><ellipse cx="100" cy="183" rx="57" ry="10" fill="#c5a7be" opacity=".20" stroke="none"/><circle cx="63" cy="39" r="21" fill="${panda ? "#655565" : color}"/><circle cx="137" cy="39" r="21" fill="${panda ? "#655565" : color}"/><circle cx="63" cy="39" r="11" fill="#e8b1a5" stroke="none"/><circle cx="137" cy="39" r="11" fill="#e8b1a5" stroke="none"/><ellipse cx="100" cy="140" rx="39" ry="39" fill="${color}"/><ellipse cx="100" cy="146" rx="24" ry="27" fill="#fff1da" stroke="none"/><ellipse cx="72" cy="174" rx="20" ry="13" fill="${color}"/><ellipse cx="128" cy="174" rx="20" ry="13" fill="${color}"/><rect x="47" y="43" width="106" height="83" rx="43" fill="${color}"/><ellipse cx="100" cy="101" rx="26" ry="17" fill="#fff1da" stroke="none"/>${panda ? '<ellipse cx="77" cy="80" rx="14" ry="16" fill="#655565" stroke="none"/><ellipse cx="123" cy="80" rx="14" ry="16" fill="#655565" stroke="none"/>' : ""}<ellipse cx="77" cy="80" rx="4" ry="6" fill="${panda ? "white" : "#47352f"}" stroke="none"/><ellipse cx="123" cy="80" rx="4" ry="6" fill="${panda ? "white" : "#47352f"}" stroke="none"/><circle cx="78" cy="78" r="1.6" fill="white" stroke="none"/><circle cx="124" cy="78" r="1.6" fill="white" stroke="none"/><ellipse cx="66" cy="94" rx="10" ry="5" fill="#e9a4a3" stroke="none"/><ellipse cx="134" cy="94" rx="10" ry="5" fill="#e9a4a3" stroke="none"/><path d="M95 96 Q100 92 105 96 Q104 101 100 102 Q96 101 95 96" fill="#63443b"/><path d="${sad ? "M91 112 Q100 103 109 112" : "M91 106 Q100 116 109 106"}" fill="none"/>${sad ? '<path d="M70 69l10 -4M120 65l10 4" fill="none"/><path d="M134 83q9 13 2 15q-7-1-2-15" fill="#a8cfea" stroke="none"/>' : ""}${sign ? `<rect x="63" y="121" width="74" height="48" rx="7" fill="#fff8e7"/><text x="100" y="139" text-anchor="middle" font-size="13" font-family="Georgia" fill="#745449" stroke="none">I’m</text><text x="100" y="154" text-anchor="middle" font-size="14" font-family="Georgia" fill="#745449" stroke="none">sorry ♡</text><ellipse cx="62" cy="137" rx="12" ry="16" fill="${color}"/><ellipse cx="138" cy="137" rx="12" ry="16" fill="${color}"/>` : '<path d="M70 132q7 24 29 15M130 132q-7 24-29 15" fill="none"/>'}</g>`;
}
const heart = (x, y, s = 1, c = "#df9db6") =>
  `<path transform="translate(${x} ${y}) scale(${s})" d="M0 8C-15-3-24 14 0 27C24 14 15-3 0 8Z" fill="${c}"/>`;
function art(k) {
  let c = "";
  if (k === "intro")
    c = bear(20, 0, 1, "#c99565", true, true) + heart(194, 36, 0.7);
  if (k === "hurt" || k === "happy")
    c =
      bear(-10, 38, 0.78, "#f6e9da", k === "hurt") +
      bear(89, 35, 0.78, "#c99565", k === "hurt") +
      heart(123, 22, 0.85);
  if (k === "care")
    c =
      bear(20, 0, 1, "#f7eadb") +
      heart(120, 121, 1.05) +
      heart(195, 35, 0.6) +
      heart(46, 22, 0.45, "#b8b1e3");
  if (k === "sorry")
    c = bear(20, 0, 1, "#f5e9de", true, false, true) + heart(195, 40, 0.45);
  return `<div class="illustration" aria-hidden="true"><svg viewBox="0 0 240 205" xmlns="http://www.w3.org/2000/svg">${c}</svg></div>`;
}
const primary = (text, id = "next") =>
  `<button class="primary" id="${id}">${text} <span aria-hidden="true">→</span></button>`;
const chapter = (title, copy, kind, button) =>
  `<span class="eyebrow">CHAPTER ${String(step + 1).padStart(2, "0")} · ${names[step]}</span>${art(kind)}<h1>${title}</h1><p class="message">${esc(copy)}</p>${primary(button)}<p class="micro">A little note, just for you ♡</p>`;
function updateFooter() {
  const n = Math.min(step, 6);
  $("#back").disabled = step === 0 || opening;
  $("#dots").innerHTML = names
    .map(
      (_, i) =>
        `<span class="dot ${i === n ? "current" : i < n ? "past" : ""}" ${i === n ? 'aria-current="step"' : ""}></span>`,
    )
    .join("");
  $("#chapter").textContent = `${n + 1} / 7`;
}
function render(focus = false) {
  transitionId++;
  opening = false;
  document.body.dataset.theme = story.theme;
  $("#edit").hidden = recipientMode;
  stage.classList.remove("enter");
  void stage.offsetWidth;
  stage.classList.add("enter");
  let html = "";
  if (step === 0)
    html = chapter(
      `${esc(story.recipient)}…<br>I have something to say but was not sure how to say it.`,
      story.intro,
      "intro",
      "Hear me out",
    );
  if (step === 1)
    html = chapter(
      "I know I <em>hurt you.</em>",
      story.hurt,
      "hurt",
      "Keep going",
    );
  if (step === 2)
    html = chapter(
      "You mean <em>everything.</em> to me.",
      story.care,
      "care",
      "One more thing",
    );
  if (step === 3)
    html = chapter(
      "I’m truly <em>sorry.</em>",
      story.sorry,
      "sorry",
      "Read my letter",
    );
  if (step === 4)
    html = `<span class="eyebrow">CHAPTER 05 · SEALED WITH LOVE</span><h1>Something I wrote <em>for you.</em></h1><p class="message">I wanted to say this the right way. Here it goes…</p><div class="envelope-wrap"><button class="envelope" id="envelope" aria-label="Open your letter"><span class="paper-mini"><i></i><i></i><i></i><b>♡ ♥ ♡</b></span><span class="env-front"></span><span class="flap"></span><span class="seal">♥</span></button></div><p class="micro">Tap the envelope to open it</p>`;
  if (step === 5)
    html = `<span class="eyebrow">CHAPTER 06 · FROM MY HEART</span><article class="letter"><h2>Hi ${esc(story.recipient)}, ♡</h2><p class="letter-text">${esc(story.letter)}</p><p class="signature">- ${esc(story.sender)} ♥</p></article><h1 class="question">Can you forgive me? 🥺</h1><div class="meter-card"><div class="meter-label"><span>♡ HOW CLOSE ARE WE?</span><span id="meter-value">${closeness}%</span></div><div class="meter" aria-hidden="true"><span id="meter-fill" style="--progress:${closeness}%"></span></div><input id="closeness" type="range" min="0" max="100" value="${closeness}" aria-label="How ready do you feel to reconnect?"><p class="micro" id="meter-note">${meterNote(closeness)}</p></div><div class="choices">${primary("I forgive you ♡", "forgive")}<button class="secondary" id="time">I need more time</button></div><p class="micro">No pressure. Your feelings matter, whatever you choose.</p>`;
  if (step === 6)
    html = `<span class="eyebrow">CHAPTER 07 · A LITTLE NEW BEGINNING</span>${art("happy")}<h1>You have no idea <em>what this means.</em></h1><p class="message">${esc(story.celebration)}</p><div class="gallery" id="gallery"></div><p class="micro">Here’s to making more beautiful memories together.</p><button class="secondary" id="restart">↺ Read it again</button>`;
  if (step === 7)
    html = `${art("care")}<h1>Take all the <em>time you need.</em></h1><p class="message">You don’t owe me an answer today. I respect your feelings and your space.</p><button class="secondary" id="restart">↺ Read it again</button>`;
  stage.innerHTML = html;
  updateFooter();
  $("#next")?.addEventListener("click", () => go(step + 1));
  $("#envelope")?.addEventListener("click", openEnvelope);
  $("#forgive")?.addEventListener("click", () => {
    go(6);
    celebrate();
  });
  $("#time")?.addEventListener("click", () => go(7));
  $("#restart")?.addEventListener("click", () => {
    closeness = 50;
    go(0);
  });
  $("#closeness")?.addEventListener("input", (e) => {
    closeness = +e.target.value;
    $("#meter-value").textContent = closeness + "%";
    $("#meter-fill").style.setProperty("--progress", closeness + "%");
    $("#meter-note").textContent = meterNote(closeness);
  });
  if (step === 6) gallery();
  if (focus) {
    const h = stage.querySelector("h1");
    if (h) {
      h.tabIndex = -1;
      h.focus({ preventScroll: true });
    }
    window.scrollTo(0, 0);
  }
}
function meterNote(n) {
  return n < 25
    ? "It’s okay to need space."
    : n < 65
      ? "Take your time, at your own pace."
      : n < 95
        ? "One little step at a time."
        : "Thank you for being open to reconnecting.";
}
function go(n) {
  step = Math.max(0, Math.min(7, n));
  render(true);
}
function openEnvelope() {
  if (opening) return;
  opening = true;
  updateFooter();
  $("#envelope").classList.add("open");
  $("#envelope").disabled = true;
  const id = transitionId;
  setTimeout(
    () => {
      if (id === transitionId) go(5);
    },
    matchMedia("(prefers-reduced-motion: reduce)").matches ? 30 : 1450,
  );
}
function gallery() {
  const g = $("#gallery");
  if (!story.photos.length) return;
  story.photos.forEach((url, i) => {
    const fig = document.createElement("figure");
    fig.className = "polaroid";
    fig.style.setProperty("--angle", [-7, 5, -3, 6, -5, 3][i] + "deg");
    const placeholder = () => {
      const p = document.createElement("div");
      p.className = "memory-placeholder";
      p.textContent = ["♡", "✦", "♥", "♡", "✿", "♥"][i];
      return p;
    };
    if (url) {
      const img = document.createElement("img");
      img.src = url;
      img.alt = `Our memory ${i + 1}`;
      img.referrerPolicy = "no-referrer";
      img.addEventListener("error", () => img.replaceWith(placeholder()), {
        once: true,
      });
      fig.append(img);
    } else fig.append(placeholder());
    const cap = document.createElement("figcaption");
    cap.textContent = [
      "The little moments",
      "My favorite person",
      "More memories",
      "Us, always",
      "One day at a time",
      "With love",
    ][i];
    fig.append(cap);
    g.append(fig);
  });
}
function ambient() {
  for (let i = 0; i < 26; i++) {
    let p = document.createElement("span");
    p.className = "particle";
    p.textContent = ["♥", "♡", "✦", "·"][i % 4];
    p.style.cssText = `--left:${(i * 37.73) % 100}%;--size:${10 + (i % 5) * 4}px;--duration:${12 + (i % 8) * 2}s;--delay:${-i * 1.21}s;--drift:${((i % 7) - 3) * 22}px`;
    $("#ambient").append(p);
  }
}
function celebrate() {
  const c = $("#confetti");
  c.replaceChildren();
  for (let i = 0; i < 90; i++) {
    const p = document.createElement("span");
    p.className = "confetti-piece";
    p.style.cssText = `--x:${Math.random() * 100}%;--w:${5 + Math.random() * 7}px;--h:${7 + Math.random() * 8}px;--c:${["#c6a6ed", "#e9a0b5", "#a5c9ef", "#f4d388", "#b7d7b4"][i % 5]};--t:${2 + Math.random() * 2}s;--d:${Math.random() * 0.7}s;--dx:${Math.random() * 140 - 70}px`;
    c.append(p);
  }
  setTimeout(() => c.replaceChildren(), 5000);
}
function toast(s) {
  const t = $("#toast");
  t.textContent = s;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 3500);
}
function populate(s) {
  for (const k of [...Object.keys(limits), "theme"])
    form.elements.namedItem(k).value = s[k];
  photoDraft = [...s.photos];
  renderPhotoFields();
  $("#share-result").hidden = true;
  $("#editor-status").textContent = "";
}
function renderPhotoFields() {
  const p = $("#photo-fields");
  p.replaceChildren();
  photoDraft.forEach((url, i) => {
    const row = document.createElement("div");
    row.className = "photo-row";
    if (url.startsWith("data:") && safeImage(url)) {
      const img = document.createElement("img");
      img.src = url;
      img.alt = "Uploaded memory";
      row.append(img);
      const label = document.createElement("span");
      label.textContent = `Uploaded photo ${i + 1}`;
      label.style.flex = "1";
      row.append(label);
    } else {
      const input = document.createElement("input");
      input.type = "text";
      input.placeholder = "https://… or /assets/photo.jpg";
      input.value = url;
      input.setAttribute("aria-label", `Photo ${i + 1} URL`);
      input.addEventListener(
        "input",
        () => (photoDraft[i] = input.value.trim()),
      );
      row.append(input);
    }
    const b = document.createElement("button");
    b.type = "button";
    b.className = "icon-button";
    b.textContent = "×";
    b.setAttribute("aria-label", `Remove photo ${i + 1}`);
    b.addEventListener("click", () => {
      photoDraft.splice(i, 1);
      renderPhotoFields();
    });
    row.append(b);
    p.append(row);
  });
  $("#add-photo").disabled = photoDraft.length >= 6;
  $("#upload").disabled = photoDraft.length >= 6;
}
function readDraft() {
  if (!form.reportValidity()) return null;
  const photos = photoDraft.filter(Boolean);
  if (photos.some((x) => !safeImage(x))) {
    $("#editor-status").textContent =
      "Use valid HTTPS image URLs, /assets/ filenames, or uploaded images.";
    return null;
  }
  return normalize({ ...Object.fromEntries(new FormData(form)), photos }, base);
}
function save(s) {
  story = s;
  try {
    localStorage.setItem(key, JSON.stringify(s));
  } catch {
    toast("Browser storage is full. Your current preview still works.");
  }
}
async function compress(file) {
  if (!file.type.startsWith("image/") || file.size > 20 * 1024 * 1024)
    throw Error("Please select an image under 20 MB.");
  const bitmap = await createImageBitmap(file);
  try {
    const canvas = document.createElement("canvas");
    const ratio = Math.min(1, 480 / Math.max(bitmap.width, bitmap.height));
    canvas.width = Math.max(1, Math.round(bitmap.width * ratio));
    canvas.height = Math.max(1, Math.round(bitmap.height * ratio));
    const g = canvas.getContext("2d");
    g.fillStyle = "#fff";
    g.fillRect(0, 0, canvas.width, canvas.height);
    g.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.62);
  } finally {
    bitmap.close();
  }
}
$("#edit").addEventListener("click", () => {
  populate(story);
  dialog.showModal();
});
$("#close-editor").addEventListener("click", () => dialog.close());
$("#back").addEventListener("click", () => go(step === 7 ? 5 : step - 1));
$("#add-photo").addEventListener("click", () => {
  if (photoDraft.length < 6) {
    photoDraft.push("");
    renderPhotoFields();
  }
});
$("#upload").addEventListener("change", async (e) => {
  const files = [...e.target.files];
  e.target.value = "";
  $("#editor-status").textContent = "Preparing photos…";
  let failed = 0;
  for (const f of files) {
    if (photoDraft.length >= 6) break;
    try {
      photoDraft.push(await compress(f));
    } catch {
      failed++;
    }
  }
  renderPhotoFields();
  $("#editor-status").textContent = failed
    ? "Some images could not be opened. Try JPEG or PNG."
    : "Photos ready.";
});
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const s = readDraft();
  if (!s) return;
  save(s);
  dialog.close();
  go(0);
  toast("Your story is saved on this device.");
});
$("#reset").addEventListener("click", () => {
  populate(base);
  $("#editor-status").textContent =
    "Default messages restored in the editor. Save to apply.";
});
$("#share").addEventListener("click", async () => {
  const s = readDraft();
  if (!s) return;
  save(s);
  const url = new URL("/", location.origin);
  url.hash = "story=" + encodeStory(s);
  const field = $("#share-url");
  field.value = url.href;
  $("#share-result").hidden = false;
  const warning =
    url.href.length > 8000
      ? " Long link: use hosted photos for easier sharing."
      : "";
  try {
    await navigator.clipboard.writeText(url.href);
    $("#editor-status").textContent = "Recipient link copied!" + warning;
  } catch {
    field.focus();
    field.select();
    try {
      if (document.execCommand("copy")) {
        $("#editor-status").textContent = "Recipient link copied!" + warning;
        return;
      }
    } catch {}
    $("#editor-status").textContent =
      "Select and copy the link below." + warning;
  }
});
function note(hz, t, d) {
  const o = ctx.createOscillator(),
    g = ctx.createGain();
  o.type = "sine";
  o.frequency.value = hz;
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(0.065, t + 0.025);
  g.gain.exponentialRampToValueAtTime(0.001, t + d);
  o.connect(g);
  g.connect(ctx.destination);
  o.start(t);
  o.stop(t + d + 0.02);
}
function phrase() {
  if (!playing) return;
  const start = ctx.currentTime + 0.06;
  [
    261.63, 329.63, 392, 523.25, 440, 392, 329.63, 293.66, 349.23, 440, 523.25,
    440, 392, 329.63, 293.66, 261.63,
  ].forEach((n, i) => note(n, start + i * 0.46, 0.9));
  [130.81, 110, 146.83, 130.81].forEach((n, i) =>
    note(n, start + i * 1.84, 1.7),
  );
  musicTimer = setTimeout(phrase, 7360);
}
$("#music").addEventListener("click", async () => {
  try {
    if (playing) {
      playing = false;
      clearTimeout(musicTimer);
      await ctx.suspend();
    } else {
      ctx ??= new (window.AudioContext || window.webkitAudioContext)();
      await ctx.resume();
      playing = true;
      phrase();
    }
    $("#music").setAttribute("aria-pressed", String(playing));
    $("#music").setAttribute(
      "aria-label",
      playing ? "Pause background music" : "Play background music",
    );
    $("#music").textContent = playing ? "♪" : "♫";
  } catch {
    toast("Music is not available in this browser.");
  }
});
async function init() {
  ambient();
  try {
    let r = await fetch("/api/story");
    if (!r.ok) r = await fetch("/story.json");
    if (r.ok) base = normalize(await r.json());
  } catch {
    try {
      const r = await fetch("/story.json");
      if (r.ok) base = normalize(await r.json());
    } catch {}
  }
  story = base;
  const hash = location.hash;
  if (hash.startsWith("#story=")) {
    recipientMode = true;
    try {
      story = decodeStory(hash.slice(7));
    } catch {
      toast(
        "This story link is incomplete or invalid. Showing the default letter.",
      );
    }
  } else {
    try {
      const data = localStorage.getItem(key);
      if (data) {
        const saved = JSON.parse(data);
        if (saved.recipient === "Tyla, my love") saved.recipient = base.recipient;
        story = normalize(saved, base);
      }
    } catch {}
  }
  render();
}
init();
