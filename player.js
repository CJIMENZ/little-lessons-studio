"use strict";
const $ = id => document.getElementById(id);
const allLessons = {
  title: "Little Lessons: all twenty lessons",
  frame: "https://www.youtube-nocookie.com/embed/VKHFuQuJnc0?rel=0&autoplay=1&playsinline=1",
  page: "https://www.youtube.com/watch?v=VKHFuQuJnc0",
};
let screen = "light"; // light or dark; stays as chosen for the next lesson

function make(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

/* One full-screen player: the long film from YouTube, or a single lesson from this site. */
const theatre = $("theatre");

function stop() {
  $("t-screen").querySelector("video")?.pause();
  $("t-screen").replaceChildren(); // removing the frame also stops YouTube
}

function link(text, href, save) {
  $("t-link").textContent = text;
  $("t-link").href = href;
  $("t-link").toggleAttribute("download", save);
  if (save) $("t-link").removeAttribute("target");
  else $("t-link").target = "_blank";
  $("t-link").rel = "noopener";
}

function show(title) {
  $("t-title").textContent = title;
  $("t-note").textContent = "";
  if (!theatre.open) theatre.showModal();
}

function openAll() {
  stop();
  const frame = make("iframe");
  frame.title = allLessons.title;
  frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
  frame.allowFullscreen = true;
  frame.referrerPolicy = "strict-origin-when-cross-origin";
  frame.src = allLessons.frame;
  $("t-screen").append(frame);
  $("t-switch").hidden = true;
  link("Watch on YouTube", allLessons.page, false);
  show(allLessons.title);
}

function openLesson(lesson, at = 0) {
  stop();
  const film = lesson[screen];
  const video = make("video");
  video.controls = true;
  video.playsInline = true;
  video.preload = "auto";
  video.poster = film.picture;
  video.setAttribute("aria-label", lesson.title);
  const captions = make("track");
  Object.assign(captions, { kind: "captions", srclang: "en", label: "English", src: lesson.captions, default: true });
  video.append(captions);
  video.addEventListener("error", () => { $("t-note").textContent = "This lesson didn’t load. Close it and try again."; });
  video.src = film.video;
  if (at) video.addEventListener("loadedmetadata", () => { video.currentTime = at; }, { once: true });
  $("t-screen").append(video);
  const other = screen === "light" ? "dark" : "light";
  $("t-switch").hidden = false;
  $("t-switch").textContent = other === "dark" ? "Dark screen" : "Light screen";
  $("t-switch").onclick = () => { screen = other; openLesson(lesson, video.currentTime); };
  link("Save the film", film.video, true);
  show(lesson.title);
  video.play().catch(error => {
    if (error.name !== "AbortError" && !video.error) $("t-note").textContent = "Press play to start.";
  });
  video.addEventListener("playing", () => { $("t-note").textContent = ""; });
}

$("t-close").addEventListener("click", () => theatre.close());
theatre.addEventListener("close", stop);
$("watch-all").addEventListener("click", openAll);
document.querySelector(".cta").hidden = false;

function card(lesson) {
  const item = make("li", "card");
  item.id = lesson.id;
  const art = make("button", "art");
  art.setAttribute("aria-label", `Watch ${lesson.label}: ${lesson.title}`);
  const image = make("img");
  image.loading = "lazy";
  image.decoding = "async";
  image.width = 1280;
  image.height = 720;
  image.src = lesson.light.picture;
  image.alt = "";
  art.append(image, make("span", "play"));
  const watch = make("button", "", "Watch ");
  watch.append(make("small", "", lesson.runtime));
  watch.setAttribute("aria-label", `Watch: ${lesson.title}, ${lesson.runtime}`);
  for (const button of [art, watch]) button.addEventListener("click", () => openLesson(lesson));
  const copy = make("div", "copy");
  const two = make("div", "two");
  two.append(watch);
  copy.append(make("p", "tag", lesson.label), make("h2", "", lesson.title), make("p", "about", lesson.description), two);
  item.append(art, copy);
  return item;
}

/* Saved links to a lesson, such as #letters, show its card. */
function followLink(event) {
  document.querySelector(".card.here")?.classList.remove("here");
  const target = $(decodeURIComponent(location.hash.slice(1)));
  if (!target) return;
  target.scrollIntoView({ behavior: event ? "auto" : "instant" });
  if (target.classList.contains("card")) target.classList.add("here");
}

async function load() {
  const response = await fetch("lessons.json", { cache: "no-cache" });
  if (!response.ok) throw new Error("Catalog request failed");
  const lessons = await response.json();
  $("lesson-list").append(...lessons.map(card));
  // A different lesson each day, in order.
  const day = Math.floor((Date.now() - new Date().getTimezoneOffset() * 60000) / 86400000);
  const today = lessons[day % lessons.length];
  $("today").setAttribute("aria-label", `Today’s lesson: ${today.title}`);
  $("today").addEventListener("click", () => openLesson(today));
  $("today").hidden = false;
  followLink(null);
  addEventListener("hashchange", followLink);
}
load().catch(() => { $("status").textContent = "The lessons didn’t load. Refresh the page to try again."; });
