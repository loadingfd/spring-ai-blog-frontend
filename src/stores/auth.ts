import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { login as loginApi, register as registerApi, type LoginReq, type RegisterReq, type LoginResp } from '@/api/client';

// 从 JWT token 中解码 payload
function decodeJWT(token: string): any {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch (error) {
    console.error('Failed to decode JWT:', error);
    return null;
  }
}

export const useAuthStore = defineStore('auth', () => {
  const router = useRouter();
  const token = ref<string | null>(localStorage.getItem('access_token'));
  
  // 初始化时尝试从 token 解码用户信息
  const initUser = () => {
    const storedUser = localStorage.getItem('user_info');
    if (storedUser) {
      return JSON.parse(storedUser);
    }
    // 如果没有存储的用户信息，尝试从 token 解码
    const storedToken = localStorage.getItem('access_token');
    if (storedToken) {
      const decoded = decodeJWT(storedToken);
      if (decoded) {
        return {
          userId: decoded.userId || decoded.sub || decoded.id,
          username: decoded.username || decoded.name,
          email: decoded.email,
          fullName: decoded.fullName,
          token: storedToken,
          type: 'Bearer'
        };
      }
    }
    return null;
  };
  
  const user = ref<LoginResp | null>(initUser());

  const isAuthenticated = computed(() => !!token.value);

  function setAuth(data: LoginResp) {
    token.value = data.token;
    
    // 从 token 中解码获取用户信息
    const decoded = decodeJWT(data.token);
    if (decoded) {
      // 合并后端返回的数据和 token 中的数据，优先使用 token 中的 userId
      user.value = {
        ...data,
        userId: decoded.userId || decoded.sub || decoded.id || data.userId,
        username: data.username || decoded.username || decoded.name,
        email: data.email || decoded.email,
        fullName: data.fullName || decoded.fullName
      };
    } else {
      user.value = data;
    }
    
    localStorage.setItem('access_token', data.token);
    localStorage.setItem('user_info', JSON.stringify(user.value));
  }

  function clearAuth() {
    token.value = null;
    user.value = null;
    localStorage.removeItem('access_token');
    localStorage.removeItem('user_info');
    localStorage.removeItem('refresh_token'); 
  }

  async function login(payload: LoginReq) {
    try {
      const resp = await loginApi(payload);
      if (resp.code === 200) {
        setAuth(resp.data);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Login failed:', error);
      throw error;
    }
  }

  async function register(payload: RegisterReq) {
    try {
      const resp = await registerApi(payload);
      if (resp.code === 200) {
        // Automatically login after register or just return success?
        // OpenApi says register returns same data structure as login (token etc)
        setAuth(resp.data);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Register failed:', error);
      throw error;
    }
  }

  function logout() {
    clearAuth();
    router.push('/login');
  }

  return {
    token,
    user,
    isAuthenticated,
    login,
    register,
    logout,
    clearAuth
  };
});
