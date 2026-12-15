document.addEventListener('DOMContentLoaded', () => {
  const STORAGE_KEY = 'gemini_workbook_steps_v1';

  /* 1. Source Category Filter */
  const filterBtns = document.querySelectorAll('[data-source-filter]');
  const sourceCards = document.querySelectorAll('#sourcesGrid .note-card');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.sourceFilter;
      sourceCards.forEach((card) => {
        const match = filter === 'all' || card.dataset.category === filter;
        card.classList.toggle('hidden', !match);
      });
    });
  });

  /* 2. Studio Tool Tile Switcher */
  const studioTiles = document.querySelectorAll('#studioTiles .app-tile');
  const studioPanels = document.querySelectorAll('[data-tool-panel]');
  let activeTool = 'audio';

  function showTool(toolName) {
    activeTool = toolName;
    studioTiles.forEach((tile) => {
      tile.classList.toggle('active', tile.dataset.tool === toolName);
    });
    studioPanels.forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.toolPanel !== toolName);
    });
  }

  studioTiles.forEach((tile) => {
    tile.addEventListener('click', () => {
      showTool(tile.dataset.tool);
    });
  });

  /* 3. Live Search Across All Notes */
  const searchInput = document.getElementById('searchInput');
  const searchableItems = document.querySelectorAll('.searchable');
  const searchEmpty = document.getElementById('searchEmpty');

  searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();

    if (!query) {
      // Restore normal view
      searchableItems.forEach((el) => el.classList.remove('hidden'));
      const activeFilter = document.querySelector('[data-source-filter].active')?.dataset.sourceFilter || 'all';
      sourceCards.forEach((card) => {
        card.classList.toggle('hidden', activeFilter !== 'all' && card.dataset.category !== activeFilter);
      });
      showTool(activeTool);
      searchEmpty.classList.add('hidden');
      return;
    }

    let visibleCount = 0;
    searchableItems.forEach((el) => {
      const text = el.textContent.toLowerCase();
      const match = text.includes(query);
      el.classList.toggle('hidden', !match);
      if (match) visibleCount++;
    });

    searchEmpty.classList.toggle('hidden', visibleCount > 0);
  });

  /* 4. Step-by-Step Progress Checkboxes (localStorage) */
  const checkboxes = document.querySelectorAll('.step-check');
  const progressText = document.getElementById('progressText');
  const progressFill = document.getElementById('progressFill');

  function loadProgress() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
    } catch {
      return {};
    }
  }

  function saveProgress(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage errors
    }
  }

  function updateProgressUI() {
    const total = checkboxes.length;
    const checked = Array.from(checkboxes).filter((cb) => cb.checked).length;
    const pct = total ? Math.round((checked / total) * 100) : 0;
    progressText.textContent = `${pct}%`;
    progressFill.style.width = `${pct}%`;
  }

  const savedState = loadProgress();
  checkboxes.forEach((cb) => {
    const id = cb.dataset.stepId;
    if (savedState[id]) {
      cb.checked = true;
      cb.closest('.detailed-step')?.classList.add('completed');
    }

    cb.addEventListener('change', () => {
      const state = loadProgress();
      state[id] = cb.checked;
      saveProgress(state);
      cb.closest('.detailed-step')?.classList.toggle('completed', cb.checked);
      updateProgressUI();
    });
  });

  updateProgressUI();

  /* 5. Copy Prompt Buttons */
  document.querySelectorAll('.copy-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.dataset.copy || '';
      try {
        await navigator.clipboard.writeText(text);
        const orig = btn.textContent;
        btn.textContent = 'Disalin!';
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      } catch {
        btn.textContent = 'Gagal salin';
      }
    });
  });

  /* 6. Scroll Spy for Topbar Links */
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = Array.from(navLinks)
    .map((link) => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  window.addEventListener('scroll', () => {
    const scrollPos = window.scrollY + 120;
    let currentId = '';
    sections.forEach((sec) => {
      if (sec.offsetTop <= scrollPos) {
        currentId = `#${sec.id}`;
      }
    });
    navLinks.forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === currentId);
    });
  }, { passive: true });
});
