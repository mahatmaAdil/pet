<script setup>
const props = defineProps({
  habit: { type: Object, required: true },
  done: { type: Boolean, default: false },
  streak: { type: Number, default: 0 },
  bestStreak: { type: Number, default: 0 },
});

const emit = defineEmits(["toggle", "remove"]);
</script>

<template>
  <div
    class="group relative flex items-center justify-between rounded-2xl bg-slate-900 p-4 ring-1 ring-slate-800 transition hover:ring-slate-700"
  >
    <div class="flex items-center gap-4 min-w-0">
      <div
        class="h-3 w-3 rounded-full"
        :class="done ? 'bg-emerald-400' : 'bg-slate-600'"
      ></div>

      <div class="min-w-0">
        <p class="truncate font-semibold text-white">{{ habit.title }}</p>
        <p class="text-sm text-slate-400">
          🔥 {{ streak }} <span class="ml-2">🏆 {{ bestStreak }}</span>
        </p>
      </div>
    </div>

    <div class="flex items-center gap-2">
      <button
        type="button"
        @click="emit('toggle', habit.id)"
        class="rounded-xl px-4 py-2 text-sm font-semibold transition ring-1 ring-slate-700"
        :class="
          done
            ? 'bg-emerald-400 text-slate-950 hover:bg-emerald-300'
            : 'bg-slate-950 text-white hover:bg-slate-800'
        "
      >
        {{ done ? "Сделано ✅" : "Не сделано" }}
      </button>

      <button
        type="button"
        @click="emit('remove', habit.id)"
        class="opacity-0 group-hover:opacity-100 transition text-red-400 hover:text-red-300"
        title="Удалить"
      >
        🗑
      </button>
    </div>
  </div>
</template>
