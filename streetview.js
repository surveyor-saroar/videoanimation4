(function () {
  const DEFAULT_EMBED_URL =
    'https://www.google.com/maps/embed?pb=!4v1798706649874!6m8!1m7!1s1l82O6Ue1lFirjT21xRq2g!2m2!1d23.42616996621029!2d91.13697137040874!3f78.19913991425013!4f0.300153678715958!5f1.8072947151053902';

  const DEFAULT_SHARE_URL = 'https://maps.app.goo.gl/7mPL6GPCzPyoPRpD8';

  const state = {
    container: null,
    stageEl: null,
    iframeEl: null,
    countdownEl: null,
    labelEl: null,
    active: false,
    embedUrl: DEFAULT_EMBED_URL
  };

  function ensureStyles() {
    if (document.getElementById('shalban-sv-style')) return;
    const style = document.createElement('style');
    style.id = 'shalban-sv-style';
    style.textContent = `
      #streetViewStage {
        position: absolute;
        inset: 0;
        z-index: 68;
        opacity: 0;
        pointer-events: none;
        background: rgba(7, 10, 18, 0.9);
        transition: opacity 0.35s ease-in-out;
        display: flex;
        flex-direction: column;
        padding: 12px;
        gap: 8px;
        perspective: 1100px;
      }
      #streetViewStage.active { opacity: 1; }
      .sv-top-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        padding: 8px 14px;
        border-radius: 10px;
        background: rgba(27, 34, 44, 0.94);
        border: 1px solid rgba(250, 204, 21, 0.55);
        font-size: 13px;
        font-weight: 700;
        color: #fde047;
      }
      .sv-embed-wrap {
        position: relative;
        flex: 1;
        border-radius: 12px;
        overflow: hidden;
        border: 1.5px solid rgba(250, 204, 21, 0.72);
        background: #0f172a;
      }
      #autoStreetViewFrame {
        width: 118%;
        height: 100%;
        margin-left: -9%;
        border: 0;
        display: block;
        transform-origin: center center;
        will-change: transform;
      }
      .sv-bottom-bar {
        padding: 7px 14px;
        border-radius: 10px;
        background: rgba(27, 34, 44, 0.94);
        border: 1px solid rgba(255, 255, 255, 0.16);
        text-align: center;
        font-size: 12px;
        font-weight: 700;
        color: #f8fafc;
      }
    `;
    document.head.appendChild(style);
  }

  function mount(parentEl, options = {}) {
    if (!parentEl) return;
    ensureStyles();
    state.container = parentEl;
    state.embedUrl = options.embedUrl || DEFAULT_EMBED_URL;

    if (!state.stageEl) {
      const stage = document.createElement('div');
      stage.id = 'streetViewStage';
      stage.innerHTML = `
        <div class="sv-top-bar">
          <span>Google Street View • শালবন বিহার</span>
          <span id="svCountdown">20s</span>
        </div>
        <div class="sv-embed-wrap">
          <iframe
            id="autoStreetViewFrame"
            src="about:blank"
            loading="lazy"
            referrerpolicy="strict-origin-when-cross-origin"
            allowfullscreen
          ></iframe>
        </div>
        <div class="sv-bottom-bar" id="svDirectionLabel">ডানে–বামে শালবন বিহার ঘুরে দেখাচ্ছে</div>
      `;
      parentEl.appendChild(stage);
      state.stageEl = stage;
      state.iframeEl = stage.querySelector('#autoStreetViewFrame');
      state.countdownEl = stage.querySelector('#svCountdown');
      state.labelEl = stage.querySelector('#svDirectionLabel');
    }
  }

  function show() {
    if (!state.stageEl) return;
    if (!state.active) {
      state.active = true;
      state.iframeEl.src = state.embedUrl;
    }
    state.stageEl.classList.add('active');
  }

  function hide() {
    if (!state.stageEl) return;
    state.stageEl.classList.remove('active');
    if (state.active) {
      state.active = false;
      state.iframeEl.style.transform = 'translate3d(0, 0, 0) rotateY(0deg)';
      state.iframeEl.src = 'about:blank';
    }
  }

  function update(svElapsedMs, durationMs = 20000) {
    if (!state.active || !state.iframeEl) return;
    const t = Math.min(1, Math.max(0, svElapsedMs / durationMs));
    const remSec = Math.max(0, Math.ceil((durationMs - svElapsedMs) / 1000));
    const sweepLR = Math.sin(t * Math.PI * 4);

    if (state.countdownEl) state.countdownEl.textContent = `${remSec}s`;
    state.iframeEl.style.transform =
      `translate3d(${(sweepLR * 6.5).toFixed(2)}%, 0, 0) rotateY(${(sweepLR * 6).toFixed(2)}deg) scale(1.04)`;

    if (state.labelEl) {
      state.labelEl.textContent =
        sweepLR >= 0
          ? 'ডানে ঘুরছে — শালবন বিহার Street View'
          : 'বামে ঘুরছে — শালবন বিহার Street View';
    }
  }

  window.ShalbanStreetView = {
    shareUrl: DEFAULT_SHARE_URL,
    mount,
    show,
    hide,
    update
  };
})();