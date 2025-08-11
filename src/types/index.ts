export interface FileItem {
	id: string;
	name: string;
	type: string;
	url?: string;
	file?: File;
}

export interface ChatMessage {
	id: string;
	role: "user" | "model";
	text: string;
	isError?: boolean;
	files?: FileItem[];
	timestamp: number;
}

export interface ChatState {
	messages: ChatMessage[];
	isLoading: boolean;
	error: string | null;
}

export type Role = "user" | "model";
