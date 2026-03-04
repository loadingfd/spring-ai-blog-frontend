<template>
  <ImmersiveLayout>
    <CommandPalette />
    <section class="space-y-6">
      <div class="flex items-center justify-between">
        <h1 class="text-3xl font-bold">用户管理</h1>
        <button
          @click="showCreateModal = true"
          class="rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:bg-[var(--accent)]/90 transition"
        >
          + 新建用户
        </button>
      </div>

      <div v-if="loading" class="space-y-4">
        <div v-for="i in 3" :key="i" class="animate-pulse rounded-xl border border-gray-200 bg-white p-6">
          <div class="h-6 bg-gray-200 rounded w-1/4 mb-3"></div>
          <div class="h-4 bg-gray-100 rounded w-1/2"></div>
        </div>
      </div>

      <div v-else-if="users.length === 0" class="text-center py-12 text-[var(--muted)]">
        暂无用户
      </div>

      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          v-for="user in users"
          :key="user.id"
          class="rounded-xl border border-gray-200 bg-white p-6 hover:border-[var(--accent)]/50 hover:shadow-lg transition"
        >
          <div class="flex items-start justify-between mb-4">
            <div>
              <h3 class="text-lg font-semibold">{{ user.username }}</h3>
              <p class="text-sm text-[var(--muted)]">{{ user.email }}</p>
            </div>
            <button
              @click="handleDelete(user.id)"
              class="rounded-lg border border-red-200 px-3 py-1 text-sm text-red-600 hover:bg-red-50 transition"
            >
              删除
            </button>
          </div>
          <div class="space-y-1 text-sm text-[var(--muted)]">
            <p v-if="user.fullName">姓名: {{ user.fullName }}</p>
            <p>ID: {{ user.id }}</p>
            <p>创建于: {{ formatDate(user.createdAt) }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 创建用户弹窗 -->
    <teleport to="body">
      <transition name="fade-scale">
        <div
          v-if="showCreateModal"
          class="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur"
          @click.self="showCreateModal = false"
        >
          <div class="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-6 shadow-2xl space-y-4">
            <h2 class="text-xl font-bold">创建新用户</h2>
            
            <div>
              <label class="block text-sm font-medium mb-2">用户名</label>
              <input
                v-model="newUser.username"
                type="text"
                placeholder="输入用户名"
                class="w-full rounded-lg border border-gray-200 px-4 py-2 outline-none focus:border-[var(--accent)] transition"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">邮箱</label>
              <input
                v-model="newUser.email"
                type="email"
                placeholder="输入邮箱"
                class="w-full rounded-lg border border-gray-200 px-4 py-2 outline-none focus:border-[var(--accent)] transition"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">密码</label>
              <input
                v-model="newUser.password"
                type="password"
                placeholder="输入密码"
                class="w-full rounded-lg border border-gray-200 px-4 py-2 outline-none focus:border-[var(--accent)] transition"
              />
            </div>

            <div>
              <label class="block text-sm font-medium mb-2">姓名 (可选)</label>
              <input
                v-model="newUser.fullName"
                type="text"
                placeholder="输入姓名"
                class="w-full rounded-lg border border-gray-200 px-4 py-2 outline-none focus:border-[var(--accent)] transition"
              />
            </div>

            <div class="flex gap-3">
              <button
                @click="handleCreate"
                :disabled="creating"
                class="flex-1 rounded-lg bg-[var(--accent)] px-4 py-2 text-white hover:bg-[var(--accent)]/90 transition disabled:opacity-50"
              >
                {{ creating ? "创建中..." : "创建" }}
              </button>
              <button
                @click="showCreateModal = false"
                class="rounded-lg border border-gray-200 px-4 py-2 hover:border-[var(--accent)]/50 transition"
              >
                取消
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>
  </ImmersiveLayout>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import { listUsers, createUser, deleteUser, type UserVo } from "@/api/client";
import { useModal } from "@/composables/useModal";
import ImmersiveLayout from "@/components/layout/ImmersiveLayout.vue";
import CommandPalette from "@/components/ai/CommandPalette.vue";

const users = ref<UserVo[]>([]);
const loading = ref(true);
const showCreateModal = ref(false);
const creating = ref(false);
const { alert, confirm, success, error } = useModal();
const newUser = ref({
  username: "",
  email: "",
  password: "",
  fullName: ""
});

async function loadUsers() {
  loading.value = true;
  try {
    const resp = await listUsers();
    users.value = resp.data || [];
  } finally {
    loading.value = false;
  }
}

async function handleCreate() {
  if (!newUser.value.username || !newUser.value.email || !newUser.value.password) {
    alert("请填写必填项");
    return;
  }

  creating.value = true;
  try {
    await createUser(newUser.value);
    showCreateModal.value = false;
    newUser.value = { username: "", email: "", password: "", fullName: "" };
    await loadUsers();
    success("创建成功！");
  } catch (err) {
    error("创建失败：" + err);
  } finally {
    creating.value = false;
  }
}

async function handleDelete(id: number) {
  const confirmed = await confirm("确定删除该用户？", { title: "删除确认" });
  if (!confirmed) return;
  try {
    await deleteUser(id);
    await loadUsers();
    success("删除成功！");
  } catch (err) {
    error("删除失败：" + err);
  }
}

function formatDate(timestamp?: { seconds: number; nanos: number }) {
  if (!timestamp) return "未知";
  return new Date(timestamp.seconds * 1000).toLocaleDateString("zh-CN");
}

onMounted(loadUsers);
</script>

<style scoped>
.fade-scale-enter-active,
.fade-scale-leave-active {
  transition: all 180ms ease;
}
.fade-scale-enter-from {
  opacity: 0;
  transform: scale(0.98) translateY(6px);
}
.fade-scale-leave-to {
  opacity: 0;
  transform: scale(0.98) translateY(6px);
}
</style>
