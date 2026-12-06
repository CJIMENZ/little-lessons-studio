"use strict";

const players = Array.from(document.querySelectorAll(".lesson"));

for (const lesson of players) {
  const video = lesson.querySelector("video");
  const play = lesson.querySelector(".play");
  const status = lesson.querySelector(".player-status");

  play.addEventListener("click", async () => {
    const hadFocus = document.activeElement === play;
    play.disabled = true;
    status.hidden = true;
    try {
      await video.play();
      video.controls = true;
      play.hidden = true;
      if (hadFocus) video.focus();
    } catch {
      status.textContent = "Playback couldn’t start. Try Play again.";
      status.hidden = false;
    } finally {
      play.disabled = false;
    }
  });

  // Pause the other lessons when one starts playing.
  video.addEventListener("play", () => {
    for (const other of players) {
      if (other !== lesson) other.querySelector("video").pause();
    }
  });

  video.controls = false;
  play.hidden = false;
}

// Light / dark screen choice for lessons that have both cuts (same timing, audio and captions).
for (const lesson of players) {
  const video = lesson.querySelector("video");
  const buttons = Array.from(lesson.querySelectorAll(".theme-button"));
  if (!buttons.length || !video.dataset.lightSrc || !video.dataset.darkSrc) continue;
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const theme = button.dataset.theme === "dark" ? "dark" : "light";
      const src = theme === "dark" ? video.dataset.darkSrc : video.dataset.lightSrc;
      const poster = theme === "dark" ? video.dataset.darkPoster : video.dataset.lightPoster;
      const source = video.querySelector("source");
      if (source.getAttribute("src") === src) return;
      const time = video.currentTime;
      const wasPlaying = !video.paused;
      source.setAttribute("src", src);
      if (poster) video.poster = poster;
      video.load();
      if (time > 0) video.addEventListener("loadedmetadata", () => { video.currentTime = time; if (wasPlaying) video.play().catch(() => {}); }, { once: true });
      for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
    });
  }
}
