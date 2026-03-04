<template>
  <ImmersiveLayout :fullWidth="true">
    <CommandPalette />
    <div class="flex h-[calc(100vh-120px)] gap-4">
      <!-- 左侧会话列表 -->
      <aside class="w-80 flex-shrink-0 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        <div class="p-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-[var(--accent)]/5 to-transparent">
          <h2 class="text-lg font-bold">聊天历史</h2>
          <button
            @click="loadSessions"
            class="rounded-lg border border-gray-200 p-2 hover:border-[var(--accent)]/50 transition"
            title="刷新"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
          </button>
        </div>

        <div v-if="loading" class="flex-1 overflow-y-auto p-3 space-y-2">
          <div v-for="i in 5" :key="i" class="animate-pulse rounded-lg border border-gray-200 p-3">
            <div class="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div class="h-3 bg-gray-100 rounded w-1/2"></div>
          </div>
        </div>

        <div v-else-if="groupedSessions.length === 0" class="flex-1 flex items-center justify-center text-[var(--muted)] text-sm">
          暂无聊天记录
        </div>

        <div v-else class="flex-1 overflow-y-auto p-3 space-y-2 scroll-smooth pr-2">
          <div
            v-for="session in groupedSessions"
            :key="session.sessionId"
            @click="selectSession(session.sessionId)"
            :class="[
              'rounded-lg border p-3 cursor-pointer transition-all',
              selectedSessionId === session.sessionId
                ? 'border-[var(--accent)] bg-[var(--accent)]/5 shadow-sm'
                : 'border-gray-200 hover:border-[var(--accent)]/50 hover:bg-gray-50'
            ]"
          >
            <h3 class="font-medium text-sm mb-1 line-clamp-2">
              {{ getSessionTitle(session) }}
            </h3>
            <div class="flex items-center justify-between text-xs text-[var(--muted)]">
              <span>{{ session.messages.length }} 条消息</span>
              <span>{{ formatDateShort(session.messages[session.messages.length - 1].timestamp) }}</span>
            </div>
          </div>
        </div>
      </aside>

      <!-- 右侧对话详情 -->
      <main class="flex-1 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden flex flex-col">
        <div v-if="!selectedSessionId" class="flex-1 flex items-center justify-center text-[var(--muted)]">
          <div class="text-center">
            <svg class="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p class="text-lg">选择一个会话查看详情</p>
          </div>
        </div>

        <div v-else class="flex-1 flex flex-col min-h-0">
          <div class="p-4 border-b border-gray-200 bg-gradient-to-r from-[var(--accent)]/5 to-transparent">
            <h2 class="font-semibold text-lg line-clamp-1">
              {{ getSessionTitle(selectedSession!) }}
            </h2>
            <p class="text-xs text-[var(--muted)] mt-1">
              {{ selectedSessionMessages.length }} 条消息
            </p>
          </div>

          <div v-if="loadingMessages" class="flex-1 flex items-center justify-center">
            <div class="text-center">
              <div class="inline-block w-8 h-8 border-4 border-[var(--accent)]/30 border-t-[var(--accent)] rounded-full animate-spin mb-2"></div>
              <p class="text-sm text-[var(--muted)]">加载会话中...</p>
            </div>
          </div>

          <div v-else ref="messagesContainer" class="flex-1 overflow-y-auto p-6 space-y-4 scroll-smooth pr-2 min-h-0">
            <div
              v-for="msg in selectedSessionMessages"
              :key="msg.id"
              :class="[
                'flex',
                msg.type === 'USER' ? 'justify-end' : 'justify-start'
              ]"
            >
              <div
                :class="[
                  'max-w-[70%] rounded-2xl px-4 py-3 shadow-sm',
                  msg.type === 'USER' 
                    ? 'bg-[var(--accent)] text-white rounded-br-sm' 
                    : 'bg-gray-100 text-gray-800 rounded-bl-sm border border-gray-200'
                ]"
              >
                <div class="flex items-center gap-2 mb-1">
                  <span class="text-xs font-semibold opacity-80">
                    {{ msg.type === 'USER' ? '用户' : 'AI' }}
                  </span>
                  <span class="text-xs opacity-60">
                    {{ formatTime(msg.timestamp) }}
                  </span>
                </div>
                <InteractiveMarkdown
                  v-if="msg.type !== 'USER'"
                  :html="renderMarkdown(msg.content)"
                />
                <p v-else class="text-sm leading-relaxed whitespace-pre-wrap">{{ msg.content }}</p>
              </div>
            </div>
          </div>

          <!-- 输入框 -->
          <div class="border-t border-gray-200 p-4 bg-gray-50">
            <div class="flex gap-3 items-end">
              <textarea
                v-model="inputMessage"
                @keydown.enter.exact.prevent="sendMessage"
                placeholder="输入消息继续对话..."
                :disabled="sending"
                rows="1"
                class="flex-1 resize-none rounded-lg border border-gray-300 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                style="max-height: 120px; min-height: 44px;"
              ></textarea>
              <button
                @click="sendMessage"
                :disabled="!inputMessage.trim() || sending"
                class="rounded-lg bg-[var(--accent)] px-6 py-3 text-white font-medium hover:opacity-90 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                <svg v-if="sending" class="w-4 h-4 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <svg v-else class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                </svg>
                <span>{{ sending ? '发送中' : '发送' }}</span>
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  </ImmersiveLayout>
</template>

<script setup lang="ts">
import { ref, onMounted, computed, nextTick } from "vue";
import { getChatSessions, getChatHistory, chatStream, type ChatHistoryVo } from "@/api/client";
import { useModal } from "@/composables/useModal";
import ImmersiveLayout from "@/components/layout/ImmersiveLayout.vue";
import CommandPalette from "@/components/ai/CommandPalette.vue";
import { marked } from "marked";
import InteractiveMarkdown from "@/components/markdown/InteractiveMarkdown.vue";

// 配置 marked 以支持 mermaid
marked.setOptions({
  breaks: true,
  gfm: true,
});

function renderMarkdown(content: string) {
  return marked.parse(content || "", { breaks: true, gfm: true }) as string;
}

const allMessages = ref<ChatHistoryVo[]>([]);
const loading = ref(true);
const selectedSessionId = ref<string | null>(null);
const selectedSessionMessages = ref<ChatHistoryVo[]>([]);
const loadingMessages = ref(false);
const { error } = useModal();

// 消息缓存：sessionId -> ChatHistoryVo[]
const messagesCache = new Map<string, ChatHistoryVo[]>();

// 输入相关
const inputMessage = ref("");
const sending = ref(false);
const streamingMessage = ref("");
const messagesContainer = ref<HTMLElement | null>(null);

interface GroupedSession {
  sessionId: string;
  messages: ChatHistoryVo[];
}

const groupedSessions = computed(() => {
  const grouped = new Map<string, ChatHistoryVo[]>();
  
  allMessages.value.forEach(msg => {
    if (!grouped.has(msg.sessionId)) {
      grouped.set(msg.sessionId, []);
    }
    grouped.get(msg.sessionId)!.push(msg);
  });

  return Array.from(grouped.entries())
    .map(([sessionId, messages]) => ({
      sessionId,
      messages
    }))
    .sort((a, b) => {
      // 按最后一条消息的时间倒序排列
      const aLastMsg = a.messages[a.messages.length - 1].timestamp;
      const bLastMsg = b.messages[b.messages.length - 1].timestamp;
      const aLastTime = typeof aLastMsg === 'string' 
        ? new Date(aLastMsg).getTime() 
        : aLastMsg.seconds * 1000;
      const bLastTime = typeof bLastMsg === 'string' 
        ? new Date(bLastMsg).getTime() 
        : bLastMsg.seconds * 1000;
      return bLastTime - aLastTime;
    });
});

const selectedSession = computed(() => {
  return groupedSessions.value.find(s => s.sessionId === selectedSessionId.value);
});

function selectSession(sessionId: string) {
  selectedSessionId.value = sessionId;
  loadSessionDetails(sessionId);
}

async function loadSessionDetails(sessionId: string) {
  // 如果缓存中已有，直接使用
  if (messagesCache.has(sessionId)) {
    selectedSessionMessages.value = messagesCache.get(sessionId)!;
    await nextTick();
    scrollToBottom();
    return;
  }

  loadingMessages.value = true;
  try {
    const resp = await getChatHistory(sessionId);
    const messages = resp.data || [];
    // 按时间排序
    messages.sort((a, b) => {
      const aTime = typeof a.timestamp === 'string' 
        ? new Date(a.timestamp).getTime() 
        : a.timestamp.seconds * 1000 + a.timestamp.nanos / 1000000;
      const bTime = typeof b.timestamp === 'string' 
        ? new Date(b.timestamp).getTime() 
        : b.timestamp.seconds * 1000 + b.timestamp.nanos / 1000000;
      return aTime - bTime;
    });
    
    // 存入缓存
    messagesCache.set(sessionId, messages);
    selectedSessionMessages.value = messages;
    
    await nextTick();
    scrollToBottom();
  } catch (err) {
    console.error("加载会话详情失败：", err);
    error("加载会话详情失败：" + err);
  } finally {
    loadingMessages.value = false;
  }
}

function getSessionTitle(session: GroupedSession): string {
  // 使用第一条用户消息作为标题
  const firstUserMsg = session.messages.find(m => m.type === 'USER');
  if (firstUserMsg) {
    const content = firstUserMsg.content.trim();
    return content.length > 50 ? content.substring(0, 50) + '...' : content;
  }
  return '新对话';
}

async function loadSessions() {
  loading.value = true;
  try {
    const resp = await getChatSessions();
    allMessages.value = resp.data || [];
    console.log('Loaded sessions:', allMessages.value);
    // 自动选择第一个会话
    if (groupedSessions.value.length > 0 && !selectedSessionId.value) {
      selectSession(groupedSessions.value[0].sessionId);
    }
  } catch (err) {
    console.error("加载聊天历史失败：", err);
    error("加载失败：" + err);
  } finally {
    loading.value = false;
  }
}

function formatDateShort(timestamp: string | { seconds: number; nanos: number }) {
  const date = typeof timestamp === 'string' 
    ? new Date(timestamp) 
    : new Date(timestamp.seconds * 1000);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const messageDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  
  if (messageDate.getTime() === today.getTime()) {
    return date.toLocaleTimeString("zh-CN", { hour: '2-digit', minute: '2-digit' });
  } else if (messageDate.getTime() === today.getTime() - 86400000) {
    return '昨天';
  } else {
    return date.toLocaleDateString("zh-CN", { month: 'short', day: 'numeric' });
  }
}

function formatTime(timestamp: string | { seconds: number; nanos: number }) {
  const date = typeof timestamp === 'string' 
    ? new Date(timestamp) 
    : new Date(timestamp.seconds * 1000);
  return date.toLocaleTimeString("zh-CN", { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
}

function scrollToBottom() {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
}

async function sendMessage() {
  if (!inputMessage.value.trim() || !selectedSessionId.value || sending.value) return;

  const userMessage = inputMessage.value.trim();
  inputMessage.value = "";
  sending.value = true;
  streamingMessage.value = "";

  try {
    // 添加用户消息到界面（selectedSessionMessages 已经是缓存数组的引用）
    const userMsg: ChatHistoryVo = {
      id: Date.now(),
      userId: 0,
      sessionId: selectedSessionId.value,
      content: userMessage,
      type: "USER",
      timestamp: new Date().toISOString()
    };
    selectedSessionMessages.value.push(userMsg);

    await nextTick();
    scrollToBottom();

    // 添加AI临时消息容器
    const aiMsg: ChatHistoryVo = {
      id: Date.now() + 1,
      userId: 0,
      sessionId: selectedSessionId.value,
      content: "",
      type: "AI",
      timestamp: new Date().toISOString()
    };
    selectedSessionMessages.value.push(aiMsg);

    await nextTick();
    scrollToBottom();

    // 调用流式API
    await chatStream(
      {
        content: userMessage,
        sessionId: selectedSessionId.value,
        useRetrieval: true
      },
      (chunk: string) => {
        // 追加内容
        streamingMessage.value += chunk;
        aiMsg.content = streamingMessage.value;
        nextTick(() => scrollToBottom());
      },
      (returnedSessionId?: string) => {
        // 流式完成
        streamingMessage.value = "";
        sending.value = false;
      }
    );
  } catch (err) {
    console.error("发送消息失败：", err);
    error("发送消息失败：" + err);
    sending.value = false;
    streamingMessage.value = "";
    // 移除失败的消息
    selectedSessionMessages.value = selectedSessionMessages.value.filter(m => m.id !== Date.now() + 1);
  }
}

onMounted(loadSessions);
</script>
