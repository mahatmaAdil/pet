<script setup>
import { computed, ref } from "vue";
import { useHabitsStore } from "@/stores/habit";
import HabitCard from "@/components/HabitCard.vue";

const store = useHabitsStore();
const title = ref("");

function pickDaily(list, seedStr) {
  let h = 0;
  for (let i = 0; i < seedStr.length; i++) {
    h = (h * 31 + seedStr.charCodeAt(i)) >>> 0;
  }
  return list[h % list.length];
}

const activeCount = computed(
  () => store.habits.filter((h) => !h.archived).length,
);

const topStreak = computed(() => {
  const n = activeCount.value;
  if (n > 1) return store.getActiveCompleteStreak();
  return store.habits.reduce(
    (max, h) => Math.max(max, store.getActiveStreak(h.id)),
    0,
  );
});

const nextMilestone = computed(() => {
  const s = topStreak.value;
  const milestones = [3, 7, 14, 30, 60, 100];
  const next = milestones.find((m) => m > s) || null;
  if (!next) return null;
  return { next, left: next - s };
});

const motivationBlock = computed(() => {
  const s = topStreak.value;
  const key = String(store.today); // делаем точно строку

  const warmups = [
    "День, когда ты делаешь это простым.",
    "День, когда ты выбираешь действие.",
    "День, когда ты не торгуешься с собой.",
    "День, когда маленькое усилие платит проценты.",
  ];

  const keepGoing = [
    "Ты в серии. Сохрани огонь.",
    "Ты уже в движении. Не ломай ритм.",
    "Ритм есть. Осталось не мешать.",
    "Сегодня просто продолжай.",
  ];

  const strong = [
    "Неделя дисциплины. Это характер.",
    "Ты собираешь инерцию. Она редкая.",
    "Это уже не мотивация. Это система.",
  ];

  const beast = [
    "30+ дней. Ты не начинаешь. Ты живёшь этим.",
    "Ты уже другой человек по привычкам.",
    "Серия говорит громче любых планов.",
  ];

  let titleText;
  if (s >= 30) titleText = pickDaily(beast, key);
  else if (s >= 7) titleText = pickDaily(strong, key);
  else if (s > 0) titleText = pickDaily(keepGoing, key);
  else titleText = pickDaily(warmups, key);

  const sub =
    s > 0
      ? `Текущая серия: ${s} ${s === 1 ? "день" : s < 5 ? "дня" : "дней"} 🔥`
      : "Сегодня отличный день, чтобы начать. Без геройства, просто сделай.";

  const ms = nextMilestone.value;
  const goal = ms
    ? `До рубежа ${ms.next} дней: осталось ${ms.left}.`
    : "У тебя уже есть рубежи. Просто держи курс.";

  return { title: titleText, sub, goal };
});

function isoToDate(iso) {
  const [y, m, d] = String(iso).split("-").map(Number);
  return new Date(y, m - 1, d);
}

const formattedDate = computed(() => {
  const d = isoToDate(store.today);
  return d.toLocaleDateString("ru-RU", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });
});

function submit() {
  const v = title.value.trim();
  if (!v) return;
  store.addHabit(v);
  title.value = "";
}
</script>

<template>
  <div class="min-h-screen bg-slate-950 text-white">
    <div class="mx-auto max-w-xl p-6">
      <header class="mb-6">
        <h1 class="text-3xl font-bold">Сегодня</h1>

        <p class="mt-1 text-slate-300 capitalize">
          {{ formattedDate }}
        </p>

        <div class="mt-3 rounded-2xl bg-slate-900/60 p-4 ring-1 ring-slate-800">
          <p class="text-base font-semibold text-white">
            {{ motivationBlock.title }}
          </p>
          <p class="mt-1 text-sm text-slate-300">
            {{ motivationBlock.sub }}
          </p>
          <p class="mt-2 text-sm text-slate-400">
            {{ motivationBlock.goal }}
          </p>
        </div>
      </header>

      <form @submit.prevent="submit" class="flex gap-2">
        <input
          v-model="title"
          placeholder="Добавить привычку…"
          class="w-full rounded-xl bg-slate-900 px-4 py-3 text-white placeholder:text-slate-500 outline-none ring-1 ring-slate-800 focus:ring-2 focus:ring-slate-600"
        />
        <button
          type="submit"
          class="rounded-xl bg-white px-4 py-3 font-semibold text-slate-950 hover:opacity-90"
        >
          +
        </button>
      </form>

      <div class="mt-6 space-y-3">
        <HabitCard
          v-for="h in store.habits.filter((x) => !x.archived)"
          :key="h.id"
          :habit="h"
          :done="store.isDone(h.id)"
          :streak="store.getActiveStreak(h.id)"
          :bestStreak="store.getBestStreak(h.id)"
          @toggle="store.toggleToday"
          @remove="store.removeHabit"
        />

        <p v-if="store.habits.length === 0" class="text-slate-400">
          Добавь первую привычку — и погнали 🚀
        </p>
      </div>
    </div>
  </div>
</template>
