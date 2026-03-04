<template>
  <div class="flex gap-3" :class="role === 'assistant' ? 'justify-start' : 'justify-end'">
    <div
      class="max-w-2xl rounded-2xl border px-4 py-3 shadow-lg backdrop-blur"
      :class="role === 'assistant' ? 'bg-white border-gray-200' : 'bg-blue-50 border-blue-200'"
    >
      <div v-if="!done && !content" class="animate-pulse text-[var(--muted)]">AI 正在生成…</div>
      <div v-else>
        <InteractiveMarkdown
          v-if="role === 'assistant'"
          :html="renderMarkdown(content)"
        />
        <p v-else class="text-sm leading-relaxed whitespace-pre-wrap">{{ content }}</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { marked } from "marked";
import InteractiveMarkdown from "@/components/markdown/InteractiveMarkdown.vue";

defineProps<{ role: "user" | "assistant"; content: string; done?: boolean }>();

function renderMarkdown(content: string) {
  return marked.parse(content || "", { breaks: true }) as string;
}
</script>
