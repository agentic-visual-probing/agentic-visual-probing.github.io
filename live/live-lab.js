// The live video and the request form as one element, for any page of this site:
//
//   <script type="module" src="/live/live-lab.js"></script>
//   <live-lab></live-lab>
//
// Its styles and ids stay inside it, so they can't clash with the rest of the page. What you put between the two tags
// appears below the video. To match a page's colours, set for example  live-lab { --accent: #234aa4; }  in its styles.
// The video's link and the texts are in settings.js.

import { settings } from "./settings.js";

const STYLE = `
  :host {
    --card: #fff; --quiet: #56615a; --line: #cfd6d1; --accent: #0b6b3f; --on-accent: #fff; --danger: #b3261e;
    display: block; container-type: inline-size; text-align: start; line-height: 1.5;
  }
  /* Dark only on pages that have a dark version themselves (color-scheme: light dark). */
  @supports (color: light-dark(#000, #fff)) {
    :host {
      --card: light-dark(#fff, #1c211e); --quiet: light-dark(#56615a, #a3b0a8); --line: light-dark(#cfd6d1, #3a443e);
      --accent: light-dark(#0b6b3f, #5fd598); --on-accent: light-dark(#fff, #08150e); --danger: light-dark(#b3261e, #ff8a80);
    }
  }
  * { box-sizing: border-box; }
  [hidden] { display: none !important; }

  /* With a video: beside the form if there is room, above it otherwise. Only the form or the status shows at a time. */
  #all { display: grid; gap: 1.5rem 2rem; max-width: 40rem; }
  #all.live { max-width: none; }
  @container (min-width: 56rem) {
    #all.live { grid-template: auto 1fr / minmax(0, 1fr) 21rem; }
    .live > :is(form, section) { grid-area: 1 / 2 / span 2; }
  }

  iframe { display: block; width: 100%; aspect-ratio: 16 / 9; border: 0; border-radius: .5rem; background: #000; }
  p { margin: 0 0 1rem; }
  h2 { margin: 0 0 .25rem; font-size: 1.25rem; line-height: 1.3; }
  label { display: block; margin-bottom: .35rem; font-weight: 600; }
  .quiet, .quote { color: var(--quiet); }
  .quiet { font-size: .9375rem; }
  [role="alert"] { margin: .5rem 0; color: var(--danger); font-weight: 600; }
  [role="alert"]:empty { display: none; }
  textarea, button { border: 1px solid var(--quiet); border-radius: .5rem; background: var(--card); color: inherit; font: inherit; }
  textarea { width: 100%; padding: .7rem .8rem; resize: vertical; }
  button { min-height: 2.75rem; padding: .5rem 1.1rem; font-weight: 600; cursor: pointer; }
  button:hover { border-color: currentColor; }
  button:disabled { opacity: .5; cursor: default; }
  .primary { border-color: var(--accent); background: var(--accent); color: var(--on-accent); }
  .example { display: block; width: 100%; margin-top: .5rem; font-weight: 400; text-align: left; }
  #watch { justify-self: start; padding: .7rem 1.4rem; border-radius: .5rem; font-weight: 600; text-decoration: none; }
  :focus-visible { outline: 3px solid var(--accent); outline-offset: 2px; }
  .row { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .75rem; margin: .6rem 0; }
  #status { align-self: start; padding: 1.1rem 1.25rem; border: 1px solid var(--line); border-radius: .6rem; background: var(--card); }
  #status p { overflow-wrap: anywhere; }
  #status p:last-of-type { margin-bottom: 0; }
  #again { margin-top: 1rem; }
`;

const CONTENT = `
  <div id="all">
    <iframe id="video" title="Live video" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen hidden></iframe>
    <a id="watch" class="primary" target="_blank" rel="noopener" hidden>Watch live on YouTube</a>

    <form id="form">
      <label for="text">Your request</label>
      <textarea id="text" rows="3" maxlength="300" required></textarea>
      <div class="row">
        <span id="count" class="quiet">0 / 300</span>
        <button id="send" class="primary">Send request</button>
      </div>
      <p id="error" role="alert"></p>
      <p class="quiet">Someone in the lab checks each request first. It may be shown on the video, so leave out names and personal details. <span id="note"></span></p>
      <div id="examples">
        <p class="quiet">Or start from one of these:</p>
      </div>
    </form>

    <section id="status" aria-live="polite" hidden>
      <p id="mine" class="quote"></p>
      <h2 id="stage"></h2>
      <p id="detail"></p>
      <button id="again" hidden>Send another</button>
    </section>

    <div id="below"><slot></slot></div>
  </div>
`;

const STAGES = {
  waiting: ["Waiting to be checked", "Someone in the lab will look at it soon."],
  running: ["Running now", "Watch it on the video."],
  done: ["Done", ""],
  failed: ["That one didn't work", ""],
  stopped: ["Stopped", ""],
  rejected: ["Not picked this time", "Try something else about the laser or the camera."],
};

const store = {
  get: () => { try { return JSON.parse(localStorage.getItem("live-lab-request")); } catch { return null; } },
  set: (value) => { try { localStorage.setItem("live-lab-request", JSON.stringify(value)); } catch {} },
};

// The address of the player for a link to a stream.
function player(link) {
  // Every kind of YouTube link has the video's 11-character name in it.
  const name = link.match(/(?:[?&]v=|youtu\.be\/|\/(?:live|embed|video)\/)([\w-]{11})/)?.[1];
  // It starts by itself, because YouTube then turns ads off for a live stream. Browsers only allow that without sound.
  const video = new URL(name ? `https://www.youtube-nocookie.com/embed/${name}?autoplay=1&mute=1&playsinline=1` : link);
  // Twitch only plays on pages that name themselves, and it also only starts by itself without sound.
  if (video.hostname === "player.twitch.tv") {
    video.searchParams.set("parent", location.hostname);
    video.searchParams.set("muted", "true");
  }
  // Every Cloudflare Stream link starts with https://customer-....cloudflarestream.com/, and then the stream's ID.
  if (video.hostname.endsWith(".cloudflarestream.com")) {
    video.pathname = `${video.pathname.split("/")[1]}/iframe`;
    video.search = "?autoplay=true&muted=true";
  }
  return video.href;
}

customElements.define("live-lab", class extends HTMLElement {
  connectedCallback() {
    if (this.shadowRoot) return; // it has only been moved
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLE}</style>${CONTENT}`;
    root.getElementById("below").hidden = !this.childElementCount;
    start((id) => root.getElementById(id));
  }
});

// Each check counts towards Cloudflare's free 100,000 requests a day, so this checks no more often than it must.
function start($) {
  const { queue } = settings;
  let mine = store.get();
  let open = false;
  let timer;

  $("note").textContent = settings.note;
  if (settings.video && settings.player) {
    $("video").src = player(settings.video);
    $("video").hidden = false;
    $("all").className = "live";
  } else if (settings.video) {
    $("watch").href = settings.video;
    $("watch").hidden = false;
  }
  for (const example of settings.examples) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "example";
    button.textContent = example;
    button.onclick = () => write(example);
    $("examples").append(button);
  }

  function write(text) {
    $("text").value = text;
    $("text").oninput();
    $("text").focus();
  }
  $("text").oninput = () => ($("count").textContent = `${$("text").value.length} / 300`);

  function show(stage, detail, finished = false) {
    $("form").hidden = true;
    $("status").hidden = false;
    $("mine").textContent = mine.text;
    if ($("stage").textContent !== stage) $("stage").textContent = stage;
    if ($("detail").textContent !== detail) $("detail").textContent = detail;
    $("again").hidden = !finished;
  }

  // How is my request getting on?
  async function check() {
    clearTimeout(timer);
    let wait = 15_000;
    if (!document.hidden) {
      try {
        const response = await fetch(`${queue}/api/prompts/${mine.id}`);
        if (response.status === 404) return reset();
        const { status, result, ahead } = await response.json();
        if (status === "running" || (status === "approved" && ahead < 2)) wait = 4000; // don't miss your turn
        if (status === "approved") {
          show("Approved", ahead === 0 ? "You're next." : `${ahead} ahead of you.`);
        } else {
          const [stage, detail] = STAGES[status];
          const finished = !["waiting", "running"].includes(status);
          show(stage, result || detail, finished);
          if (finished) return;
        }
      } catch {
        show("Reconnecting", "Your request is safe. Checking again shortly.");
      }
    }
    timer = setTimeout(check, wait);
  }

  // Can I send one? While requests are closed, keep looking, so nobody has to reload and lose the video.
  async function checkOpen() {
    clearTimeout(timer);
    if (!document.hidden) {
      try {
        ({ open } = await (await fetch(`${queue}/api/state`)).json());
      } catch {} // Without a connection it stays as it was.
      $("send").disabled = $("text").disabled = !open;
      $("error").textContent = open ? "" : "Requests are closed right now. You can send one here as soon as they open.";
      if (open) return;
    }
    timer = setTimeout(checkOpen, 120_000);
  }

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) mine ? check() : checkOpen();
  });

  function reset() {
    mine = null;
    store.set(null);
    $("status").hidden = true;
    $("form").hidden = false;
    return checkOpen();
  }
  $("again").onclick = async () => {
    await reset();
    write("");
  };

  $("form").onsubmit = async (submit) => {
    submit.preventDefault();
    $("send").disabled = true;
    $("error").textContent = "";
    try {
      const text = $("text").value;
      const response = await fetch(`${queue}/api/prompts`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const answer = await response.json();
      if (!response.ok) throw new Error(answer.error);
      mine = { id: answer.id, text };
      store.set(mine);
      show(...STAGES.waiting);
      clearTimeout(timer);
      timer = setTimeout(check, 5000);
    } catch (error) {
      $("error").textContent = error instanceof TypeError ? "Couldn't send it. Check your connection and try again." : error.message;
    }
    $("send").disabled = false;
  };

  if (mine) check();
  else checkOpen();
}
