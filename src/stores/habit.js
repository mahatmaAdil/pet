import { defineStore } from "pinia";
import { ref, computed, watch } from "vue";

const LS_KEY = "habits_v1";

function toISODate(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function uid() {
  return Math.random().toString(16).slice(2) + Date.now().toString(16);
}

export const useHabitsStore = defineStore("habits", () => {
  const habits = ref([]);
  const completions = ref({});
  const raw = localStorage.getItem(LS_KEY);
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      habits.value = parsed.habits || [];
      completions.value = parsed.completions || {};
    } catch {}
  }
  watch(
    () => ({ habits: habits.value, completions: completions.value }),
    (v) => localStorage.setItem(LS_KEY, JSON.stringify(v)),
    { deep: true },
  );

  const today = computed(() => {
    return toISODate(new Date());
  });

  function addDays(iso, delta) {
    const [y, m, d] = iso.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + delta);
    return toISODate(dt);
  }

  function addHabit(title) {
    const t = String(title || "").trim();
    if (!t) return;

    habits.value.unshift({
      id: uid(),
      title: t,
      archived: false,
    });
  }

  function toggleToday(habitId) {
    const date = today.value;
    const day = (completions.value[date] ||= {});
    day[habitId] = !day[habitId];

    if (!day[habitId]) delete day[habitId];
    if (Object.keys(day).length === 0) delete completions.value[date];
  }

  function isDone(habitId, date = today.value) {
    return Boolean(completions.value?.[date]?.[habitId]);
  }

  function getStreak(habitId, fromDate = today.value) {
    let streak = 0;
    let cur = fromDate;

    while (isDone(habitId, cur)) {
      streak += 1;
      cur = addDays(cur, -1);
    }
    return streak;
  }

  function getActiveStreak(habitId) {
    const t = today.value;

    if (isDone(habitId, t)) return getStreak(habitId, t);

    const y = addDays(t, -1);
    if (isDone(habitId, y)) return getStreak(habitId, y);

    return 0;
  }

  function getBestStreak(habitId) {
    const dates = Object.keys(completions.value)
      .filter((date) => Boolean(completions.value?.[date]?.[habitId]))
      .sort();

    if (dates.length === 0) return 0;

    let best = 1;
    let cur = 1;

    for (let i = 1; i < dates.length; i++) {
      if (addDays(dates[i - 1], 1) === dates[i]) {
        cur += 1;
        if (cur > best) best = cur;
      } else {
        cur = 1;
      }
    }

    return best;
  }

  const activeHabits = computed(() => habits.value.filter((h) => !h.archived));

  function isDayComplete(date = today.value) {
    const list = activeHabits.value;

    if (list.length === 0) return false;

    if (list.length === 1) {
      return isDone(list[0].id, date);
    }

    return list.every((h) => isDone(h.id, date));
  }

  function getActiveCompleteStreak() {
    let streak = 0;
    let cur = today.value;

    while (isDayComplete(cur)) {
      streak += 1;
      cur = addDays(cur, -1);
    }

    return streak;
  }

  function removeHabit(id) {
    habits.value = habits.value.filter((h) => h.id !== id);

    for (const date in completions.value) {
      if (completions.value[date]) delete completions.value[date][id];
      if (
        completions.value[date] &&
        Object.keys(completions.value[date]).length === 0
      ) {
        delete completions.value[date];
      }
    }
  }

  return {
    habits,
    completions,
    today,
    addHabit,
    toggleToday,
    isDone,
    removeHabit,
    getStreak,
    getBestStreak,
    getActiveStreak,
    activeHabits,
    isDayComplete,
    getActiveCompleteStreak,
  };
});
