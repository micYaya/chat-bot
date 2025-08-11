import ChatbotIcon from "./ChatbotIcon";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeHighlight from "rehype-highlight";
import rehypeSanitize from "rehype-sanitize";
import { FileItem } from "../types";

interface ChatMessageProps {
	chat: {
		role: "user" | "model";
		text: string;
		isError?: boolean;
		files?: FileItem[];
	};
}

const ChatMessage = ({ chat }: ChatMessageProps) => {
	const isBot = chat.role === "model";

	return (
		<div
			style={{
				...styles.message,
				...(isBot ? styles.botMessage : styles.userMessage)
			}}
		>
			{isBot && <ChatbotIcon />}
			<div style={{ ...styles.messageContent, alignItems: isBot ? "flex-start" : "flex-end" }}>
				{/* 文件（图片/非图片）*/}
				{chat.files && chat.files.length > 0 && (
					<div
						style={{
							...styles.filesContainer,
							alignSelf: isBot ? "flex-start" : "flex-end",
							justifyContent: isBot ? "flex-start" : "flex-end"
						}}
					>
						{chat.files.map((f) => (
							<div key={f.id} style={styles.fileItem}>
								{f.type.startsWith("image/") ? (
									<img
										src={f.url}
										alt={f.name}
										style={styles.image}
										onClick={() => openImage(f.url)}
									/>
								) : (
									<div style={styles.fileDisplay}>
										<div style={styles.fileIcon}>📄</div>
										<a
											style={styles.fileName}
											href={f.url}
											target="_blank"
											rel="noopener noreferrer"
										>
											{f.name}
										</a>
									</div>
								)}
							</div>
						))}
					</div>
				)}
				{/* 文本（Markdown 安全渲染）*/}
				{chat.text && (
					<div
						style={{
							...styles.messageText,
							...(isBot ? styles.botMessageText : styles.userMessageText),
							...(chat.isError && styles.errorText)
						}}
					>
						<ReactMarkdown
							remarkPlugins={[remarkGfm]}
							rehypePlugins={[rehypeHighlight, rehypeSanitize]}
							components={{
								ul: ({ node, ...props }) => <ul style={styles.list} {...props} />,
								ol: ({ node, ...props }) => <ol style={styles.list} {...props} />,
								li: ({ node, ...props }) => <li style={styles.listItem} {...props} />,
								p: ({ node, ...props }) => <p style={styles.paragraph} {...props} />,
								h1: ({ node, ...props }) => <h1 style={styles.h1} {...props} />,
								h2: ({ node, ...props }) => <h2 style={styles.h2} {...props} />,
								h3: ({ node, ...props }) => <h3 style={styles.h3} {...props} />,
								h4: ({ node, ...props }) => <h4 style={styles.h4} {...props} />,
								code(props) {
									const { children, className, ...rest } = props as any;
									return (
										<pre style={styles.codeBlock}>
											<code className={className} {...rest}>
												{children}
											</code>
											<button
												style={styles.copyBtn}
												onClick={() => copyToClipboard(String(children))}
											>
												复制
											</button>
										</pre>
									);
								}
							}}
						>
							{chat.text}
						</ReactMarkdown>
					</div>
				)}
			</div>
		</div>
	);
};

function copyToClipboard(text: string) {
	navigator.clipboard?.writeText(text);
}

function openImage(url?: string) {
	if (!url) return;
	const w = window.open("");
	if (w) {
		w.document.write(
			`<style>body{margin:0;background:#000;display:flex;align-items:center;justify-content:center;height:100vh}</style><img src="${url}" style="max-width:100%;max-height:100%"/>`
		);
	}
}

const styles = {
	message: {
		display: "flex",
		gap: 10,
		alignItems: "flex-start"
	},
	botMessage: {
		display: "flex",
		gap: 11,
		alignItems: "flex-start"
	},
	userMessage: {
		flexDirection: "column" as const,
		alignItems: "flex-end"
	},
	messageContent: {
		display: "flex",
		flexDirection: "column" as const,
		gap: 8
	},
	filesContainer: {
		display: "flex",
		flexWrap: "wrap" as const,
		gap: 8,
		maxWidth: "85%"
	},
	fileItem: {
		borderRadius: 8,
		background: "#f6f6f6",
		padding: 6
	},
	image: {
		maxWidth: 200,
		maxHeight: 200,
		borderRadius: 6,
		objectFit: "contain" as const,
		background: "#fff",
		cursor: "zoom-in",
		display: "block"
	},
	fileDisplay: {
		display: "flex",
		alignItems: "center",
		gap: 8
	},
	fileIcon: {
		fontSize: "1.4rem"
	},
	fileName: {
		fontSize: "0.9rem"
	},
	messageText: {
		padding: "10px 12px",
		wordWrap: "break-word" as const,
		whiteSpace: "normal" as const,
		overflowWrap: "anywhere" as const,
		fontSize: "0.95rem",
		lineHeight: "1.6",
		margin: 0,
		wordBreak: "break-word" as const
	},
	list: {
		paddingLeft: 20,
		margin: "6px 0",
		listStylePosition: "outside" as const,
		listStyleType: "disc" as const
	},
	listItem: {
		margin: "4px 0"
	},
	paragraph: {
		margin: "2px 0"
	},
	h1: {
		fontSize: "1.05rem",
		fontWeight: 600,
		margin: "4px 0"
	},
	h2: {
		fontSize: "1rem",
		fontWeight: 600,
		margin: "4px 0"
	},
	h3: {
		fontSize: "0.98rem",
		fontWeight: 600,
		margin: "3px 0"
	},
	h4: {
		fontSize: "0.96rem",
		fontWeight: 600,
		margin: "3px 0"
	},
	heading: {
		margin: "6px 0 4px 0",
		fontWeight: 600
	},
	codeBlock: {
		position: "relative" as const,
		background: "#0b1020",
		color: "#e6edf3",
		padding: "12px",
		borderRadius: 8,
		overflowX: "auto" as const,
		margin: "4px 0"
	},
	copyBtn: {
		position: "absolute" as const,
		top: 6,
		right: 6,
		fontSize: "0.8rem",
		padding: "4px 6px",
		borderRadius: 6,
		border: "1px solid #445",
		background: "#1e2235",
		color: "#c8d1e6",
		cursor: "pointer"
	},
	botMessageText: {
		background: "#F6F2FF",
		borderRadius: "13px 13px 13px 3px",
		maxWidth: "min(600px, 100%)"
	},
	userMessageText: {
		color: "#fff",
		background: "#6D4FC2",
		borderRadius: "13px 13px 3px 13px",
		maxWidth: "min(680px, 100%)"
	},
	errorText: {
		color: "#ff0000"
	}
};

export default ChatMessage;
