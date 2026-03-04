<template>
  <div class="min-h-screen bg-gradient-to-b from-[#f8fafc] via-[#ffffff] to-[#f1f5f9] text-[var(--text)]" :class="{ 'overflow-hidden': isFullscreen }">
    <header
      class="fixed inset-x-0 top-0 z-40 mx-auto w-full px-4"
      :class="[
        { 'opacity-0 -translate-y-3 pointer-events-none': hide }, 
        isFullscreen ? 'max-w-full' : 'max-w-6xl',
        'transition-all duration-200'
      ]"
    >
      <div
        class="mt-3 flex items-center justify-between rounded-2xl border border-white/10 bg-[var(--panel)]/80 px-4 py-3 backdrop-blur-xl shadow-lg"
      >
        <div class="flex items-center gap-2">
          <div class="h-9 w-9 rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--accent-2)]" />
          <span class="text-sm text-[var(--muted)]">RAG 智能博客</span>
        </div>
        <div class="flex items-center gap-3 text-sm text-[var(--muted)]">
          <button @click="$router.push('/')" class="rounded-full border border-gray-200 px-3 py-1 hover:border-[var(--accent)]/50 hover:text-[var(--text)] transition">首页</button>
          <button @click="$router.push('/docs')" class="rounded-full border border-gray-200 px-3 py-1 hover:border-[var(--accent)]/50 hover:text-[var(--text)] transition">文档</button>
          <button @click="$router.push('/vectors')" class="rounded-full border border-gray-200 px-3 py-1 hover:border-[var(--accent)]/50 hover:text-[var(--text)] transition">向量库</button>
          <button @click="$router.push('/chat-history')" class="rounded-full border border-gray-200 px-3 py-1 hover:border-[var(--accent)]/50 hover:text-[var(--text)] transition">聊天历史</button>
          
          <template v-if="authStore.isAuthenticated">
             <span class="text-[var(--text)] mr-2 hidden sm:inline">{{ authStore.user?.username }}</span>
             <button 
                class="rounded-full bg-red-500 px-3 py-1 text-white hover:bg-red-600 transition"
                @click="authStore.logout()"
              >
                退出
              </button>
          </template>
          <template v-else>
             <button 
                class="rounded-full bg-[var(--accent)] px-3 py-1 text-white hover:bg-[var(--accent)]/90 transition"
                @click="$router.push('/login')"
              >
                登录
              </button>
          </template>
        </div>
      </div>
    </header>

    <main class="transition-all duration-200" :class="isFullscreen ? 'fixed inset-0 z-30 pt-0 overflow-hidden' : 'pt-20 pb-8'">
      <div class="h-full" :class="isFullscreen ? 'w-screen px-0' : props.fullWidth ? 'mx-auto px-6 max-w-full' : 'mx-auto px-4 max-w-5xl'">
        <div v-if="showFullscreenBtn && !isFullscreen" class="flex items-center justify-between mb-4">
          <div></div>
          <button
            @click="toggleFullscreen"
            class="rounded-lg border border-gray-200 px-3 py-2 hover:border-[var(--accent)]/50 transition text-sm"
            :title="isFullscreen ? '退出全屏' : '全屏编辑'"
          >
            {{ isFullscreen ? '退出全屏' : '全屏' }}
          </button>
        </div>
        <slot />
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, provide } from "vue";
import { useRouter } from "vue-router";
import { useAuthStore } from "@/stores/auth";

const props = defineProps<{
  fullWidth?: boolean;
}>();

const router = useRouter();
const authStore = useAuthStore();
const hide = ref(false);
const isFullscreen = ref(false);
const showFullscreenBtn = ref(false);
let lastY = 0;

function toggleFullscreen() {
  isFullscreen.value = !isFullscreen.value;
}

function onScroll() {
  const y = window.scrollY;
  hide.value = y > lastY && y > 60;
  lastY = y;
}

onMounted(() => {
  window.addEventListener("scroll", onScroll);
  // 检查是否在编辑页面
  showFullscreenBtn.value = router.currentRoute.value.path.includes('editor');
});

onBeforeUnmount(() => window.removeEventListener("scroll", onScroll));

// 提供全屏状态给子组件
provide('fullscreenState', { isFullscreen });
</script>
