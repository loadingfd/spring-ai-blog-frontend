<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch } from "vue";
import { chatStream } from "@/api/client";
import { useAuthStore } from "@/stores/auth";
import { marked } from "marked";
import InteractiveMarkdown from "@/components/markdown/InteractiveMarkdown.vue";

const authStore = useAuthStore();

interface Props {
  initialText?: string;
  action?: 'explain' | 'summarize' | null;
  docId?: number; // 文档ID，用于调用文档总结端点
}

const props = defineProps<Props>();
const open = ref(false);
const query = ref("");
const loading = ref(false);
const sessionId = ref<string | null>(null);
const currentAction = ref<'explain' | 'summarize' | null>(null);
const useRetrieval = ref(true); // 默认启用检索增强
const messages = ref<{ role: "user" | "assistant"; content: string; streaming?: boolean }[]>([]);
const suggestions = ["总结这篇文章", "提取要点", "生成标题"];

function renderMarkdown(content: string) {
  return marked.parse(content || "", { breaks: true }) as string;
}

// 生成 UUID v4
function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function togglePalette() {
  open.value = !open.value;
  if (open.value) setTimeout(() => focusInput(), 0);
}

function openWithText(text: string, action?: 'explain' | 'summarize') {
  open.value = true;
  currentAction.value = action ?? null;
  let prompt = '';
  if (action === 'explain') {
    prompt = '请详细解释以下内容：\n\n```\n' + text + '\n```';
  } else if (action === 'summarize') {
    prompt = '请总结以下内容：\n\n```\n' + text + '\n```';
  } else {
    prompt = '```\n' + text + '\n```';
  }
  query.value = prompt;
  setTimeout(() => {
    focusInput();
  }, 100);
}

// 监听 props 变化
watch(() => [props.initialText, props.action], ([text, action]) => {
  if (text) {
    openWithText(text, action as 'explain' | 'summarize');
  }
}, { immediate: true });

// 暴露方法给父组件
defineExpose({
  openWithText,
  togglePalette
});

function focusInput() {
  const el = document.getElementById("cmdk-input") as HTMLInputElement | null;
  el?.focus();
}

async function send() {
  if (!query.value.trim()) return;
  
  // 如果没有 sessionId，生成一个新的
  if (!sessionId.value) {
    sessionId.value = generateUUID();
  }
  
  const userMsg = { role: "user", content: query.value } as const;
  messages.value.push(userMsg);
  query.value = "";
  
  // 添加一个空的 assistant 消息用于流式更新
  const assistantMsg = { role: "assistant" as const, content: "", streaming: true };
  messages.value.push(assistantMsg);
  // 获取数组中实际的响应式对象引用
  const msgIndex = messages.value.length - 1;
  loading.value = true;

  const activeAction = currentAction.value;
  currentAction.value = null;

  try {
    const payload: any = { 
      content: userMsg.content,
      sessionId: sessionId.value,
      useRetrieval: useRetrieval.value
    };
    
    if (activeAction === 'explain') {
      const { explainTopicStream } = await import('@/api/client');
      await explainTopicStream(
        payload,
        (chunk) => {
          messages.value[msgIndex].content += chunk;
        },
        (newSessionId) => {
          if (newSessionId) sessionId.value = newSessionId;
          messages.value[msgIndex].streaming = false;
          loading.value = false;
        }
      );
      return;
    }

    // 如果有 docId 且是总结操作，使用文档总结端点
    const useSummaryEndpoint = props.docId !== undefined && 
                              (userMsg.content.includes('总结') || userMsg.content.includes('summary'));
    
    if (useSummaryEndpoint && props.docId !== undefined) {
      const { chatSummaryStream } = await import('@/api/client');
      await chatSummaryStream(
        props.docId,
        payload,
        (chunk) => {
          messages.value[msgIndex].content += chunk;
        },
        (newSessionId) => {
          if (newSessionId) sessionId.value = newSessionId;
          messages.value[msgIndex].streaming = false;
          loading.value = false;
        }
      );
    } else {
      await chatStream(
        payload,
        (chunk) => {
          // 流式追加内容 - 使用数组索引访问以触发响应式更新
          messages.value[msgIndex].content += chunk;
        },
        (newSessionId) => {
          // 如果服务器返回了新的 sessionId，更新它（但通常我们已经在前端生成了）
          if (newSessionId) sessionId.value = newSessionId;
          messages.value[msgIndex].streaming = false;
          loading.value = false;
        }
      );
    }
  } catch (err) {
    messages.value[msgIndex].content = "发生错误：" + err;
    messages.value[msgIndex].streaming = false;
    loading.value = false;
  }
}

function newChat() {
  sessionId.value = generateUUID();
  messages.value = [];
  query.value = "";
  loading.value = false;
}

function onKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    togglePalette();
  }
  if (e.key === "Escape" && open.value) open.value = false;
}

onMounted(() => window.addEventListener("keydown", onKey));
onBeforeUnmount(() => window.removeEventListener("keydown", onKey));
</script>

<template>
  <teleport to="body">
    <transition name="fade-scale">
      <div
        v-if="open"
        class="fixed inset-0 z-50 flex items-start justify-center bg-black/40 backdrop-blur-md"
        @click.self="open = false"
      >
        <div
          class="mt-20 w-full max-w-3xl rounded-3xl bg-gradient-to-b from-white/95 to-white/90 shadow-[0_20px_70px_-12px_rgba(0,0,0,0.25)] backdrop-blur-2xl border border-white/60 p-6 space-y-5 animate-slide-up"
        >
          <!-- 头部 -->
          <div class="flex items-center justify-between pb-4 border-b border-gray-100">
            <div class="flex items-center gap-3">
              <div class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gradient-to-r from-slate-50 to-gray-50 border border-slate-200/50">
                <svg class="w-3.5 h-3.5 text-slate-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span class="text-xs font-medium text-slate-800">⌘K</span>
              </div>
              <span class="text-sm font-medium text-gray-600">AI 智能助手</span>
            </div>
            <div class="flex items-center gap-3">
              <!-- 检索增强开关 -->
              <label class="flex items-center gap-2 cursor-pointer group">
                <input
                  type="checkbox"
                  v-model="useRetrieval"
                  class="sr-only peer"
                />
                <div class="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-gradient-to-r peer-checked:from-blue-500 peer-checked:to-blue-600"></div>
                <span class="text-xs font-medium text-gray-600 group-hover:text-gray-800 transition-colors">
                  <svg class="w-4 h-4 inline-block mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                  检索增强
                </span>
              </label>
              <button
                @click="newChat"
                class="group flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-slate-700 to-slate-800 text-white text-sm font-medium shadow-lg shadow-slate-500/25 hover:shadow-xl hover:shadow-slate-600/35 hover:scale-105 transition-all duration-200"
              >
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
                新对话
              </button>
            </div>
          </div>

          <!-- 输入框 -->
          <div class="relative group">
            <div class="absolute -inset-0.5 bg-gradient-to-r from-slate-500 to-gray-600 rounded-2xl opacity-15 group-hover:opacity-25 blur transition duration-200"></div>
            <div class="relative flex items-center gap-3 rounded-2xl border border-gray-200/80 bg-white px-4 py-3.5 shadow-sm">
              <svg class="w-5 h-5 text-gray-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
              </svg>
              <input
                id="cmdk-input"
                v-model="query"
                type="text"
                class="flex-1 bg-transparent outline-none text-gray-800 placeholder:text-gray-400 text-[15px]"
                placeholder="描述你的问题，让 AI 来帮你..."
                @keyup.enter="send"
              />
              <button
                class="group/send flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-5 py-2.5 text-white text-sm font-medium shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                @click="send"
                :disabled="!query.trim() || loading"
              >
                <span>发送</span>
                <svg class="w-4 h-4 group-hover/send:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </div>

          <!-- 建议标签 -->
          <div class="flex flex-wrap gap-2">
            <button
              v-for="s in suggestions"
              :key="s"
              class="group rounded-full border border-gray-200/80 bg-white/80 backdrop-blur px-4 py-2 text-xs font-medium text-gray-600 hover:text-slate-700 hover:border-slate-300 hover:bg-slate-50/50 hover:scale-105 transition-all duration-200 shadow-sm"
              @click="query = s"
            >
              {{ s }}
            </button>
          </div>

          <!-- 消息列表 -->
          <div class="space-y-4 max-h-[28rem] overflow-y-auto pr-2 custom-scrollbar">
            <transition-group name="message-fade">
              <div
                v-for="(m, i) in messages"
                :key="i"
                class="animate-message-in"
              >
                <!-- 用户消息 -->
                <div v-if="m.role === 'user'" class="flex justify-end">
                  <div class="max-w-[85%] rounded-2xl rounded-tr-md bg-gradient-to-br from-slate-700 to-slate-800 px-4 py-3 shadow-lg shadow-slate-500/20">
                    <div class="text-white/90 text-sm font-medium mb-1 flex items-center gap-2">
                      <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                      <span>你</span>
                    </div>
                    <div class="text-white text-[15px] leading-relaxed whitespace-pre-wrap">{{ m.content }}</div>
                  </div>
                </div>

                <!-- AI 消息 -->
                <div v-else class="flex justify-start">
                  <div class="max-w-[85%] rounded-2xl rounded-tl-md bg-gradient-to-br from-gray-50 to-gray-100/50 px-4 py-3 border border-gray-200/50 shadow-sm">
                    <div class="text-gray-600 text-sm font-medium mb-2 flex items-center gap-2">
                      <div class="flex items-center justify-center w-5 h-5 rounded-full bg-gradient-to-br from-slate-600 to-slate-700">
                        <svg class="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                        </svg>
                      </div>
                      <span>AI 助手</span>
                      <span v-if="m.streaming" class="flex items-center gap-1.5 ml-auto">
                        <span class="flex gap-1">
                          <span class="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce" style="animation-delay: 0ms"></span>
                          <span class="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
                          <span class="w-1.5 h-1.5 bg-slate-600 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
                        </span>
                      </span>
                    </div>
                    <InteractiveMarkdown
                      :html="renderMarkdown(m.content)"
                    />
                  </div>
                </div>
              </div>
            </transition-group>

            <!-- 加载状态 -->
            <div v-if="loading && messages.length === 0" class="flex justify-start animate-fade-in">
              <div class="rounded-2xl rounded-tl-md bg-gradient-to-br from-gray-50 to-gray-100/50 px-4 py-4 border border-gray-200/50 shadow-sm">
                <div class="flex items-center gap-3">
                  <div class="flex gap-1">
                    <span class="w-2 h-2 bg-slate-600 rounded-full animate-bounce" style="animation-delay: 0ms"></span>
                    <span class="w-2 h-2 bg-slate-600 rounded-full animate-bounce" style="animation-delay: 150ms"></span>
                    <span class="w-2 h-2 bg-slate-600 rounded-full animate-bounce" style="animation-delay: 300ms"></span>
                  </div>
                  <span class="text-gray-600 text-sm">AI 正在思考...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </teleport>
</template>

<style scoped>
/* 对话框进入/离开动画 */
.fade-scale-enter-active {
  transition: all 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.fade-scale-leave-active {
  transition: all 200ms cubic-bezier(0.4, 0, 1, 1);
}

.fade-scale-enter-from {
  opacity: 0;
  transform: scale(0.95) translateY(-20px);
}

.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.98) translateY(10px);
}

/* 滑入动画 */
@keyframes slide-up {
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.animate-slide-up {
  animation: slide-up 400ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

/* 消息淡入动画 */
.message-fade-enter-active {
  transition: all 300ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

.message-fade-enter-from {
  opacity: 0;
  transform: translateY(10px) scale(0.95);
}

@keyframes message-in {
  from {
    opacity: 0;
    transform: translateY(15px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.animate-message-in {
  animation: message-in 350ms cubic-bezier(0.34, 1.56, 0.64, 1);
}

@keyframes fade-in {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.animate-fade-in {
  animation: fade-in 300ms ease-out;
}

/* 自定义滚动条 */
.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: transparent;
  border-radius: 10px;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background: linear-gradient(to bottom, #64748b, #475569);
  border-radius: 10px;
  transition: background 200ms;
}

.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background: linear-gradient(to bottom, #475569, #334155);
}

/* 确保内容渲染 */
.prose {
  word-break: break-word;
}
</style>
