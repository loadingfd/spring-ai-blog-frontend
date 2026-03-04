<template>
  <ImmersiveLayout>
    <CommandPalette />
    <section class="space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-3xl font-bold">向量库管理</h1>
        <button
          @click="loadVectors"
          class="rounded-lg border border-[var(--accent)] px-4 py-2 text-[var(--accent)] hover:bg-[var(--accent)]/10 transition"
        >
          刷新
        </button>
      </div>

      <div v-if="loading" class="space-y-2">
        <div v-for="i in 5" :key="i" class="animate-pulse rounded-lg border border-gray-200 bg-white p-3">
          <div class="h-4 bg-gray-200 rounded w-1/3"></div>
        </div>
      </div>

      <div v-else-if="vectors.length === 0" class="text-center py-12 text-[var(--muted)]">
        暂无向量数据
      </div>

      <div v-else class="space-y-2 max-h-[calc(100vh-250px)] overflow-y-auto pr-2 scroll-smooth">
        <div
          v-for="vector in vectors"
          :key="getVectorId(vector)"
          class="rounded-lg border border-gray-200 bg-white hover:border-[var(--accent)]/50 transition"
        >
          <!-- 紧凑头部 -->
          <button
            @click="toggleExpanded(getVectorId(vector))"
            class="w-full p-4 flex items-center justify-between hover:bg-gray-50 transition"
          >
            <div class="flex items-center gap-3 flex-1 min-w-0">
              <svg
                :class="[
                  'w-5 h-5 flex-shrink-0 transition-transform',
                  expandedIds.has(getVectorId(vector)) ? 'rotate-90' : ''
                ]"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
              <div class="text-left min-w-0 flex-1">
                <p class="text-sm font-mono text-[var(--muted)] truncate">
                  {{ getVectorId(vector) }}
                </p>
                <p class="text-sm text-gray-600 truncate mt-1">
                  {{ vector.content.substring(0, 60) }}{{ vector.content.length > 60 ? '...' : '' }}
                </p>
              </div>
            </div>
            <button
              @click.stop="handleDelete(getVectorId(vector))"
              class="ml-2 rounded-lg border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50 transition flex-shrink-0"
            >
              删除
            </button>
          </button>

          <!-- 展开详情 -->
          <div
            v-if="expandedIds.has(getVectorId(vector))"
            class="border-t border-gray-200 p-4 bg-gray-50"
          >
            <div class="space-y-3">
              <div>
                <p class="text-xs font-semibold text-[var(--muted)] mb-2">完整 ID：</p>
                <p class="text-sm font-mono bg-white p-3 rounded border border-gray-200 break-all">
                  {{ getVectorId(vector) }}
                </p>
              </div>
              <div>
                <p class="text-xs font-semibold text-[var(--muted)] mb-2">内容：</p>
                <p class="text-sm leading-relaxed bg-white p-3 rounded border border-gray-200 break-words whitespace-pre-wrap max-h-48 overflow-y-auto scroll-smooth">
                  {{ vector.content }}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </ImmersiveLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { listVectors, deleteVector, type VectorVo } from "@/api/client";
import { useModal } from "@/composables/useModal";
import ImmersiveLayout from "@/components/layout/ImmersiveLayout.vue";
import CommandPalette from "@/components/ai/CommandPalette.vue";

const vectors = ref<VectorVo[]>([]);
const loading = ref(true);
const expandedIds = ref(new Set<string>());
const { confirm, error } = useModal();

function getVectorId(vector: VectorVo): string {
  if (typeof vector.id === 'string') {
    return vector.id;
  }
  return `${vector.id.mostSigBits}-${vector.id.leastSigBits}`;
}

function toggleExpanded(id: string) {
  if (expandedIds.value.has(id)) {
    expandedIds.value.delete(id);
  } else {
    expandedIds.value.add(id);
  }
}

async function loadVectors() {
  loading.value = true;
  try {
    const data = await listVectors();
    vectors.value = data || [];
    console.log('Loaded vectors:', vectors.value);
    if (vectors.value.length > 0) {
      console.log('First vector:', vectors.value[0]);
    }
  } catch (err) {
    console.error("加载向量数据失败：", err);
    error("加载失败：" + err);
  } finally {
    loading.value = false;
  }
}

async function handleDelete(id: string) {
  const confirmed = await confirm("确定删除该向量？", { title: "删除确认" });
  if (!confirmed) return;
  try {
    await deleteVector(id);
    await loadVectors();
  } catch (err) {
    error("删除失败：" + err);
  }
}

onMounted(loadVectors);
</script>
