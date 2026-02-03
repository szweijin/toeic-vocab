/**
 * 多益單字記憶 - 主程式
 * 規則：卡牌左滑忘記、右滑記得；忘記的進 second，最多重練 4 輪後 Reset
 */

(function () {
  const VIEW_CATEGORIES = 'view-categories';
  const VIEW_STUDY = 'view-study';
  const VIEW_ROUND_END = 'view-round-end';

  let categories = [];
  let state = {
    categoryId: null,
    categoryName: '',
    round: 1,
    main: [],
    second: [],
    remembered: []
  };

  // ---------- 工具 ----------
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function showView(id) {
    document.querySelectorAll('.view').forEach(el => el.classList.add('hidden'));
    const view = document.getElementById(id);
    if (view) view.classList.remove('hidden');
  }

  // ---------- 載入資料 ----------
  async function loadCategories() {
    try {
      const res = await fetch('data/categories.json');
      const data = await res.json();
      categories = data.categories || [];
    } catch (e) {
      console.error('載入類別失敗', e);
      categories = [];
    }
  }

  async function loadWords(categoryId) {
    try {
      const res = await fetch(`data/words/${categoryId}.json`);
      const data = await res.json();
      return data.words || [];
    } catch (e) {
      console.error('載入單字失敗', e);
      return [];
    }
  }

  // ---------- 類別畫面 ----------
  function renderCategoryList() {
    const list = document.getElementById('category-list');
    list.innerHTML = '';
    categories.forEach(cat => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'category-item';
      btn.textContent = cat.name;
      btn.dataset.categoryId = cat.id;
      btn.dataset.categoryName = cat.name;
      btn.addEventListener('click', () => startSession(cat.id, cat.name));
      list.appendChild(btn);
    });
  }

  // ---------- 開始／重啟 session ----------
  async function startSession(categoryId, categoryName) {
    const words = await loadWords(categoryId);
    if (!words.length) return;

    state.categoryId = categoryId;
    state.categoryName = categoryName;
    state.round = 1;
    state.main = shuffle(words);
    state.second = [];
    state.remembered = [];

    document.getElementById('category-name').textContent = categoryName;
    showView(VIEW_STUDY);
    updateRoundInfo();
    showCurrentCard();
  }

  /** 進入下一輪：main = shuffle(second), second = [], round++ */
  function goNextRound() {
    state.main = shuffle(state.second);
    state.second = [];
    state.remembered = [];
    state.round += 1;
    updateRoundInfo();
    showView(VIEW_STUDY);
    showCurrentCard();
  }

  /** 完全 Reset：同類別重新開始 round 1，main 隨機 */
  function resetSession() {
    const categoryId = state.categoryId;
    const categoryName = state.categoryName;
    startSession(categoryId, categoryName);
  }

  function updateRoundInfo() {
    document.getElementById('round-info').textContent = `第 ${state.round} 輪`;
    const total = state.main.length + state.second.length + state.remembered.length;
    const done = state.remembered.length + (total - state.main.length - state.second.length);
    document.getElementById('progress-text').textContent = `${state.main.length} / ${total}`;
  }

  // ---------- 卡牌 ----------
  const cardEl = document.getElementById('card');
  const cardEn = document.getElementById('card-en');
  const cardZh = document.getElementById('card-zh');
  const cardPos = document.getElementById('card-pos');

  function setCardFlipped(flipped) {
    if (flipped) cardEl.classList.add('flipped');
    else cardEl.classList.remove('flipped');
  }

  function showCurrentCard() {
    if (!state.main.length) {
      showRoundEnd();
      return;
    }
    const word = state.main[0];
    cardEn.textContent = word.en;
    cardZh.textContent = word.zh;
    if (cardPos) {
      cardPos.textContent = word.pos || '';
    }
    setCardFlipped(false);
    cardEl.classList.remove('swiping-left', 'swiping-right');
    updateRoundInfo();
  }

  function markForget() {
    if (!state.main.length) return;
    const word = state.main.shift();
    state.second.push(word);
    if (state.main.length === 0) showRoundEnd();
    else showCurrentCard();
  }

  function markRemember() {
    if (!state.main.length) return;
    const word = state.main.shift();
    state.remembered.push(word);
    if (state.main.length === 0) showRoundEnd();
    else showCurrentCard();
  }

  // ---------- 本輪結束 ----------
  function showRoundEnd() {
    document.getElementById('stat-remembered').textContent = state.remembered.length;
    document.getElementById('stat-second').textContent = state.second.length;
    document.getElementById('round-end-title').textContent = state.main.length === 0 && state.second.length === 0 ? '全部完成！' : '本輪結束';
    const canNextRound = state.second.length > 0 && state.round < 4;
    let msg = `已記得 ${state.remembered.length} 個，待複習 ${state.second.length} 個。`;
    if (canNextRound) msg += `可進行第 ${state.round + 1} 輪複習（最多 4 輪）。`;
    else if (state.second.length > 0 && state.round >= 4) msg += '已重練 4 次，建議重新開始。';
    document.getElementById('round-end-message').textContent = msg;

    const btnNext = document.getElementById('btn-next-round');
    if (canNextRound) {
      btnNext.classList.remove('hidden');
      btnNext.textContent = `第 ${state.round + 1} 輪複習（${state.second.length} 張）`;
    } else {
      btnNext.classList.add('hidden');
    }

    showView(VIEW_ROUND_END);
  }

  // ---------- 事件綁定 ----------
  document.getElementById('btn-back').addEventListener('click', () => {
    showView(VIEW_CATEGORIES);
  });

  document.getElementById('btn-forget').addEventListener('click', markForget);
  document.getElementById('btn-remember').addEventListener('click', markRemember);

  document.getElementById('btn-next-round').addEventListener('click', goNextRound);
  document.getElementById('btn-reset').addEventListener('click', resetSession);
  document.getElementById('btn-back-to-categories').addEventListener('click', () => {
    showView(VIEW_CATEGORIES);
  });

  cardEl.addEventListener('click', (e) => {
    if (e.target.closest('.btn-action')) return;
    cardEl.classList.toggle('flipped');
  });

  // 滑動手勢
  let touchStartX = 0;
  let touchStartY = 0;

  cardEl.addEventListener('touchstart', (e) => {
    touchStartX = e.touches[0].clientX;
    touchStartY = e.touches[0].clientY;
    cardEl.classList.remove('swiping-left', 'swiping-right');
  }, { passive: true });

  cardEl.addEventListener('touchmove', (e) => {
    const x = e.touches[0].clientX;
    const dx = x - touchStartX;
    if (Math.abs(dx) > 30) {
      cardEl.classList.remove('swiping-left', 'swiping-right');
      cardEl.classList.add(dx < 0 ? 'swiping-left' : 'swiping-right');
    }
  }, { passive: true });

  cardEl.addEventListener('touchend', (e) => {
    const x = e.changedTouches[0].clientX;
    const dx = x - touchStartX;
    cardEl.classList.remove('swiping-left', 'swiping-right');
    if (Math.abs(dx) > 80) {
      if (dx < 0) markForget();
      else markRemember();
    }
  });

  let mouseDownX = 0;
  cardEl.addEventListener('mousedown', (e) => {
    mouseDownX = e.clientX;
    cardEl.classList.remove('swiping-left', 'swiping-right');
  });
  cardEl.addEventListener('mousemove', (e) => {
    if (e.buttons !== 1) return;
    const dx = e.clientX - mouseDownX;
    if (Math.abs(dx) > 30) {
      cardEl.classList.remove('swiping-left', 'swiping-right');
      cardEl.classList.add(dx < 0 ? 'swiping-left' : 'swiping-right');
    }
  });
  cardEl.addEventListener('mouseup', (e) => {
    if (e.button !== 0) return;
    const dx = e.clientX - mouseDownX;
    cardEl.classList.remove('swiping-left', 'swiping-right');
    if (Math.abs(dx) > 80) {
      if (dx < 0) markForget();
      else markRemember();
    }
  });
  cardEl.addEventListener('mouseleave', () => {
    cardEl.classList.remove('swiping-left', 'swiping-right');
  });

  // 鍵盤
  document.addEventListener('keydown', (e) => {
    if (document.getElementById(VIEW_STUDY).classList.contains('hidden')) return;
    if (!state.main.length) return;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      markForget();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      markRemember();
    }
  });

  // ---------- 初始化 ----------
  loadCategories().then(() => {
    renderCategoryList();
  });
})();
