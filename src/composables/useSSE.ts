import { ref } from "vue";

export function useSSE(url: string) {
  const content = ref("");
  const done = ref(false);

  async function start(payload: any) {
    content.value = "";
    done.value = false;
    const token = localStorage.getItem("access_token");
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }
    
    const res = await fetch(url, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
    });
    const reader = res.body?.getReader();
    const decoder = new TextDecoder();
    if (!reader) return;

    while (true) {
      const { value, done: dr } = await reader.read();
      if (dr) break;
      content.value += decoder.decode(value, { stream: true });
    }
    done.value = true;
  }

  return { content, done, start };
}
