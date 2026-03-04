<script setup lang="ts">
import { ref, onMounted, onBeforeUnmount, watch, nextTick } from "vue";
import mermaid from "mermaid";

const props = defineProps<{ html: string }>();
const selectionMenu = ref({ visible: false, x: 0, y: 0, text: "" });
const contentRef = ref<HTMLElement | null>(null);
const zoomModal = ref({ visible: false, svgContent: "", scale: 1 });

// 初始�?mermaid
mermaid.initialize({
  startOnLoad: false,
  theme: "default",
  securityLevel: "loose",
  fontFamily: "inherit",
});

async function renderMermaid() {
  if (!contentRef.value) return;
  
  await nextTick();
  
  // 查找所�?mermaid 代码块（支持多种可能�?HTML 结构�?
  const mermaidElements = contentRef.value.querySelectorAll(
    "code.language-mermaid, pre > code[class*='language-mermaid'], pre[class*='language-mermaid'] code"
  );
  
  for (let i = 0; i < mermaidElements.length; i++) {
    const element = mermaidElements[i] as HTMLElement;
    const code = element.textContent || "";
    
    // 跳过已经渲染过的
    if (element.getAttribute("data-mermaid-rendered") === "true") continue;
    
    // 跳过空代码块
    if (!code.trim()) continue;
    
    try {
      const id = `mermaid-${Date.now()}-${Math.random().toString(36).substr(2, 9)}-${i}`;
      const { svg } = await mermaid.render(id, code);
      
      // 替换代码块为 SVG
      const wrapper = document.createElement("div");
      wrapper.className = "mermaid-diagram";
      wrapper.innerHTML = svg;
      wrapper.setAttribute("data-svg-content", svg);
      wrapper.style.cursor = "pointer";
      wrapper.title = "点击放大查看";
      
      // 添加点击事件处理
      wrapper.addEventListener("click", () => {
        zoomModal.value = {
          visible: true,
          svgContent: svg,
          scale: 1
        };
      });
      
      const preElement = element.closest("pre");
      if (preElement && preElement.parentNode) {
        preElement.parentNode.replaceChild(wrapper, preElement);
      }
      
      element.setAttribute("data-mermaid-rendered", "true");
    } catch (err) {
      console.error("Mermaid rendering error:", err);
      // 如果渲染失败，显示错误信�?
      const errorDiv = document.createElement("div");
      errorDiv.className = "mermaid-error";
      errorDiv.textContent = `Mermaid 渲染失败: ${err}`;
      
      const preElement = element.closest("pre");
      if (preElement && preElement.parentNode) {
        preElement.parentNode.insertBefore(errorDiv, preElement);
      }
    }
  }
}

function handleSelection() {
  const sel = window.getSelection();
  if (!sel || sel.isCollapsed) {
    selectionMenu.value.visible = false;
    return;
  }
  const range = sel.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  selectionMenu.value = {
    visible: true,
    x: rect.left + rect.width / 2,
    y: rect.top - 8,
    text: sel.toString(),
  };
}

function clearSelection() {
  selectionMenu.value.visible = false;
}

function action(type: "explain" | "summary") {
  const evt = new CustomEvent("ai-select", { detail: { type, text: selectionMenu.value.text } });
  window.dispatchEvent(evt);
  clearSelection();
}

function onMouseUp() {
  setTimeout(handleSelection, 0);
}

function closeZoomModal() {
  zoomModal.value.visible = false;
  zoomModal.value.scale = 1;
}

function zoomIn() {
  zoomModal.value.scale = Math.min(zoomModal.value.scale + 0.25, 3);
}

function zoomOut() {
  zoomModal.value.scale = Math.max(zoomModal.value.scale - 0.25, 0.5);
}

function resetZoom() {
  zoomModal.value.scale = 1;
}

// 监听 html 变化并重新渲�?mermaid
watch(() => props.html, async (newHtml, oldHtml) => {
  // 只有�?HTML 实际改变时才重新渲染
  if (newHtml !== oldHtml) {
    await nextTick();
    await renderMermaid();
  }
}, { immediate: true });

onMounted(() => {
  window.addEventListener("mouseup", onMouseUp);
  window.addEventListener("keyup", onMouseUp);
});

onBeforeUnmount(() => {
  window.removeEventListener("mouseup", onMouseUp);
  window.removeEventListener("keyup", onMouseUp);
});
</script>

<template>
  <div class="relative">
    <!-- Markdown 内容容器 -->
    <div 
      ref="contentRef"
      class="prose prose-sm max-w-none leading-relaxed text-[var(--text)]
             prose-headings:font-bold prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
             prose-p:my-2 prose-p:leading-7
             prose-ul:my-2 prose-ul:pl-6 prose-li:my-1
             prose-ol:my-2 prose-ol:pl-6
             prose-code:bg-gray-100 prose-code:px-2 prose-code:py-1 prose-code:rounded prose-code:text-sm prose-code:text-red-600
             prose-pre:bg-gray-900 prose-pre:text-gray-100 prose-pre:p-4 prose-pre:rounded prose-pre:overflow-x-auto
             prose-blockquote:border-l-4 prose-blockquote:border-[var(--accent)] prose-blockquote:pl-4 prose-blockquote:italic prose-blockquote:my-3
             prose-a:text-[var(--accent)] prose-a:hover:underline
             prose-strong:font-bold
             prose-em:italic
             prose-hr:my-4 prose-hr:border-gray-200
             prose-img:rounded prose-img:max-w-full"
      v-html="html" 
    />
    
    <!-- 文本选择菜单 -->
    <transition name="fade">
      <div
        v-if="selectionMenu.visible"
        class="fixed z-50 -translate-x-1/2 -translate-y-full rounded-full border border-gray-200 bg-white px-2 py-1 shadow-lg backdrop-blur"
        :style="{ left: `${selectionMenu.x}px`, top: `${selectionMenu.y}px` }"
      >
        <div class="flex items-center gap-1 text-sm text-[var(--text)]">
          <button class="px-3 py-1 rounded-full bg-gray-100 hover:bg-gray-200 transition" @click.stop="action('explain')">解释</button>
          <button class="px-3 py-1 rounded-full bg-[var(--accent)] text-white hover:bg-[var(--accent)]/90 transition" @click.stop="action('summary')">总结</button>
        </div>
      </div>
    </transition>

    <!-- 图表放大查看模态框 -->
    <transition name="zoomModal">
      <div
        v-if="zoomModal.visible"
        class="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
        @click="closeZoomModal"
      >
        <div class="relative w-full h-full flex flex-col p-8">
          <!-- 工具�?-->
          <div class="flex items-center justify-between mb-4">
            <div class="flex items-center gap-2 bg-white/90 backdrop-blur rounded-lg px-4 py-2 shadow-lg">
              <button
                @click.stop="zoomOut"
                class="p-2 hover:bg-gray-100 rounded transition"
                title="缩小"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM13 10H7" />
                </svg>
              </button>
              <span class="text-sm font-medium min-w-[60px] text-center">{{ Math.round(zoomModal.scale * 100) }}%</span>
              <button
                @click.stop="zoomIn"
                class="p-2 hover:bg-gray-100 rounded transition"
                title="放大"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0zM10 7v3m0 0v3m0-3h3m-3 0H7" />
                </svg>
              </button>
              <button
                @click.stop="resetZoom"
                class="p-2 hover:bg-gray-100 rounded transition text-sm"
                title="重置"
              >
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>
            <button
              @click.stop="closeZoomModal"
              class="bg-white/90 backdrop-blur p-3 rounded-lg hover:bg-white transition shadow-lg"
              title="关闭"
            >
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <!-- 图表容器 -->
          <div 
            class="flex-1 overflow-auto bg-white/95 backdrop-blur rounded-xl shadow-2xl"
            @click.stop
          >
            <div 
              class="min-w-full min-h-full flex items-center justify-center p-8"
              :style="{ transform: `scale(${zoomModal.scale})`, transformOrigin: 'center', transition: 'transform 0.2s ease' }"
              v-html="zoomModal.svgContent"
            />
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 120ms ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

/* Mermaid 图表样式 */
:deep(.mermaid-diagram) {
  @apply my-4 p-4 bg-white rounded-lg border border-gray-200 overflow-x-auto;
  transition: all 0.2s ease;
}

:deep(.mermaid-diagram:hover) {
  @apply border-[var(--accent)] shadow-md;
}

:deep(.mermaid-diagram svg) {
  @apply max-w-full h-auto;
}

:deep(.mermaid-error) {
  @apply my-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-600 text-sm;
}

/* 放大模态框动画 */
.zoomModal-enter-active,
.zoomModal-leave-active {
  transition: opacity 0.3s ease;
}

.zoomModal-enter-from,
.zoomModal-leave-to {
  opacity: 0;
}
</style>
