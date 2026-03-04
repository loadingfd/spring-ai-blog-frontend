import api from "@/utils/http";
import { fetchEventSource } from "@microsoft/fetch-event-source";

export interface ApiResp<T> {
  code: number;
  message: string;
  data: T;
}

export interface LoginReq {
  username: string;
  password?: string;
}

export interface RegisterReq {
  username: string;
  password?: string;
  email: string;
  fullName?: string;
}

export interface LoginResp {
  token: string;
  type: string;
  userId: number;
  username: string;
  email: string;
  fullName: string;
}

export async function login(payload: LoginReq) {
  const { data } = await api.post<ApiResp<LoginResp>>("/auth/login", payload);
  return data;
}

export async function register(payload: RegisterReq) {
  const { data } = await api.post<ApiResp<LoginResp>>("/auth/register", payload);
  return data;
}

export interface TimeStamp {
  seconds: number;
  nanos: number;
}

export interface UserVo {
  id: number;
  username: string;
  email: string;
  fullName?: string;
  createdAt?: TimeStamp;
  updatedAt?: TimeStamp;
}

export interface MDocVo {
  id: number;
  userId: number;
  title: string;
  content: string;
  processed?: boolean;
  createdAt?: TimeStamp;
  updatedAt?: TimeStamp;
}

export interface ChatResp {
  sessionId?: string;
  content: string;
}

export type ExplainResp = ChatResp[];

export async function chatSend(payload: { content: string; sessionId?: string }) {
  const { data } = await api.post<ApiResp<ChatResp>>("/chat", payload);
  return data;
}

export async function explainTopic(payload: { content: string; sessionId?: string; useRetrieval?: boolean }) {
  const { data } = await api.post<ApiResp<ExplainResp> | ExplainResp>("/chat/explain", payload);

  if (Array.isArray(data)) return data;
  if (data && Array.isArray((data as ApiResp<ExplainResp>).data)) {
    return (data as ApiResp<ExplainResp>).data;
  }
  return [] as ExplainResp;
}

export async function explainTopicStream(
  payload: { content: string; sessionId?: string; useRetrieval?: boolean },
  onChunk: (text: string) => void,
  onDone: (sessionId?: string) => void
) {
  const token = localStorage.getItem("access_token");
  let sessionIdFromStream: string | undefined;

  try {
    await fetchEventSource("/api/chat/explain", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && token.trim() ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
      onopen: async (response) => {
        if (!response.ok) {
          throw new Error(`HTTP error ${response.status}`);
        }
      },
      onmessage: (event) => {
        try {
          const json = JSON.parse(event.data);
          if (json.sessionId) sessionIdFromStream = json.sessionId;
          if (json.content !== undefined) onChunk(json.content);
        } catch (e) {
          console.warn("解析 explain SSE 数据失败:", event.data, e);
        }
      },
      onerror: (err) => {
        console.error("Explain SSE error:", err);
        throw err;
      },
      onclose: () => {
        console.log("Explain SSE connection closed");
      },
      openWhenHidden: true,
    });
  } catch (error) {
    console.error("Explain stream error:", error);
  } finally {
    onDone(sessionIdFromStream);
  }
}

export async function chatStream(
  payload: { content: string; sessionId?: string; useRetrieval?: boolean },
  onChunk: (text: string) => void,
  onDone: (sessionId?: string) => void
) {
  const token = localStorage.getItem("access_token");
  console.log("Stream token check:", token ? `Token exists (${token.substring(0, 20)}...)` : "No token found");
  
  let sessionIdFromStream: string | undefined;

  try {
    await fetchEventSource("/api/chat/stream", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && token.trim() ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
      onopen: async (response) => {
        if (response.ok) {
          console.log("SSE connection opened");
        } else if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          // 客户端错误，不重试
          throw new Error(`HTTP error ${response.status}`);
        }
      },
      onmessage: (event) => {
        try {
          const json = JSON.parse(event.data);
          if (json.sessionId) sessionIdFromStream = json.sessionId;
          if (json.content !== undefined) onChunk(json.content);
        } catch (e) {
          console.warn("解析 SSE 数据失败:", event.data, e);
        }
      },
      onerror: (err) => {
        console.error("SSE error:", err);
        throw err; // 抛出错误以停止重试
      },
      onclose: () => {
        console.log("SSE connection closed");
      },
      openWhenHidden: true, // 即使标签页隐藏也保持连接
    });
  } catch (error) {
    console.error("Stream error:", error);
  } finally {
    onDone(sessionIdFromStream);
  }
}

export async function chatSummaryStream(
  docId: number,
  payload: { content: string; sessionId?: string; useRetrieval?: boolean },
  onChunk: (text: string) => void,
  onDone: (sessionId?: string) => void
) {
  const token = localStorage.getItem("access_token");
  console.log("Summary stream token check:", token ? `Token exists (${token.substring(0, 20)}...)` : "No token found");
  
  let sessionIdFromStream: string | undefined;

  try {
    await fetchEventSource(`/api/chat/summary/${docId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        ...(token && token.trim() ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify(payload),
      onopen: async (response) => {
        if (response.ok) {
          console.log("SSE connection opened for summary");
        } else if (response.status >= 400 && response.status < 500 && response.status !== 429) {
          throw new Error(`HTTP error ${response.status}`);
        }
      },
      onmessage: (event) => {
        try {
          const json = JSON.parse(event.data);
          if (json.sessionId) sessionIdFromStream = json.sessionId;
          if (json.content !== undefined) onChunk(json.content);
        } catch (e) {
          console.warn("解析 SSE 数据失败:", event.data, e);
        }
      },
      onerror: (err) => {
        console.error("SSE error:", err);
        throw err;
      },
      onclose: () => {
        console.log("SSE connection closed");
      },
      openWhenHidden: true,
    });
  } catch (error) {
    console.error("Summary stream error:", error);
  } finally {
    onDone(sessionIdFromStream);
  }
}

export async function preprocessRag(id: number) {
  const { data } = await api.post<ApiResp<string>>(`/rag/${id}/preprocess`);
  return data;
}

export async function listUsers() {
  const { data } = await api.get<ApiResp<UserVo[]>>("/users");
  return data;
}

export async function createUser(payload: { username: string; email: string; password: string; fullName?: string }) {
  const { data } = await api.post<ApiResp<UserVo>>("/users", payload);
  return data;
}

export async function getUser(id: number) {
  const { data } = await api.get<ApiResp<UserVo>>(`/users/${id}`);
  return data;
}

export async function updateUser(
  id: number,
  payload: { username: string; email: string; password: string; fullName?: string }
) {
  const { data } = await api.put<ApiResp<UserVo>>(`/users/${id}`, payload);
  return data;
}

export async function deleteUser(id: number) {
  const { data } = await api.delete<ApiResp<string>>(`/users/${id}`);
  return data;
}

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

// 从 localStorage 获取用户 ID
function getUserIdFromToken(): number | null {
  const token = localStorage.getItem('access_token');
  if (!token) return null;
  const decoded = decodeJWT(token);
  if (decoded) {
    const userId = decoded.userId || decoded.sub || decoded.id;
    const numId = typeof userId === 'string' ? parseInt(userId, 10) : userId;
    return Number.isInteger(numId) && numId > 0 ? numId : null;
  }
  return null;
}

export async function listMdocs() {
  const userId = getUserIdFromToken();
  if (!userId) {
    throw new Error('User ID not found in token');
  }
  const { data } = await api.get<ApiResp<MDocVo[]>>(`/mdocs/user/${userId}`);
  return data;
}

export async function createMdoc(payload: { title: string; content: string; userId: number }) {
  const { data } = await api.post<ApiResp<MDocVo>>("/mdocs", payload);
  return data;
}

export async function getMdoc(id: number) {
  const { data } = await api.get<ApiResp<MDocVo>>(`/mdocs/${id}`);
  return data;
}

export async function updateMdoc(id: number, payload: { title: string; content: string; userId: number }) {
  const { data } = await api.put<ApiResp<MDocVo>>(`/mdocs/${id}`, payload);
  return data;
}

export async function deleteMdoc(id: number) {
  const { data } = await api.delete<ApiResp<string>>(`/mdocs/${id}`);
  return data;
}

// ============== 向量库管理 ==============
export interface VectorVo {
  id: string | {
    mostSigBits: number;
    leastSigBits: number;
  };
  content: string;
}

export async function listVectors() {
  const { data } = await api.get<VectorVo[]>("/vectors");
  return data;
}

export async function deleteVector(id: string) {
  await api.delete(`/vectors/${id}`);
}

// ============== 聊天历史 ==============
export interface ChatHistoryVo {
  id: number;
  userId: number;
  sessionId: string;
  content: string;
  type: string;
  timestamp: string | TimeStamp;
}

export async function getChatSessions() {
  const { data } = await api.get<ApiResp<ChatHistoryVo[]>>("/chat/sessions");
  return data;
}

export async function getChatHistory(sessionId: string) {
  const { data } = await api.get<ApiResp<ChatHistoryVo[]>>(`/chat/sessions/${sessionId}`);
  return data;
}
