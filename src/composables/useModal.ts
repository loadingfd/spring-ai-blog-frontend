import { ref } from 'vue';

interface ModalOptions {
  type?: 'success' | 'error' | 'warning' | 'confirm' | 'info' | 'loading';
  title?: string;
  confirmText?: string;
  cancelText?: string;
}

interface ModalState extends ModalOptions {
  visible: boolean;
  message: string;
  resolve?: (value: boolean) => void;
}

const modalState = ref<ModalState>({
  visible: false,
  message: '',
  type: 'info'
});

export function useModal() {
  const showModal = (message: string, options: ModalOptions = {}): Promise<boolean> => {
    return new Promise((resolve) => {
      modalState.value = {
        visible: true,
        message,
        type: options.type || 'info',
        title: options.title,
        confirmText: options.confirmText,
        cancelText: options.cancelText,
        resolve
      };
    });
  };

  const alert = (message: string, options: Omit<ModalOptions, 'type'> = {}) => {
    return showModal(message, { ...options, type: 'info' });
  };

  const success = (message: string, options: Omit<ModalOptions, 'type'> = {}) => {
    return showModal(message, { ...options, type: 'success' });
  };

  const error = (message: string, options: Omit<ModalOptions, 'type'> = {}) => {
    return showModal(message, { ...options, type: 'error' });
  };

  const warning = (message: string, options: Omit<ModalOptions, 'type'> = {}) => {
    return showModal(message, { ...options, type: 'warning' });
  };

  const confirm = (message: string, options: Omit<ModalOptions, 'type'> = {}) => {
    return showModal(message, { ...options, type: 'confirm' });
  };

  const loading = (message: string = '加载中...', options: Omit<ModalOptions, 'type'> = {}) => {
    showModal(message, { ...options, type: 'loading' });
  };

  const closeModal = (confirmed: boolean = false) => {
    if (modalState.value.resolve) {
      modalState.value.resolve(confirmed);
    }
    modalState.value.visible = false;
  };

  return {
    modalState,
    alert,
    success,
    error,
    warning,
    confirm,
    loading,
    closeModal,
    showModal
  };
}
