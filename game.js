const levels = ["Malay", "Basic Malay", "Malay PSLE", "O-Level Malay", "Higher Malay"];
const placementLevels = ["Malay PSLE", "O-Level Malay", "Higher Malay"];
const PLAYER_STORAGE_KEY = "kembara-bahasa-player-v1";
const PROGRESS_STORAGE_KEY = "kembara-bahasa-progress-v1";
const DAILY_CHECKIN_KUIH = 20;
const LESSON_ANSWER_KUIH = 5;
const SEVEN_DAY_STREAK_BONUS = 50;

const chapters = [
  {
    location: "Kampong Glam",
    title: "A clue in Kampong Glam",
    icon: "🏘️",
    x: "68%",
    y: "32%",
    fact: {
      icon: "🏘️",
      title: "A neighbourhood with many stories",
      text: "Kampong Glam is a historic Singapore neighbourhood with Malay, Arab and Bugis heritage. The name is often linked to the gelam tree, which once grew in the area. Look out for the shophouses and different architectural details as you explore."
    }
  },
  {
    location: "Merlion Park",
    title: "A mystery by the Merlion",
    icon: "🦁",
    x: "47%",
    y: "49%",
    fact: {
      icon: "🦁",
      title: "Singapore’s half-fish, half-lion symbol",
      text: "The Merlion combines a fish tail, recalling Singapore’s beginnings as a fishing village, with a lion head linked to the name Singapura, or “lion city”."
    }
  },
  {
    location: "Gardens by the Bay",
    title: "Secrets in the Supertree Grove",
    icon: "🌳",
    x: "67%",
    y: "60%",
    fact: {
      icon: "🌳",
      title: "A garden in the city",
      text: "Gardens by the Bay brings together horticulture, design and sustainability. Its Supertrees collect solar energy and help support the gardens."
    }
  },
  {
    location: "Chinatown",
    title: "A story along the shophouses",
    icon: "🏮",
    x: "29%",
    y: "48%",
    fact: {
      icon: "🏮",
      title: "Many communities, one neighbourhood",
      text: "Singapore’s Chinatown is known for its heritage shophouses and places of worship. The area reflects the many communities that have shaped the city."
    }
  },
  {
    location: "Sentosa",
    title: "The final island trail",
    icon: "🏝️",
    x: "39%",
    y: "78%",
    fact: {
      icon: "🏝️",
      title: "An island escape",
      text: "Sentosa is a resort island just off Singapore’s southern coast. Its name comes from the Malay word sentosa, meaning peace and tranquillity."
    }
  }
];

function isGameProgress(value) {
  return value !== null
    && typeof value === "object"
    && (value.level === null || levels.includes(value.level))
    && Number.isSafeInteger(value.unlockedChapter)
    && value.unlockedChapter >= 1
    && value.unlockedChapter <= chapters.length
    && Array.isArray(value.completedChapters)
    && value.completedChapters.every((chapter) =>
      Number.isSafeInteger(chapter)
      && chapter >= 1
      && chapter <= value.unlockedChapter
      && (chapter < value.unlockedChapter || chapter === chapters.length)
    );
}

function loadGameProgress() {
  try {
    const stored = localStorage.getItem(PROGRESS_STORAGE_KEY);
    if (!stored) return { level: null, unlockedChapter: 1, completedChapters: [] };
    const savedProgress = JSON.parse(stored);
    if (!isGameProgress(savedProgress)) throw new Error("Stored game progress is invalid.");
    return {
      level: savedProgress.level,
      unlockedChapter: savedProgress.unlockedChapter,
      completedChapters: [...new Set(savedProgress.completedChapters)]
    };
  } catch (error) {
    console.error("Could not load saved game progress.", error);
    return { level: null, unlockedChapter: 1, completedChapters: [] };
  }
}

function saveGameProgress() {
  try {
    localStorage.setItem(PROGRESS_STORAGE_KEY, JSON.stringify(gameProgress));
  } catch (error) {
    console.error("Could not save game progress in this browser.", error);
  }
}

function isPlayerData(value) {
  if (value === null || typeof value !== "object") return false;
  const balance = Number.isSafeInteger(value.kuih) ? value.kuih : value.coins;
  return Number.isSafeInteger(balance)
    && balance >= 0
    && Number.isSafeInteger(value.streak)
    && value.streak >= 0
    && (value.lastCheckIn === null || /^\d{4}-\d{2}-\d{2}$/.test(value.lastCheckIn));
}

function loadPlayerData() {
  try {
    const stored = localStorage.getItem(PLAYER_STORAGE_KEY);
    if (!stored) return { kuih: 0, streak: 0, lastCheckIn: null };
    const savedData = JSON.parse(stored);
    if (!isPlayerData(savedData)) throw new Error("Stored player rewards are invalid.");
    const playerData = {
      kuih: Number.isSafeInteger(savedData.kuih) ? savedData.kuih : savedData.coins,
      streak: savedData.streak,
      lastCheckIn: savedData.lastCheckIn
    };
    if (!Number.isSafeInteger(savedData.kuih)) {
      localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(playerData));
    }
    return playerData;
  } catch (error) {
    console.error("Could not load saved player rewards.", error);
    return { kuih: 0, streak: 0, lastCheckIn: null };
  }
}

function savePlayerData() {
  try {
    localStorage.setItem(PLAYER_STORAGE_KEY, JSON.stringify(player));
  } catch (error) {
    console.error("Could not save player rewards in this browser.", error);
  }
}

function localDateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isYesterday(dateKey) {
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return dateKey === localDateKey(yesterday);
}

function activeStreak() {
  if (!player.lastCheckIn) return 0;
  if (player.lastCheckIn === localDateKey() || isYesterday(player.lastCheckIn)) return player.streak;
  return 0;
}

function updatePlayerHud() {
  document.querySelector("#kuih-balance").textContent = player.kuih.toLocaleString();
  document.querySelector("#streak-count").textContent = activeStreak();

  const checkInButton = document.querySelector("#daily-checkin");
  const claimedToday = player.lastCheckIn === localDateKey();
  checkInButton.disabled = claimedToday;
  checkInButton.setAttribute("aria-label", claimedToday
    ? "Daily check-in collected today"
    : `Collect ${DAILY_CHECKIN_KUIH} kuih lapis for today's check-in`);
  checkInButton.querySelector(".checkin-label").textContent = claimedToday ? "Collected" : "Daily check-in";
  checkInButton.querySelector("strong").textContent = claimedToday ? "✓" : `+${DAILY_CHECKIN_KUIH}`;
}

function showRewardToast(message) {
  const toast = document.querySelector("#reward-toast");
  toast.textContent = message;
  toast.classList.add("is-visible");
  window.clearTimeout(showRewardToast.timeout);
  showRewardToast.timeout = window.setTimeout(() => toast.classList.remove("is-visible"), 3200);
}

function claimDailyCheckIn() {
  const today = localDateKey();
  if (player.lastCheckIn === today) return;

  player.streak = isYesterday(player.lastCheckIn) ? player.streak + 1 : 1;
  player.lastCheckIn = today;
  const streakBonus = player.streak % 7 === 0 ? SEVEN_DAY_STREAK_BONUS : 0;
  const reward = DAILY_CHECKIN_KUIH + streakBonus;
  player.kuih += reward;
  savePlayerData();
  updatePlayerHud();

  const bonusMessage = streakBonus ? ` Includes ${SEVEN_DAY_STREAK_BONUS} bonus kuih lapis!` : "";
  showRewardToast(`Daily check-in complete: +${DAILY_CHECKIN_KUIH} kuih lapis.${bonusMessage}`);
}

const placementQuestions = [
  {
    prompt: "Pilih maksud perkataan “menjelajah”.",
    answers: ["To explore", "To borrow", "To repair"],
    correct: 0,
    explanation: "“Menjelajah” bermaksud pergi ke tempat-tempat untuk melihat dan mengenali kawasan itu."
  },
  {
    prompt: "Pilih ayat yang menggunakan imbuhan dengan betul.",
    answers: [
      "Aaliyah dan Ahmad mengunjungi muzium itu.",
      "Aaliyah dan Ahmad berkunjungan muzium itu.",
      "Aaliyah dan Ahmad terkunjung muzium itu."
    ],
    correct: 0,
    explanation: "Kata kerja “mengunjungi” sesuai digunakan sebelum objek, iaitu “muzium itu”."
  },
  {
    prompt: "“Walaupun hujan renyai-renyai, mereka meneruskan perjalanan.” Apakah maksud “walaupun” dalam ayat ini?",
    answers: ["A reason", "A contrast", "A sequence"],
    correct: 1,
    explanation: "“Walaupun” menunjukkan pertentangan: hujan turun, tetapi mereka tetap meneruskan perjalanan."
  }
];

const lessons = [
  {
    title: "A clue in Kampong Glam",
    scene: "Kampong Glam",
    dialogue: {
      "Malay PSLE": "<strong>Aaliyah:</strong> “Jom kita ___ kawasan ini dan cari kedai buku lama!”",
      "O-Level Malay": "<strong>Ahmad:</strong> “Untuk memahami kawasan ini, kita perlu ___ lorong-lorongnya dengan teliti.”",
      "Higher Malay": "<strong>Aaliyah:</strong> “Cara terbaik mengenali warisan setempat ialah dengan ___ kawasan ini sambil memerhatikan seni binanya.”"
    },
    prompts: {
      "Malay PSLE": "Pilih perkataan yang paling sesuai untuk melengkapkan ayat.",
      "O-Level Malay": "Pilih kata kerja yang paling tepat mengikut konteks ayat.",
      "Higher Malay": "Pilih kata kerja yang paling tepat dan bernuansa sesuai dengan konteks."
    },
    options: {
      "Malay PSLE": ["menjelajah", "meminjam", "membaiki"],
      "O-Level Malay": ["menelusuri", "menyimpan", "menghentikan"],
      "Higher Malay": ["menelusuri", "mengabaikan", "menangguhkan"]
    },
    correct: 0,
    explanations: {
      "Malay PSLE": "Tepat! “Menjelajah” bermaksud meneroka atau pergi melihat-lihat sesuatu kawasan.",
      "O-Level Malay": "Tepat! “Menelusuri” bermaksud mengikuti atau menjelajahi sesuatu laluan dengan teliti.",
      "Higher Malay": "Tepat! “Menelusuri” sesuai kerana mereka meneroka lorong sambil memerhatikan persekitaran."
    },
    fact: {
      icon: "🏘️",
      title: "A neighbourhood with many stories",
      caption: "Fakta budaya · Kampong Glam",
      text: "Kampong Glam is a historic Singapore neighbourhood with Malay, Arab and Bugis heritage. The name is often linked to the gelam tree, which once grew in the area. Look out for the shophouses and different architectural details as you explore."
    }
  },
  {
    title: "A sentence with a twist",
    scene: "A shaded lane",
    dialogue: {
      "Malay PSLE": "<strong>Ahmad:</strong> “Cuaca panas, ___ kami tetap berjalan kaki.”",
      "O-Level Malay": "<strong>Aaliyah:</strong> “___ cuaca agak panas, mereka tetap meneruskan pencarian.”",
      "Higher Malay": "<strong>Ahmad:</strong> “___ cuaca terik, semangat mereka untuk mengenali warisan setempat tidak luntur.”"
    },
    prompts: {
      "Malay PSLE": "Pilih kata hubung yang menunjukkan keadaan yang berbeza daripada jangkaan.",
      "O-Level Malay": "Pilih kata hubung yang paling sesuai untuk menunjukkan pertentangan.",
      "Higher Malay": "Pilih kata hubung yang paling gramatis untuk menghubungkan dua idea yang bertentangan."
    },
    options: {
      "Malay PSLE": ["tetapi", "kerana", "supaya"],
      "O-Level Malay": ["Walaupun", "Oleh sebab", "Sementara"],
      "Higher Malay": ["Meskipun", "Lantaran", "Semenjak"]
    },
    correct: 0,
    explanations: {
      "Malay PSLE": "Betul! “Tetapi” menghubungkan dua idea yang berbeza: cuaca panas, namun mereka terus berjalan.",
      "O-Level Malay": "Betul! “Walaupun” memperkenalkan keadaan yang tidak menghalang mereka daripada meneruskan pencarian.",
      "Higher Malay": "Betul! “Meskipun” bermaksud walaupun dan sesuai dalam ayat yang lebih formal."
    },
    fact: {
      icon: "🌙",
      title: "A festive greeting to know",
      caption: "Fakta budaya · Hari Raya Aidilfitri",
      text: "“Selamat Hari Raya” is a greeting shared during Hari Raya Aidilfitri. Families and friends may visit one another, share food and spend time together. Ketupat—rice cooked in a woven palm-leaf casing—is one familiar festive dish."
    }
  },
  {
    title: "Write it in your travel journal",
    scene: "A view across the city",
    dialogue: {
      "Malay PSLE": "<strong>Aaliyah:</strong> “Tulis satu ayat tentang tempat yang kamu suka di Kampong Glam.”",
      "O-Level Malay": "<strong>Ahmad:</strong> “Bina satu ayat yang menerangkan sebab kamu ingin kembali ke sini.”",
      "Higher Malay": "<strong>Aaliyah:</strong> “Rumuskan pengalaman kamu dengan satu ayat yang menunjukkan penghargaan terhadap warisan setempat.”"
    },
    prompts: {
      "Malay PSLE": "Apakah ayat yang paling sesuai untuk jurnal pengembara?",
      "O-Level Malay": "Pilih ayat yang jelas serta menggunakan kata hubung sebab dan akibat dengan betul.",
      "Higher Malay": "Pilih ayat yang paling berkesan, gramatis dan sesuai untuk rumusan reflektif."
    },
    options: {
      "Malay PSLE": [
        "Saya suka melihat bangunan lama di Kampong Glam.",
        "Kampong Glam saya suka bangunan melihat.",
        "Saya melihat kerana bangunan lama suka."
      ],
      "O-Level Malay": [
        "Saya ingin kembali kerana seni bina di sini sungguh menarik.",
        "Saya ingin kembali tetapi seni bina di sini sungguh menarik.",
        "Saya ingin kembali supaya seni bina di sini sungguh menarik."
      ],
      "Higher Malay": [
        "Pengalaman menelusuri Kampong Glam menyedarkan saya bahawa warisan sejarah wajar dihargai dan dipelihara.",
        "Saya pergi Kampong Glam dan tempat itu ada sejarah serta saya suka.",
        "Warisan sejarah dipelihara kerana saya sudah pulang ke rumah."
      ]
    },
    correct: 0,
    explanations: {
      "Malay PSLE": "Bagus! Ayat ini mempunyai susunan yang jelas dan menerangkan perkara yang disukai.",
      "O-Level Malay": "Bagus! “Kerana” menghubungkan sebab—seni bina yang menarik—dengan akibat, iaitu keinginan untuk kembali.",
      "Higher Malay": "Bagus! Ayat ini menggunakan kosa kata yang tepat dan menyampaikan refleksi tentang kepentingan warisan."
    }
  }
];

const game = document.querySelector("#game");
let player = loadPlayerData();
let gameProgress = loadGameProgress();
let screen = "intro";
let placementIndex = 0;
let placementScore = 0;
let currentChapterIndex = Math.max(0, gameProgress.unlockedChapter - 1);
let lessonIndex = 0;
let lessonScore = 0;
let activeLessons = lessons;
let selectedLevel = gameProgress.level || levels[0];
let answerState = null;

function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function renderIntro() {
  screen = "intro";
  const hasPlacement = gameProgress.level !== null;
  const chapter = chapters[gameProgress.unlockedChapter - 1];
  const allChaptersComplete = gameProgress.completedChapters.length === chapters.length;
  game.innerHTML = `
    <div class="screen hero">
      <div class="hero-copy">
        <span class="eyebrow">World 01 · Singapore</span>
        <h1>Explore. Learn. Level up.</h1>
        <p>Join Aaliyah and Ahmad on a story-driven quest through Singapore. Solve Malay challenges, collect kuih lapis treats and uncover the culture behind every stop.</p>
        <button class="quest-card" data-action="${hasPlacement ? "open-map" : "start-placement"}">
          <span class="quest-icon" aria-hidden="true">✦</span>
          <span class="quest-copy"><span>${hasPlacement ? allChaptersComplete ? "QUEST COMPLETE" : `MAIN QUEST · CHAPTER ${gameProgress.unlockedChapter}` : "MAIN QUEST · PLACEMENT TEST"}</span><strong>${hasPlacement ? allChaptersComplete ? "All checkpoints explored!" : chapter.title : "Check your current level"}</strong></span>
          <span class="quest-arrow" aria-hidden="true">→</span>
        </button>
        <div class="feature-row">
          <span class="feature-pill">${hasPlacement ? `Your level · ${selectedLevel}` : "Malay PSLE to Higher Malay"}</span>
          <span class="feature-pill">Culture quests</span>
        </div>
        <div class="daily-mission">
          <span class="daily-mission-icon" aria-hidden="true">☀</span>
          <span><strong>Daily check-in reward</strong><small>+${DAILY_CHECKIN_KUIH} kuih lapis · +${SEVEN_DAY_STREAK_BONUS} bonus every 7 days</small></span>
        </div>
        ${hasPlacement ? `<button class="button play-button" data-action="open-map"><span class="play-icon" aria-hidden="true">▶</span> Play Chapter ${gameProgress.unlockedChapter}</button>` : ""}
      </div>
      <div class="hero-visual" role="img" aria-label="Animated Singapore skyline with Aaliyah and Ahmad exploring">
        <div class="world-stage">
          <div class="sky"></div>
          <img class="singapore-world" src="assets/singapore-skyline.png" alt="">
          <div class="water-shimmer" aria-hidden="true"></div>
          <div class="character-pair">
            <div class="student student-aaliyah">
              <img class="student-art" src="assets/aaliyah.png" alt="">
              <span class="student-name">Aaliyah</span>
            </div>
            <div class="student student-ahmad">
              <img class="student-art" src="assets/ahmad.png" alt="">
              <span class="student-name">Ahmad</span>
            </div>
          </div>
          <div class="floating-kuih" aria-hidden="true">
            <span class="lapis-treat lapis-floating"><span class="lapis-face"><i></i><i></i><b></b></span></span>
            <span class="kuih-sparkle">✦</span>
          </div>
        </div>
        <span class="hero-sticker">WORLD 01 <i>•</i> Singapore</span>
        <span class="quest-marker"><span>✦</span> QUEST AVAILABLE</span>
      </div>
    </div>`;
  updatePlayerHud();
}

function renderPlacement() {
  screen = "placement";
  const question = placementQuestions[placementIndex];
  const progress = (placementIndex / placementQuestions.length) * 100;
  game.innerHTML = `
    <section class="screen panel narrow">
      <span class="eyebrow">Quick check · Starting point</span>
      <h2>Let’s find your starting level.</h2>
      <p class="panel-intro">Try these three short questions. We’ll suggest a level, and you can change it anytime during the adventure.</p>
      <div class="progress-track" aria-label="Placement progress"><div class="progress-fill" style="width:${progress}%"></div></div>
      <div class="question-count">QUESTION ${placementIndex + 1} OF ${placementQuestions.length}</div>
      <p class="question">${escapeHtml(question.prompt)}</p>
      <div class="answers">${question.answers.map((answer, index) => answerButton(answer, index)).join("")}</div>
      ${answerState ? feedbackMarkup(answerState) : ""}
      ${answerState ? `<div class="action-row"><button class="button" data-action="next-placement">${placementIndex === placementQuestions.length - 1 ? "See my level" : "Next question"} <span class="arrow" aria-hidden="true">→</span></button></div>` : ""}
    </section>`;
}

function getLessonLevel(level) {
  return ["Malay", "Basic Malay"].includes(level) ? "Malay PSLE" : level;
}

function replacePlaceName(value, location) {
  if (typeof value === "string") return value.replaceAll("Kampong Glam", location);
  if (Array.isArray(value)) return value.map((item) => replacePlaceName(item, location));
  if (value !== null && typeof value === "object") {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, replacePlaceName(item, location)]));
  }
  return value;
}

function buildChapterLessons(chapterIndex) {
  const chapter = chapters[chapterIndex];
  return lessons.map((lesson, index) => {
    const activity = replacePlaceName(lesson, chapter.location);
    if (index === 0) {
      activity.scene = chapter.location;
      activity.title = chapter.title;
    }
    if (chapterIndex > 0) {
      activity.fact = index === 0
        ? { ...chapter.fact, caption: `Fakta budaya · ${chapter.location}` }
        : null;
    }
    return activity;
  });
}

function renderMap() {
  screen = "map";
  const completedCount = gameProgress.completedChapters.length;
  const allComplete = completedCount === chapters.length;
  game.innerHTML = `
    <section class="screen map-screen">
      <div class="map-heading">
        <div>
          <span class="eyebrow">Singapore · ${completedCount} / ${chapters.length} checkpoints</span>
          <h2>Singapore Explorer Map</h2>
          <p>Visit each place, finish its chapter, and unlock your next stop.</p>
        </div>
        <span class="level-badge">${selectedLevel}</span>
      </div>
      <div class="map-stage" role="group" aria-label="Singapore map with five attraction checkpoints">
        <div class="map-board">
          <img class="map-art" src="assets/singapore-map.svg" alt="">
          <svg class="map-route" viewBox="0 0 1000 560" aria-hidden="true">
            <path d="M680 180 C590 205 530 240 470 275 S550 325 670 336 S425 285 290 269 S345 390 390 437" />
          </svg>
          ${chapters.map((chapter, index) => {
            const chapterNumber = index + 1;
            const isCompleted = gameProgress.completedChapters.includes(chapterNumber);
            const isLocked = chapterNumber > gameProgress.unlockedChapter;
            const status = isCompleted ? "completed" : isLocked ? "locked" : "unlocked";
            return `<button class="map-checkpoint is-${status}" data-action="start-chapter" data-chapter="${chapterNumber}" aria-label="Chapter ${chapterNumber}: ${chapter.location}, ${status}" ${isLocked ? "disabled" : ""}>
              <span class="checkpoint-icon" aria-hidden="true">${chapter.icon}</span>
              <span class="checkpoint-copy"><strong>Chapter ${chapterNumber}</strong><small>${chapter.location}</small></span>
              <span class="checkpoint-state" aria-hidden="true">${isCompleted ? "✓" : isLocked ? "🔒" : "→"}</span>
            </button>`;
          }).join("")}
        </div>
      </div>
      <div class="map-legend"><span><i class="legend-dot is-ready"></i>Ready</span><span><i class="legend-dot is-done"></i>Completed</span><span><i class="legend-dot is-locked"></i>Locked</span></div>
      <div class="map-actions">
        <p>${allComplete ? "Amazing! You have explored every checkpoint." : `Next up: ${chapters[gameProgress.unlockedChapter - 1].location}`}</p>
        <button class="button button-secondary" data-action="home">Back to home</button>
      </div>
    </section>`;
}

function answerButton(answer, index) {
  let stateClass = "";
  if (answerState && index === answerState.correct) stateClass = "correct";
  else if (answerState && index === answerState.selected && !answerState.isCorrect) stateClass = "incorrect";
  return `<button class="answer ${stateClass}" data-action="answer" data-index="${index}" ${answerState ? "disabled" : ""}><span class="answer-letter">${String.fromCharCode(65 + index)}</span><span>${escapeHtml(answer)}</span></button>`;
}

function feedbackMarkup(state) {
  const title = state.isCorrect ? "Bagus! That's right." : "Good try—here's why.";
  const reward = state.rewardKuih ? `<span class="answer-reward">+${state.rewardKuih} kuih</span>` : "";
  return `<div class="feedback ${state.isCorrect ? "" : "is-wrong"}" role="status"><strong>${title}${reward}</strong>${escapeHtml(state.explanation)}</div>`;
}

function finishPlacement() {
  selectedLevel = placementLevels[Math.min(placementScore, placementLevels.length - 1)];
  gameProgress = { level: selectedLevel, unlockedChapter: 1, completedChapters: [] };
  saveGameProgress();
  lessonIndex = 0;
  lessonScore = 0;
  answerState = null;
  renderIntro();
  showRewardToast(`Your ${selectedLevel} level is saved. Chapter 1 is ready!`);
}

function startChapter(chapterNumber) {
  if (!gameProgress.level || chapterNumber < 1 || chapterNumber > gameProgress.unlockedChapter) return;
  currentChapterIndex = chapterNumber - 1;
  activeLessons = buildChapterLessons(currentChapterIndex);
  lessonIndex = 0;
  lessonScore = 0;
  answerState = null;
  renderLesson();
}

function finishChapter() {
  const chapterNumber = currentChapterIndex + 1;
  if (!gameProgress.completedChapters.includes(chapterNumber)) {
    gameProgress.completedChapters.push(chapterNumber);
    gameProgress.unlockedChapter = Math.min(chapterNumber + 1, chapters.length);
    saveGameProgress();
  }
  renderCompletion();
}

function continueChapter() {
  if (lessonIndex < activeLessons.length - 1) {
    lessonIndex += 1;
    answerState = null;
    renderLesson();
  } else {
    finishChapter();
  }
}

function renderLesson() {
  screen = "lesson";
  const lesson = activeLessons[lessonIndex];
  const lessonLevel = getLessonLevel(selectedLevel);
  const progress = ((lessonIndex + 1) / activeLessons.length) * 100;
  game.innerHTML = `
    <section class="screen">
      <div class="story-head">
        <span class="level-badge">${selectedLevel}</span>
        <div class="story-controls">
          <label for="level-select">Challenge level</label>
          <select id="level-select" aria-label="Challenge level">${levels.map((level) => `<option ${level === selectedLevel ? "selected" : ""}>${level}</option>`).join("")}</select>
        </div>
      </div>
      <div class="progress-track" aria-label="Chapter progress"><div class="progress-fill" style="width:${progress}%"></div></div>
      <article class="story-card">
        <div class="story-scene">
          <span class="scene-label">Chapter ${currentChapterIndex + 1} · ${lesson.scene}</span>
          <h2>${lesson.title}</h2><div class="scene-landmark" aria-hidden="true"></div>
        </div>
        <div class="story-content">
          <div class="dialogue">${lesson.dialogue[lessonLevel]}</div>
          <div class="story-meta"><span>LANGUAGE CHALLENGE</span><span>✦ ${lessonIndex + 1} / ${activeLessons.length}</span></div>
          <p class="question">${lesson.prompts[lessonLevel]}</p>
          <div class="answers">${lesson.options[lessonLevel].map((answer, index) => answerButton(answer, index)).join("")}</div>
          ${answerState ? feedbackMarkup(answerState) : ""}
          ${answerState ? `<div class="action-row"><button class="button" data-action="continue-lesson">${lesson.fact ? "Discover a culture fact" : lessonIndex === activeLessons.length - 1 ? "Finish chapter" : "Continue"} <span class="arrow" aria-hidden="true">→</span></button></div>` : ""}
        </div>
      </article>
    </section>`;
}

function renderFact() {
  screen = "fact";
  const fact = activeLessons[lessonIndex].fact;
  game.innerHTML = `
    <section class="screen panel narrow">
      <div class="fact-panel">
        <div class="fact-icon" aria-hidden="true">${fact.icon}</div>
        <p class="fact-caption">${fact.caption}</p>
        <h2>${fact.title}</h2>
        <p>${fact.text}</p>
        <button class="button" data-action="continue-fact">${lessonIndex === activeLessons.length - 1 ? "Back to the story" : "Continue exploring"} <span class="arrow" aria-hidden="true">→</span></button>
      </div>
    </section>`;
}

function renderCompletion() {
  screen = "completion";
  const chapter = chapters[currentChapterIndex];
  const nextChapter = chapters[gameProgress.unlockedChapter - 1];
  const allComplete = gameProgress.completedChapters.length === chapters.length;
  const message = allComplete
    ? "Hebat! You explored every checkpoint and filled your travel journal with new words."
    : `${nextChapter.location} is now unlocked. Continue your Singapore adventure on the map!`;
  game.innerHTML = `
    <section class="screen panel narrow completion">
      <div class="completion-mark" aria-hidden="true">✦</div>
      <span class="eyebrow">Chapter ${currentChapterIndex + 1} complete · ${chapter.location}</span>
      <h2>${allComplete ? "Every checkpoint explored!" : "Your next stop is unlocked!"}</h2>
      <p>${message}</p>
      <div class="score-card"><strong>${lessonScore} / ${activeLessons.length}</strong><span>language challenges solved</span></div>
      <div class="chapter-reward"><span>Kuih lapis earned</span><strong>+${lessonScore * LESSON_ANSWER_KUIH} <span class="lapis-treat lapis-small" aria-hidden="true"><span class="lapis-face"><i></i><i></i><b></b></span></span></strong></div>
      <button class="button" data-action="show-map">See the Singapore map <span class="arrow" aria-hidden="true">→</span></button>
    </section>`;
}

function handleAnswer(index) {
  if (answerState) return;
  const isPlacement = screen === "placement";
  const item = isPlacement ? placementQuestions[placementIndex] : activeLessons[lessonIndex];
  const isCorrect = index === item.correct;
  let rewardKuih = 0;
  if (isCorrect) {
    if (isPlacement) placementScore += 1;
    else {
      lessonScore += 1;
      rewardKuih = LESSON_ANSWER_KUIH;
      player.kuih += rewardKuih;
      savePlayerData();
      updatePlayerHud();
    }
  }
  answerState = {
    selected: index,
    correct: item.correct,
    isCorrect,
    explanation: isPlacement ? item.explanation : item.explanations[getLessonLevel(selectedLevel)],
    rewardKuih
  };
  if (isPlacement) renderPlacement();
  else renderLesson();
}

game.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const action = button.dataset.action;

  if (action === "start-placement") {
    if (gameProgress.level) return;
    placementIndex = 0;
    placementScore = 0;
    answerState = null;
    renderPlacement();
  } else if (action === "open-map" || action === "show-map") {
    if (gameProgress.level) renderMap();
  } else if (action === "start-chapter") {
    startChapter(Number(button.dataset.chapter));
  } else if (action === "home") {
    renderIntro();
  } else if (action === "answer") {
    handleAnswer(Number(button.dataset.index));
  } else if (action === "next-placement") {
    if (placementIndex < placementQuestions.length - 1) {
      placementIndex += 1;
      answerState = null;
      renderPlacement();
    } else {
      finishPlacement();
    }
  } else if (action === "continue-lesson") {
    if (activeLessons[lessonIndex].fact) {
      renderFact();
    } else {
      continueChapter();
    }
  } else if (action === "continue-fact") {
    continueChapter();
  }
});

game.addEventListener("change", (event) => {
  if (event.target.matches("#level-select")) {
    selectedLevel = event.target.value;
    gameProgress.level = selectedLevel;
    saveGameProgress();
    renderLesson();
  }
});

document.querySelector(".wordmark").addEventListener("click", (event) => {
  event.preventDefault();
  renderIntro();
});

document.querySelector("#daily-checkin").addEventListener("click", claimDailyCheckIn);
updatePlayerHud();
renderIntro();
