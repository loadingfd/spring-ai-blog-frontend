<template>
  <ImmersiveLayout :fullWidth="true">
    <CommandPalette ref="commandPaletteRef" />
    
    <!-- 顶部标题栏 -->
    <div class="flex items-center justify-between mb-6 px-6 py-4 rounded-2xl bg-gradient-to-r from-slate-50 to-gray-50 border border-gray-200/50 shadow-sm">
      <div class="flex items-center gap-3">
        <div class="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-slate-600 to-slate-700 shadow-lg">
          <svg class="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
          </svg>
        </div>
        <div>
          <h1 class="text-2xl font-bold text-gray-800">{{ isEditMode ? '编辑文档' : '创建文档' }}</h1>
        </div>
      </div>
      <button
        @click="$router.back()"
        class="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-gray-700 hover:border-slate-300 hover:bg-slate-50 transition-all duration-200 shadow-sm hover:shadow"
      >
        <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        <span>返回</span>
      </button>
    </div>

    <!-- 标题行 -->
    <div class="mb-6 relative group">
      <label class="flex items-center gap-2 text-sm font-medium text-gray-700 mb-3">
        <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
        </svg>
        <span>文档标题</span>
      </label>
      <div class="relative">
        <input
          v-model="form.title"
          type="text"
          placeholder="给你的文档起个响亮的标题..."
          class="w-full rounded-xl border-2 border-gray-200 bg-white px-5 py-3.5 text-lg outline-none focus:border-slate-400 focus:ring-4 focus:ring-slate-100 transition-all shadow-sm hover:shadow"
        />
      </div>
    </div>

    <!-- 左右分屏编辑和预览 - 铺满整个屏幕 -->
    <div class="grid grid-cols-2 gap-0 h-[calc(100vh-260px)] rounded-2xl border border-gray-200 overflow-hidden bg-white shadow-sm">
      <!-- 左侧编辑器 -->
      <div class="flex flex-col border-r border-gray-200 bg-white">
        <!-- 编辑器头部 -->
        <div class="flex items-center justify-between px-6 py-3.5 border-b border-gray-200 bg-gradient-to-r from-slate-50 to-gray-50 flex-shrink-0 h-12">
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
            </svg>
            <span class="font-medium text-sm leading-none text-gray-700">Markdown 编辑器</span>
          </div>
          <div class="flex gap-1">
            <button
              @click="insertMarkdown('# ')"
              title="一级标题"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs font-bold"
            >
              H1
            </button>
            <button
              @click="insertMarkdown('## ')"
              title="二级标题"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs font-bold"
            >
              H2
            </button>
            <button
              @click="insertMarkdown('**粗体**')"
              title="粗体"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs font-bold"
            >
              B
            </button>
            <button
              @click="insertMarkdown('*斜体*')"
              title="斜体"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs italic"
            >
              I
            </button>
            <button
              @click="insertMarkdown('- ')"
              title="列表"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs"
            >
              ≡
            </button>
            <button
              @click="insertMarkdown('```\n\n```')"
              title="代码块"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs font-mono"
            >
              &lt;&gt;
            </button>
            <button
              @click="insertMarkdown('> ')"
              title="引用"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs"
            >
              "
            </button>
            <button
              @click="insertMarkdown('[链接](url)')"
              title="链接"
              class="px-2 py-1 rounded hover:bg-gray-200 transition text-xs"
            >
              🔗
            </button>
          </div>
        </div>
        
        <!-- 编辑器输入框 -->
        <textarea
          ref="editorRef"
          v-model="form.content"
          placeholder="支持 Markdown 格式..."
          class="flex-1 px-6 py-4 outline-none focus:outline-none font-mono text-sm resize-none overflow-auto bg-white"
        />
      </div>

      <!-- 右侧预览 -->
      <div class="flex flex-col overflow-hidden bg-white">
        <div class="px-6 py-3.5 border-b border-gray-200 font-medium text-sm bg-gradient-to-r from-gray-50 to-slate-50 flex-shrink-0 h-12 flex items-center">
          <div class="flex items-center gap-2">
            <svg class="w-4 h-4 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
            <span class="leading-none text-gray-700">实时预览</span>
          </div>
        </div>
        <div class="flex-1 overflow-auto px-6 py-4">
          <InteractiveMarkdown :html="renderedContent" />
        </div>
      </div>
    </div>

    <!-- 操作按钮区域 -->
    <div class="mt-6 flex items-center justify-between px-6 py-4 rounded-2xl bg-gradient-to-r from-slate-50 to-gray-50 border border-gray-200/50 shadow-sm">
      <div class="flex items-center gap-3 text-sm text-gray-600">
        <span>{{ form.content.length }} 字符</span>
      </div>
      <div class="flex gap-3">
        <button
          @click="resetForm"
          class="group flex items-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-5 py-2.5 text-gray-700 font-medium hover:border-slate-300 hover:bg-slate-50 transition-all duration-200 shadow-sm hover:shadow"
        >
          <svg class="w-4 h-4 group-hover:rotate-180 transition-transform duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>重置</span>
        </button>
        <button
          @click="handleSubmit"
          :disabled="submitting"
          class="group flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 px-6 py-2.5 text-white font-medium shadow-lg shadow-emerald-500/30 hover:shadow-xl hover:shadow-emerald-500/40 hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
        >
          <svg v-if="!submitting" class="w-5 h-5 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
          </svg>
          <svg v-else class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>{{ submitting ? "提交中..." : (isEditMode ? "保存更新" : "发布文档") }}</span>
        </button>
      </div>
    </div>
  </ImmersiveLayout>
</template>

<script setup lang="ts">
import { ref, watch, computed, onMounted, onBeforeUnmount } from "vue";
import { useRouter, useRoute } from "vue-router";
import { marked } from "marked";
import { createMdoc, updateMdoc, getMdoc } from "@/api/client";
import { useAuthStore } from "@/stores/auth";
import { useModal } from "@/composables/useModal";
import ImmersiveLayout from "@/components/layout/ImmersiveLayout.vue";
import CommandPalette from "@/components/ai/CommandPalette.vue";
import InteractiveMarkdown from "@/components/markdown/InteractiveMarkdown.vue";

const router = useRouter();
const route = useRoute();
const authStore = useAuthStore();
const editorRef = ref<HTMLTextAreaElement>();
const commandPaletteRef = ref<InstanceType<typeof CommandPalette> | null>(null);
const { alert, success, error } = useModal();

const form = ref({
  id: undefined as number | undefined,
  title: "",
  content: "",
  userId:  undefined as number | undefined
});
const submitting = ref(false);
const loading = ref(false);
const renderedContent = ref("<p></p>");
let debounceTimer: number;

const isEditMode = computed(() => form.value.id !== undefined);

watch(() => form.value.content, async (newContent) => {
  clearTimeout(debounceTimer);
  debounceTimer = window.setTimeout(async () => {
    try {
      const result = await marked.parse(newContent);
      renderedContent.value = typeof result === 'string' ? result : "<p>预览加载失败</p>";
    } catch (err) {
      renderedContent.value = "<p>预览加载失败</p>";
    }
  }, 300);
});

function insertMarkdown(text: string) {
  if (!editorRef.value) return;
  
  const textarea = editorRef.value;
  const start = textarea.selectionStart;
  const end = textarea.selectionEnd;
  const selectedText = form.value.content.substring(start, end);
  
  // 处理多行插入的特殊情况
  if (text.includes('\n')) {
    const textWithContent = text.replace('\n\n', `\n${selectedText}\n`);
    form.value.content = 
      form.value.content.substring(0, start) +
      textWithContent +
      form.value.content.substring(end);
  } else {
    form.value.content =
      form.value.content.substring(0, start) +
      text +
      selectedText +
      form.value.content.substring(end);
  }
  
  // 恢复焦点并调整光标位置
  setTimeout(() => {
    textarea.focus();
    textarea.selectionStart = start + text.length;
    textarea.selectionEnd = start + text.length + selectedText.length;
  }, 0);
}

async function loadDoc() {
  const docId = Number(route.params.id);
  if (!docId) return;
  
  loading.value = true;
  try {
    const resp = await getMdoc(docId);
    const doc = resp.data;
    form.value = {
      id: doc.id,
      title: doc.title,
      content: doc.content,
      userId: doc.userId
    };
  } catch (err) {
    error("加载文档失败：" + err);
    router.back();
  } finally {
    loading.value = false;
  }
}

async function handleSubmit() {
  if (!form.value.title.trim() || !form.value.content.trim()) {
    await alert("请填写标题和内容");
    return;
  }
  
  // 确保 userId 有值
  const userId = form.value.userId ?? authStore.user?.userId;
  if (!userId) {
    error("用户信息缺失，请重新登录");
    return;
  }
  
  submitting.value = true;
  try {
    const submitData = {
      title: form.value.title,
      content: form.value.content,
      userId: userId
    };
    
    if (isEditMode.value) {
      await updateMdoc(form.value.id!, submitData);  // 移除 id 字段
      success("更新成功！");
    } else {
      await createMdoc(submitData);
      success("创建成功！");
    }
    router.push("/docs");
  } catch (err) {
    error((isEditMode.value ? "更新" : "创建") + "失败：" + err);
  } finally {
    submitting.value = false;
  }
}

function resetForm() {
  if (isEditMode.value) {
    loadDoc();
  } else {
    form.value = {
      id: undefined,
      title: "",
      content: "",
      userId: authStore.user?.userId || 0
    };
  }
}

onMounted(() => {
  if (route.params.id) {
    loadDoc();
  }
  window.addEventListener('ai-select', handleAISelect as EventListener);
});

onBeforeUnmount(() => {
  window.removeEventListener('ai-select', handleAISelect as EventListener);
});

function handleAISelect(event: CustomEvent) {
  const { type, text } = event.detail;
  if (commandPaletteRef.value && text) {
    const action = type === 'explain' ? 'explain' : 'summarize';
    commandPaletteRef.value.openWithText(text, action);
  }
}
</script>
