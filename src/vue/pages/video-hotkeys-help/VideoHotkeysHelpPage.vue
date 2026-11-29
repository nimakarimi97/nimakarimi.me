<script setup>
import { onMounted, ref } from 'vue'

const copyStatus = ref('')
const snippets = [
  {
    id: 'speed',
    title: 'Set playback speed to 1.5x',
    code: `(() => {
  const videos = [...document.querySelectorAll('video')];
  const video = videos.find(v => !v.paused) || videos[0];
  if (!video) throw new Error('No video found. Select the player frame in Console.');
  video.playbackRate = 1.5;
  console.log('Playback speed:', video.playbackRate);
})();`,
  },
  {
    id: 'seek',
    title: 'Seek forward 10 seconds',
    code: `(() => {
  const videos = [...document.querySelectorAll('video')];
  const video = videos.find(v => !v.paused) || videos[0];
  if (!video) throw new Error('No video found. Select the player frame in Console.');
  if (!video.seekable.length) throw new Error('This video is not seekable yet.');
  const start = video.seekable.start(0);
  const end = video.seekable.end(video.seekable.length - 1);
  video.currentTime = Math.max(start, Math.min(end, video.currentTime + 10));
  console.log('Position in seconds:', video.currentTime);
})();`,
  },
]

async function copySnippet(snippet) {
  try {
    await navigator.clipboard.writeText(snippet.code)
    copyStatus.value = `Copied: ${snippet.title}`
  } catch {
    copyStatus.value = 'Copy failed. Select the code below and copy it manually.'
  }
}

onMounted(() => {
  document.title = 'Course window troubleshooting - Video Hotkeys | Nima Karimi'
})
</script>

<template>
  <main class="hotkeys-help">
    <div class="container py-5">
      <article class="guide mx-auto">
        <header class="mb-4 pb-4 border-bottom">
          <p class="eyebrow">
            VIDEO HOTKEYS / TROUBLESHOOTING
          </p>
          <h1 class="display-6 fw-bold">
            Video controls in course windows
          </h1>
          <p class="lead mb-0">
            A small window without a toolbar does not necessarily mean extensions are disabled.
            Start here when your speed or seek shortcuts do not work.
          </p>
        </header>

        <aside class="notice mb-4" aria-label="Before you start">
          Use these options only where your training policy permits them. Speeding up or seeking may not
          count toward course completion. This guide does not bypass employer policies, protected content,
          or browser security restrictions. Ask your training administrator when controls are intentionally blocked.
        </aside>

        <nav aria-label="Guide sections" class="mb-4">
          <a href="#browser">Browser settings</a> &middot;
          <a href="#normal-tab">Open in a normal tab</a> &middot;
          <a href="#manual">Manual fallback</a> &middot;
          <a href="#limits">Known limits</a>
        </nav>

        <section id="browser">
          <h2 class="h4 fw-bold">
            1. Check the browser and extension settings
          </h2>
          <p>
            In an ordinary Chrome popup using the same profile, installed extensions can still run even
            when their icons are hidden. Click inside the video before trying a shortcut.
          </p>
          <ul>
            <li>
              <strong>Extension disabled or site access restricted:</strong> in the profile hosting the course,
              open <code>chrome://extensions</code>, find Video Hotkeys, enable it, and open Details.
              Allow site access for the course website and, if different, its video-host website.
              Keep the extension's own popup toggle On.
            </li>
            <li>
              <strong>Incognito:</strong> in Details, enable Allow in Incognito if permitted.
              Close and reopen the course afterward.
            </li>
            <li>
              <strong>Different profile or browser:</strong> install Video Hotkeys in the profile actually
              running the course. Installing it in your personal profile does not enable it in your work profile.
            </li>
            <li>
              <strong>After an update:</strong> reload the extension if loaded unpacked, then reload or reopen
              the course. Blank or blob player frames may need the latest extension version.
            </li>
            <li>
              <strong>Local files:</strong> enable Allow access to file URLs only for a build that also
              declares file URL support. The current extension matches HTTP and HTTPS, not local files.
            </li>
          </ul>
          <p>
            In Firefox, use <code>about:addons</code> to check the extension and its private-window permission.
            If a setting says it is managed by your organization, contact IT rather than attempting to override it.
          </p>
        </section>

        <section id="normal-tab">
          <h2 class="h4 fw-bold">
            2. Try the same course in a normal browser tab
          </h2>
          <p>
            If available, use the course's Open in browser or Open in new tab action. Otherwise copy the
            course page URL from its address bar into a tab in the profile where Video Hotkeys is installed.
            Keep the original window open until you confirm the course works.
          </p>
          <p>
            Use the course page URL, not a temporary video, blob, or download URL. Login, launch tokens,
            popup-only navigation, or progress tracking can make this option unsuitable. Return to the
            original window if authentication or completion tracking stops working.
          </p>
          <p>
            A desktop application's embedded webview is not necessarily Chrome and cannot generally load
            Chrome extensions. An approved Open in browser action is the preferred alternative.
          </p>
        </section>

        <section id="manual">
          <h2 class="h4 fw-bold">
            3. Optional manual fallback, without the extension
          </h2>
          <p>
            First check the player's own settings for playback speed. If unavailable and your organization
            allows Developer Tools, open them in the <strong>course window</strong> with
            <kbd>Ctrl + Shift + J</kbd> (Windows/Linux) or <kbd>Cmd + Option + J</kbd> (macOS),
            then select Console.
          </p>
          <p>
            Review the code before running it: these snippets only change an HTML5 video's speed or position
            and log the result locally. They do not install the extension, send data, or update your saved
            hotkey preferences. Never paste unknown code or disable browser paste protections.
            If pasting is blocked, use the player's controls or type the reviewed code manually.
          </p>
          <p>
            For an embedded player, choose its frame from the Console's JavaScript context selector
            (often labeled <strong>top</strong>). These snippets search only that document, not other
            frames or shadow roots. Start the video first; if there are several, they select the first
            playing video, otherwise the first video.
          </p>
          <div v-for="snippet in snippets" :key="snippet.id" class="snippet mb-4">
            <div class="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
              <h3 class="h6 fw-bold mb-0">
                {{ snippet.title }}
              </h3>
              <button class="btn btn-outline-dark btn-sm" type="button" :aria-label="`Copy code: ${snippet.title}`" @click="copySnippet(snippet)">
                Copy code
              </button>
            </div>
            <pre tabindex="0" :aria-label="snippet.title"><code>{{ snippet.code }}</code></pre>
          </div>
          <p role="status" aria-live="polite">
            {{ copyStatus }}
          </p>
          <p>
            Replace <code>1.5</code> with <code>1</code> to reset speed.
            Replace <code>+ 10</code> with <code>- 5</code> to go back five seconds.
            Seeking is clamped to the available range; a player can still reject it or reset speed.
            These are one-time commands: rerun them after a new video loads if needed.
          </p>
        </section>

        <section id="limits">
          <h2 class="h4 fw-bold">
            4. When these options cannot work
          </h2>
          <p>
            Managed extension restrictions, disabled Developer Tools, inaccessible frames, closed shadow
            roots, non-HTML5 players, and player-enforced playback rules may prevent controls.
            Bookmarklets also depend on page policy and the selected document, so they are not a guaranteed
            fallback. There is no universal extension-side fix for a separate embedded browser.
          </p>
          <p>
            Ask your training team for an approved browser launch option, accessible playback controls,
            or an extension allowlist. Do not disable security settings or alter course completion records.
          </p>
        </section>

        <footer class="pt-4 mt-4 border-top">
          <router-link to="/video-hotkeys-privacy">
            Extension privacy policy
          </router-link>
          &middot;
          <a href="https://github.com/nimakarimi97/video-hotkeys" target="_blank" rel="noopener noreferrer">Source code</a>
          <p class="small text-muted mt-2 mb-0">
            Opening this guide visits nimakarimi.me. The extension does not fetch or execute code from this website.
          </p>
        </footer>
      </article>
    </div>
  </main>
</template>

<style scoped>
.hotkeys-help {
  min-height: 100vh;
  background: #f4f1e8;
  color: #17211b;
  font-family: 'Avenir Next', Avenir, sans-serif;
  line-height: 1.7;
}

.guide {
  max-width: 800px;
}

.eyebrow {
  color: #8f3f28;
  font-size: 0.8rem;
  font-weight: 700;
  letter-spacing: 1px;
}

.notice {
  padding: 1rem;
  border-left: 3px solid #d96543;
  background: #e6e1d5;
}

section {
  margin-top: 2rem;
  scroll-margin-top: 2rem;
}

li {
  margin-bottom: 0.75rem;
}

a {
  color: #8f3f28;
  text-underline-offset: 3px;
}

pre {
  padding: 1rem;
  overflow-x: auto;
  border: 1px solid #d2cec2;
  border-radius: 6px;
  background: #fffdf7;
  font-size: 0.8rem;
}

code {
  color: #733421;
}

a:focus-visible,
pre:focus-visible {
  outline: 2px solid #b34e31;
  outline-offset: 3px;
}
</style>
