<template>
  <ImmersiveLayout>
    <CommandPalette />
    <section class="space-y-8">
      <div class="text-center space-y-4">
        <h1 class="text-5xl font-bold bg-gradient-to-r from-[var(--accent)] to-[var(--accent-2)] bg-clip-text text-transparent">
          RAG 智能博客平台
        </h1>
        <p class="text-xl text-[var(--muted)]">基于检索增强生成的现代化博客系统</p>
      </div>

      <div class="flex justify-center gap-4">
        <button
          @click="$router.push('/docs')"
          class="rounded-xl bg-[var(--accent)] px-6 py-3 text-white hover:bg-[var(--accent)]/90 transition shadow-lg"
        >
          浏览文档
        </button>
        <button
          @click="$router.push('/docs/create')"
          class="rounded-xl border-2 border-[var(--accent)] px-6 py-3 text-[var(--accent)] hover:bg-[var(--accent)]/10 transition"
        >
          创建文档
        </button>
      </div>

      <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mt-12">
        <div class="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div class="text-3xl mb-2">🚀</div>
          <h3 class="text-lg font-semibold mb-2">RAG 检索</h3>
          <p class="text-sm text-[var(--muted)]">基于向量数据库的智能检索，精准定位相关内容</p>
        </div>
        <div class="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div class="text-3xl mb-2">✨</div>
          <h3 class="text-lg font-semibold mb-2">AI 对话</h3>
          <p class="text-sm text-[var(--muted)]">支持多轮对话，CMD+K 即可唤起智能助手</p>
        </div>
        <div class="p-6 rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div class="text-3xl mb-2">📝</div>
          <h3 class="text-lg font-semibold mb-2">Markdown 编辑</h3>
          <p class="text-sm text-[var(--muted)]">流畅的 Markdown 编辑体验，实时预览</p>
        </div>
      </div>
    </section>
  </ImmersiveLayout>
</template>

<script setup lang="ts">
import ImmersiveLayout from "@/components/layout/ImmersiveLayout.vue";
import CommandPalette from "@/components/ai/CommandPalette.vue";
</script>
