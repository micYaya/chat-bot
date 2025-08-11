import { create } from "zustand";
import { ChatMessage, ChatState, FileItem } from "../types";

interface Actions {
	appendMessage: (msg: Omit<ChatMessage, "id" | "timestamp"> & { id?: string }) => string;
	patchMessage: (id: string, patch: Partial<ChatMessage>) => void;
	removeMessage: (id: string) => void;
	clear: () => void;
}

const genId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export const useChatStore = create<ChatState & Actions>((set) => ({
	messages: [],
	isLoading: false,
	error: null,

	appendMessage: (msg) => {
		const id = msg.id ?? genId();
		const newMsg: ChatMessage = {
			id,
			timestamp: Date.now(),
			// 移除默认的 text 字段，因为它会被 msg 中的值覆盖
			...msg
		} as ChatMessage;
		set((s) => ({ messages: [...s.messages, newMsg] }));
		return id;
	},

	patchMessage: (id, patch) => {
		set((s) => ({
			messages: s.messages.map((m) => (m.id === id ? { ...m, ...patch } : m))
		}));
	},

	removeMessage: (id) => {
		set((s) => ({ messages: s.messages.filter((m) => m.id !== id) }));
	},

	clear: () => set({ messages: [], isLoading: false, error: null })
}));

export const createFileItem = (file: File): FileItem => ({
	id: `${file.name}-${file.lastModified}-${Date.now()}`,
	name: file.name,
	type: file.type,
	url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
	file
});
