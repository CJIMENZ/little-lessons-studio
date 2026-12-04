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

  // Two children can choose either lesson without competing audio.
  video.addEventListener("play", () => {
    for (const other of players) {
      if (other !== lesson) other.querySelector("video").pause();
    }
  });

  video.controls = false;
  play.hidden = false;
}
