"use strict";

// Renders versions.json: one section per episode, one card per version, newest first.
const root = document.querySelector("#episodes");
const status = document.querySelector("#versions-status");
const mediaPath = /^media\/[A-Za-z0-9._\/-]+\.(mp4|vtt|webp|jpg|png)$/;
const themeOrder = { light: 0, dark: 1 };
const label = (v) => (typeof v.theme === "string" ? `${v.id} · ${v.theme}` : v.id);
const driveUrl = /^https:\/\/drive\.google\.com\/(file\/d|drive\/folders)\/[A-Za-z0-9_-]{20,}(\/view)?$/;
const ok = (value, pattern) => typeof value === "string" && pattern.exec(value)?.[0] === value;

function el(tag, props = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else node.setAttribute(key, value);
  }
  node.append(...children.filter(Boolean));
  return node;
}

// A film's still picture is fetched only when the film is near the screen (there are over a hundred).
const posters = new IntersectionObserver((entries) => {
  for (const { isIntersecting, target } of entries) {
    if (!isIntersecting) continue;
    target.setAttribute("poster", target.dataset.poster);
    posters.unobserve(target);
  }
}, { rootMargin: "800px 0px" });

function versionCard(episode, version) {
  const titleId = `${episode.id}-${version.id}${typeof version.theme === "string" ? `-${version.theme}` : ""}`;
  const card = el("article", { class: "lesson version", "aria-labelledby": titleId });
  const header = el("header", {},
    el("h3", { id: titleId, text: `${label(version)} · ${version.date}` }),
    version.runtime ? el("span", { class: "runtime", text: version.runtime }) : null);
  card.append(header);
  if (version.status) card.append(el("p", { class: version.status === "Current cut" ? "version-status now" : "version-status", text: version.status }));
  if (typeof version.variantOf === "string") card.append(el("p", { class: "version-variant", text: `Theme variant of ${version.variantOf}: same timing, narration, sounds and captions.` }));
  card.append(el("p", { class: "version-summary", text: version.summary }));

  if (ok(version.video, mediaPath)) {
    const video = el("video", { controls: "", playsinline: "", preload: "none", width: "1280", height: "720" });
    video.setAttribute("aria-label", `${episode.title}, ${label(version)}`);
    if (ok(version.poster, mediaPath)) {
      video.dataset.poster = version.poster;
      posters.observe(video);
    }
    video.append(el("source", { src: version.video, type: "video/mp4" }));
    if (ok(version.captions, mediaPath)) video.append(el("track", { src: version.captions, kind: "captions", srclang: "en", label: "English", default: "" }));
    video.addEventListener("play", () => {
      for (const other of document.querySelectorAll("video")) if (other !== video) other.pause();
    });
    card.append(el("div", { class: "player" }, video));
  }

  if (Array.isArray(version.changes) && version.changes.length) {
    const list = el("ul", { class: "version-changes" });
    for (const change of version.changes) if (typeof change === "string") list.append(el("li", { text: change }));
    card.append(el("details", {}, el("summary", { text: "What changed" }), list));
  }

  const links = el("p", { class: "version-links" });
  if (ok(version.video, mediaPath)) links.append(el("a", { href: version.video, text: "Open MP4" }));
  if (ok(version.contactSheet, mediaPath)) links.append(el("a", { href: version.contactSheet, text: "Contact sheet" }));
  if (ok(version.drive, driveUrl)) links.append(el("a", { href: version.drive, text: "Drive folder" }), el("small", { text: " (Drive access required)" }));
  card.append(links);
  return card;
}

async function load() {
  try {
    const response = await fetch("versions.json", { cache: "no-cache" });
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    for (const episode of data.episodes ?? []) {
      const section = el("section", { class: "episode-versions", "aria-labelledby": `${episode.id}-title` },
        el("h2", { id: `${episode.id}-title`, text: `${episode.code} · ${episode.title}` }));
      if (episode.note) section.append(el("p", { class: "episode-note", text: episode.note }));
      if (ok(episode.originalArchive, driveUrl)) {
        section.append(el("p", { class: "version-links" },
          el("a", { href: episode.originalArchive, text: "Original editable archive on Drive" })));
      }
      const grid = el("div", { class: "library" });
      const versions = [...(episode.versions ?? [])].sort((a, b) => String(b.date).localeCompare(String(a.date)) || String(b.id).localeCompare(String(a.id)) || (themeOrder[a.theme] ?? 9) - (themeOrder[b.theme] ?? 9));
      for (const version of versions) grid.append(versionCard(episode, version));
      section.append(grid);
      root.append(section);
    }
    status.hidden = true;
    // The list is drawn after the page loads, so a saved link such as #ll05-title is followed here.
    if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView({ behavior: "instant" });
  } catch {
    status.textContent = "The versions list couldn’t load. Reload the page to try again.";
  }
}

load();
