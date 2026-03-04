<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center p-4"
        @click.self="handleCancel"
      >
        <!-- 背景遮罩 -->
        <div class="absolute inset-0 bg-black/50 backdrop-blur-sm"></div>

        <!-- 弹窗内容 -->
        <div
          class="relative bg-white rounded-2xl shadow-2xl max-w-md w-full transform transition-all"
          @click.stop
        >
          <!-- 图标区域 -->
          <div v-if="type !== 'loading'" class="pt-8 pb-4 flex justify-center">
            <div
              :class="[
                'w-16 h-16 rounded-full flex items-center justify-center',
                type === 'success' && 'bg-green-100',
                type === 'error' && 'bg-red-100',
                type === 'warning' && 'bg-yellow-100',
                type === 'confirm' && 'bg-blue-100',
                type === 'info' && 'bg-gray-100'
              ]"
            >
              <!-- Success Icon -->
              <svg
                v-if="type === 'success'"
                class="w-8 h-8 text-green-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7" />
              </svg>

              <!-- Error Icon -->
              <svg
                v-else-if="type === 'error'"
                class="w-8 h-8 text-red-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>

              <!-- Warning Icon -->
              <svg
                v-else-if="type === 'warning'"
                class="w-8 h-8 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>

              <!-- Confirm Icon -->
              <svg
                v-else-if="type === 'confirm'"
                class="w-8 h-8 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>

              <!-- Info Icon -->
              <svg
                v-else-if="type === 'info'"
                class="w-8 h-8 text-gray-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>

          <!-- 加载动画 -->
          <div v-if="type === 'loading'" class="pt-8 pb-4 flex justify-center">
            <div class="w-16 h-16 border-4 border-[var(--accent)]/30 border-t-[var(--accent)] rounded-full animate-spin"></div>
          </div>

          <!-- 标题 -->
          <div v-if="title" class="px-8 pb-2">
            <h3 class="text-xl font-bold text-center">{{ title }}</h3>
          </div>

          <!-- 内容 -->
          <div class="px-8 pb-6">
            <p class="text-gray-600 text-center leading-relaxed">{{ message }}</p>
          </div>

          <!-- 按钮区域 -->
          <div v-if="type !== 'loading'" class="px-8 pb-8 flex gap-3">
            <button
              v-if="type === 'confirm'"
              @click="handleCancel"
              class="flex-1 px-4 py-3 rounded-xl border border-gray-300 text-gray-700 hover:bg-gray-50 transition font-medium"
            >
              {{ cancelText }}
            </button>
            <button
              @click="handleConfirm"
              :class="[
                'flex-1 px-4 py-3 rounded-xl text-white transition font-medium',
                type === 'success' && 'bg-green-500 hover:bg-green-600',
                type === 'error' && 'bg-red-500 hover:bg-red-600',
                type === 'warning' && 'bg-yellow-500 hover:bg-yellow-600',
                type === 'confirm' && 'bg-blue-500 hover:bg-blue-600',
                type === 'info' && 'bg-gray-500 hover:bg-gray-600'
              ]"
            >
              {{ confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    type?: 'success' | 'error' | 'warning' | 'confirm' | 'info' | 'loading';
    title?: string;
    message: string;
    confirmText?: string;
    cancelText?: string;
  }>(),
  {
    type: 'info',
    confirmText: '确定',
    cancelText: '取消'
  }
);

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [];
  cancel: [];
}>();

function handleConfirm() {
  emit('confirm');
  emit('update:modelValue', false);
}

function handleCancel() {
  emit('cancel');
  emit('update:modelValue', false);
}
</script>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-active > div > div,
.modal-leave-active > div > div {
  transition: transform 0.2s ease, opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from > div > div,
.modal-leave-to > div > div {
  transform: scale(0.95);
  opacity: 0;
}
</style>
