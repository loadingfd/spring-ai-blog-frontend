<template>
  <Modal
    v-model="modalState.visible"
    :type="modalState.type"
    :title="modalState.title"
    :message="modalState.message"
    :confirm-text="modalState.confirmText"
    :cancel-text="modalState.cancelText"
    @confirm="handleConfirm"
    @cancel="handleCancel"
  />
</template>

<script setup lang="ts">
import { useModal } from '@/composables/useModal';
import Modal from './Modal.vue';

const { modalState, closeModal } = useModal();

function handleConfirm() {
  closeModal(true);
}

function handleCancel() {
  closeModal(false);
}
</script>
