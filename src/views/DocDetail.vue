<template>
  <ImmersiveLayout>
    <CommandPalette ref="commandPaletteRef" :docId="doc?.id" />
    
    <!-- 浮动 AI 按钮 -->
    <button
      @click="commandPaletteRef?.togglePalette()"
      class="fixed bottom-8 right-8 z-40 group flex items-center justify-center w-14 h-14 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-2xl shadow-emerald-500/40 hover:shadow-emerald-500/60 hover:scale-110 transition-all duration-300"
      title="呼出 AI 助手 (⌘K)"
    >
      <svg class="w-6 h-6 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
      </svg>
      <span class="absolute -top-1 -right-1 flex h-3 w-3">
        <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
        <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
      </span>
    </button>
    
    <div v-if="loading" class="text-center py-12">
      <div class="animate-pulse text-[var(--muted)]">加载中...</div>
    </div>

    <section v-else-if="doc" class="space-y-6">
      <div class="flex items-center justify-between">
        <button
          @click="$router.back()"
          class="rounded-lg border border-gray-200 px-4 py-2 hover:border-[var(--accent)]/50 transition"
        >
          ← 返回
        </button>
        <div class="flex gap-2">
          <button
            v-if="!doc.processed"
            @click="handlePreprocess"
            class="rounded-lg border border-gray-200 px-4 py-2 hover:border-[var(--accent)]/50 transition"
          >
            预处理
          </button>
          <span
            v-else
            class="rounded-lg bg-green-100 border border-green-200 px-4 py-2 text-green-700 flex items-center gap-2"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
            </svg>
            已处理
          </span>
          <button
            @click="handleEdit"
            class="rounded-lg border border-[var(--accent)] px-4 py-2 text-[var(--accent)] hover:bg-[var(--accent)]/10 transition"
          >
            编辑
          </button>
          <button
            @click="handleDelete"
            class="rounded-lg border border-red-200 px-4 py-2 text-red-600 hover:bg-red-50 transition"
          >
            删除
          </button>
        </div>
      </div>

      <div class="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm">
        <h1 class="text-4xl font-bold mb-4">{{ doc.title }}</h1>
        <div class="flex items-center gap-4 text-sm text-[var(--muted)] mb-8 pb-6 border-b border-gray-200">
          <span>作者 ID: {{ doc.userId }}</span>
          <span>创建于: {{ formatDate(doc.createdAt) }}</span>
          <span>更新于: {{ formatDate(doc.updatedAt) }}</span>
        </div>
        <div class="prose prose-slate max-w-none">
          <InteractiveMarkdown :html="renderedContent" />
        </div>
      </div>
    </section>
  </ImmersiveLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, onBeforeUnmount } from "vue";
import { useRoute, useRouter } from "vue-router";
import { getMdoc, deleteMdoc, preprocessRag, type MDocVo } from "@/api/client";
import { useModal } from "@/composables/useModal";
import ImmersiveLayout from "@/components/layout/ImmersiveLayout.vue";
import CommandPalette from "@/components/ai/CommandPalette.vue";
import InteractiveMarkdown from "@/components/markdown/InteractiveMarkdown.vue";
import { marked } from "marked";

const route = useRoute();
const router = useRouter();
const doc = ref<MDocVo | null>(null);
const loading = ref(true);
const commandPaletteRef = ref<InstanceType<typeof CommandPalette> | null>(null);
const { confirm, success, error } = useModal();

const renderedContent = computed(() => {
  if (!doc.value) return "";
  // 配置 marked 选项
  marked.setOptions({
    breaks: true,
    gfm: true,
  });
  return marked.parse(doc.value.content) as string;
});

async function loadDoc() {
  loading.value = true;
  try {
    const id = Number(route.params.id);
    const resp = await getMdoc(id);
    doc.value = resp.data;
  } finally {
    loading.value = false;
  }
}

function handleEdit() {
  router.push(`/docs/${doc.value?.id}/edit`);
}

async function handlePreprocess() {
  if (!doc.value) return;
  try {
    await preprocessRag(doc.value.id);
    success("预处理成功！");
    await loadDoc(); // 重新加载文档以更新processed状态
  } catch (err) {
    error("预处理失败：" + err);
  }
}

async function handleDelete() {
  const confirmed = await confirm("确定删除该文档？", { title: "删除确认" });
  if (!confirmed) return;
  try {
    await deleteMdoc(doc.value!.id);
    router.push("/docs");
  } catch (err) {
    error("删除失败：" + err);
  }
}

function formatDate(timestamp?: string | { seconds: number; nanos: number }) {
  if (!timestamp) return "未知";
  // 支持 ISO 字符串和 Timestamp 对象两种格式
  if (typeof timestamp === "string") {
    return new Date(timestamp).toLocaleString("zh-CN");
  }
  return new Date(timestamp.seconds * 1000).toLocaleString("zh-CN");
}

function handleAISelect(event: CustomEvent) {
  const { type, text } = event.detail;
  if (commandPaletteRef.value && text) {
    const action = type === 'explain' ? 'explain' : 'summarize';
    commandPaletteRef.value.openWithText(text, action);
  }
}

onMounted(() => {
  loadDoc();
  window.addEventListener('ai-select', handleAISelect as EventListener);
});

onBeforeUnmount(() => {
  window.removeEventListener('ai-select', handleAISelect as EventListener);
});
</script>
