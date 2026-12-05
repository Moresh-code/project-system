
const STORAGE_KEY = "project-system-v1";

// SKILL CATEGORIES
const skillNames = [
  "Technology",
  "Academics",
  "Business",
  "Communication",
  "Knowledge",
  "Personal Growth"
];

// DEFAULT DAILY QUESTS
const defaultQuests = [
  {
    id: 1,
    title: "Practise C programming for 25 minutes",
    skill: "Technology",
    xp: 40,
    done: false
  },
  {
    id: 2,
    title: "Revise one college topic",
    skill: "Academics",
    xp: 40,
    done: false
  },
  {
    id: 3,
    title: "Read or learn something new for 15 minutes",
    skill: "Knowledge",
    xp: 20,
    done: false
  },
  {
    id: 4,
    title: "Practise explaining an idea clearly",
    skill: "Communication",
    xp: 20,
    done: false
  }
];

// GET TODAY'S DATE
function getTodayKey() {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// GET YESTERDAY'S DATE
function getYesterdayKey() {
  const date = new Date();
  date.setDate(date.getDate() - 1);

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

// LOAD SAVED PLAYER DATA
function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));

    if (saved) {
      return {
        name: saved.name || "Hunter",
        totalXP: saved.totalXP || 0,
        quests: Array.isArray(saved.quests)
          ? saved.quests
          : defaultQuests.map(q => ({ ...q })),
        skillXP: saved.skillXP || {},
        currentStreak: saved.currentStreak || 0,
        bestStreak: saved.bestStreak || 0,
        lastActiveDate: saved.lastActiveDate || null,
        lastResetDate: saved.lastResetDate || getTodayKey()
      };
    }
  } catch (error) {
    console.error("Could not load saved data:", error);
  }

  return {
    name: "Hunter",
    totalXP: 0,
    quests: defaultQuests.map(q => ({ ...q })),
    skillXP: {},
    currentStreak: 0,
    bestStreak: 0,
    lastActiveDate: null,
    lastResetDate: getTodayKey()
  };
}

let state = loadState();

// SAVE PLAYER DATA
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// RESET QUESTS WHEN A NEW DAY STARTS
function resetDailyQuestsIfNeeded() {
  const today = getTodayKey();

  if (state.lastResetDate !== today) {
    state.quests.forEach(quest => {
      quest.done = false;
    });

    state.lastResetDate = today;
    save();
  }
}

// LEVEL INFORMATION
function levelInfo() {
  const level = Math.floor(state.totalXP / 500) + 1;

  return {
    level,
    into: state.totalXP % 500,
    rank:
      level < 3 ? "NOVICE" :
      level < 6 ? "APPRENTICE" :
      level < 10 ? "ELITE" : "MASTER"
  };
}

// SKILL LEVEL
function skillLevel(xp) {
  return Math.floor(xp / 200) + 1;
}

// CURRENT STREAK DISPLAY
function getCurrentStreak() {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  if (
    state.lastActiveDate === today ||
    state.lastActiveDate === yesterday
  ) {
    return state.currentStreak || 0;
  }

  return 0;
}

// RENDER EVERYTHING ON SCREEN
function render() {
  const info = levelInfo();

  // PLAYER PROFILE
  document.getElementById("player-name").textContent = state.name;

  // LEVEL AND RANK
  document.getElementById("level").textContent =
    String(info.level).padStart(2, "0");

  document.getElementById("rank").textContent = info.rank;

  // XP
  document.getElementById("total-xp").textContent =
    state.totalXP.toLocaleString();

  document.getElementById("xp-progress-label").textContent =
    `${info.into} / 500 XP`;

  document.getElementById("xp-progress").style.width =
    (info.into / 500 * 100) + "%";

  document.getElementById("level-note").textContent =
    info.into === 0 && state.totalXP > 0
      ? "Level up! A new stage begins."
      : "You need " + (500 - info.into) +
        " more XP for the next level.";

  // QUEST STATISTICS
  const done = state.quests.filter(q => q.done).length;

  document.getElementById("quests-done").textContent = done;

  document.getElementById("quests-active").textContent =
    state.quests.length - done;

  document.getElementById("achievements").textContent =
    Math.floor(done / 5);

  // STREAK STATISTICS
  document.getElementById("current-streak").textContent =
    getCurrentStreak();

  document.getElementById("best-streak").textContent =
    state.bestStreak || 0;

  // SKILL ATTRIBUTES
  document.getElementById("skills-grid").innerHTML =
    skillNames.map(name => {
      const xp = state.skillXP[name] || 0;
      const lvl = skillLevel(xp);
      const progress = xp % 200;

      return `
        <article class="skill-card">
          <div class="skill-head">
            <span class="skill-name">${name}</span>
            <span class="skill-level">
              LV. ${String(lvl).padStart(2, "0")}
            </span>
          </div>

          <div class="skill-xp">
            ${xp} XP · ${200 - progress} XP to next level
          </div>

          <div class="mini-track">
            <div
              class="mini-fill"
              style="width:${progress / 2}%"
            ></div>
          </div>
        </article>
      `;
    }).join("");

  // QUEST LIST
  const list = document.getElementById("quest-list");

  if (!state.quests.length) {
    list.innerHTML =
      '<div class="empty">No quests yet. Add your first mission.</div>';
    return;
  }

  list.innerHTML = state.quests.map(quest => `
    <article class="quest ${quest.done ? "completed" : ""}">

      <div class="quest-symbol">
        ${quest.done ? "✓" : "✦"}
      </div>

      <div class="quest-info">
        <div class="quest-title">
          ${escapeHTML(quest.title)}
        </div>

        <div class="quest-meta">
          ${escapeHTML(quest.skill)} ·
          ${quest.done ? "Completed" : "Daily mission"}
        </div>
      </div>

      <span class="quest-reward">
        +${quest.xp} XP
      </span>

      <button
        class="complete-btn"
        data-id="${quest.id}"
        ${quest.done ? "disabled" : ""}
      >
        ${quest.done ? "DONE" : "COMPLETE"}
      </button>

    </article>
  `).join("");

  // QUEST BUTTON EVENTS
  list.querySelectorAll(".complete-btn:not(:disabled)")
    .forEach(button => {
      button.addEventListener("click", () => {
        completeQuest(Number(button.dataset.id));
      });
    });
}

// PREVENT HTML INJECTION IN QUEST TITLES
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[character]);
}

// COMPLETE A QUEST
function completeQuest(id) {
  const quest = state.quests.find(item => item.id === id);

  if (!quest || quest.done) {
    return;
  }

  const today = getTodayKey();
  const yesterday = getYesterdayKey();

  // UPDATE STREAK ONLY ON THE FIRST QUEST OF THE DAY
  if (state.lastActiveDate !== today) {

    if (state.lastActiveDate === yesterday) {
      state.currentStreak =
        (state.currentStreak || 0) + 1;
    } else {
      state.currentStreak = 1;
    }

    state.bestStreak = Math.max(
      state.bestStreak || 0,
      state.currentStreak
    );

    state.lastActiveDate = today;
  }

  // AWARD XP
  quest.done = true;

  state.totalXP += quest.xp;

  state.skillXP[quest.skill] =
    (state.skillXP[quest.skill] || 0) + quest.xp;

  save();
  render();
}

// ADD NEW QUEST BUTTON
document.getElementById("add-quest")
  .addEventListener("click", () => {
    document.getElementById("quest-dialog").showModal();
  });

// CREATE A NEW QUEST
document.getElementById("quest-form")
  .addEventListener("submit", event => {
    event.preventDefault();

    const title =
      document.getElementById("quest-title").value.trim();

    if (!title) return;

    const skill =
      document.getElementById("quest-skill").value;

    const xp =
      Number(document.getElementById("quest-xp").value);

    state.quests.push({
      id: Date.now(),
      title,
      skill,
      xp,
      done: false
    });

    save();
    render();

    event.target.reset();

    document.getElementById("quest-dialog").close();
  });

// EDIT PLAYER NAME
document.getElementById("edit-name")
  .addEventListener("click", () => {
    const name = prompt(
      "What should the SYSTEM call you?",
      state.name
    );

    if (name && name.trim()) {
      state.name = name.trim().slice(0, 24);
      save();
      render();
    }
  });

// START THE SYSTEM
resetDailyQuestsIfNeeded();
render();

// REGISTER SERVICE WORKER
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker
      .register("./sw.js")
      .catch(error => console.log("Service worker:", error));
  });
}
