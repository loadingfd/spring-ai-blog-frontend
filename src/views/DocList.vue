<template>
  <ImmersiveLayout>
    <CommandPalette />
    <section class="space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-3xl font-bold">文档列表</h1>
        <button
          @click="$router.push('/docs/create')"
          class="rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:bg-[var(--accent)]/90 transition"
        >
          + 新建文档
        </button>
      </div>

      <div v-if="loading" class="space-y-4">
        <div v-for="i in 3" :key="i" class="animate-pulse rounded-xl border border-gray-200 bg-white p-6">
          <div class="h-6 bg-gray-200 rounded w-1/3 mb-3"></div>
          <div class="h-4 bg-gray-100 rounded w-full mb-2"></div>
          <div class="h-4 bg-gray-100 rounded w-2/3"></div>
        </div>
      </div>

      <div v-else-if="docs.length === 0" class="text-center py-12 text-[var(--muted)]">
        暂无文档，点击右上角创建第一篇文档
      </div>

      <div v-else class="space-y-4">
        <div
          v-for="doc in docs"
          :key="doc.id"
          class="group rounded-xl border border-gray-200 bg-white p-6 hover:border-[var(--accent)]/50 hover:shadow-lg transition cursor-pointer"
          @click="$router.push(`/docs/${doc.id}`)"
        >
          <div class="flex items-start justify-between">
            <div class="flex-1">
              <h2 class="text-xl font-semibold mb-2 group-hover:text-[var(--accent)] transition">
                {{ doc.title }}
              </h2>
              <p class="text-sm text-[var(--muted)] line-clamp-2 mb-3">
                {{ doc.content.substring(0, 150) }}...
              </p>
              <div class="flex items-center gap-4 text-xs text-[var(--muted)]">
                <span>作者 ID: {{ doc.userId }}</span>
                <span>创建于: {{ formatDate(doc.createdAt) }}</span>
              </div>
            </div>
            <div class="flex gap-2">
              <button
                v-if="!doc.processed"
                @click.stop="handlePreprocess(doc.id)"
                class="rounded-lg border border-gray-200 px-3 py-1 text-sm hover:border-[var(--accent)]/50 transition"
                :disabled="processingIds.has(doc.id)"
              >
                {{ processingIds.has(doc.id) ? '处理中...' : '预处理' }}
              </button>
              <span
                v-else
                class="rounded-lg bg-green-100 border border-green-200 px-3 py-1 text-sm text-green-700 flex items-center gap-1"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                </svg>
                已处理
              </span>
              <button
                @click.stop="handleDelete(doc.id)"
                class="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50 transition"
              >
                删除
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  </ImmersiveLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { listMdocs, deleteMdoc, preprocessRag, type MDocVo } from "@/api/client";
import { useModal } from "@/composables/useModal";
import ImmersiveLayout from "@/components/layout/ImmersiveLayout.vue";
import CommandPalette from "@/components/ai/CommandPalette.vue";

const docs = ref<MDocVo[]>([]);
const loading = ref(true);
const processingIds = ref(new Set<number>());
const { confirm, success, error } = useModal();

async function loadDocs() {
  loading.value = true;
  try {
    const resp = await listMdocs();
    docs.value = resp.data || [];
    console.log('Loaded docs:', docs.value.map(d => ({ id: d.id, title: d.title, processed: d.processed })));
  } finally {
    loading.value = false;
  }
}

async function handleDelete(id: number) {
  const confirmed = await confirm("确定删除该文档？", { title: "删除确认" });
  if (!confirmed) return;
  try {
    await deleteMdoc(id);
    await loadDocs();
    success("删除成功！");
  } catch (err) {
    error("删除失败：" + err);
  }
}

async function handlePreprocess(id: number) {
  processingIds.value.add(id);
  try {
    await preprocessRag(id);
    success("预处理成功！");
    await loadDocs(); // 重新加载文档列表以更新processed状态
  } catch (err) {
    error("预处理失败：" + err);
  } finally {
    processingIds.value.delete(id);
  }
}

function formatDate(timestamp?: { seconds: number; nanos: number }) {
  if (!timestamp) return "未知";
  return new Date(timestamp.seconds * 1000).toLocaleDateString("zh-CN");
}

onMounted(loadDocs);
</script>
