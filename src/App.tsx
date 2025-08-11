import { useEffect, useState, useRef } from "react";
import ChatbotIcon from "./components/ChatbotIcon";
import ChatForm from "./components/ChatForm";
import ChatMessage from "./components/ChatMessage";
import { useChatStore } from "./store/chatStore";
import { generateGeminiReply } from "./api/gemini";
import { useScrollManager } from "./hooks/useScrollManager";
import { FileItem } from "./types";

const App = () => {
	const { messages, appendMessage, patchMessage } = useChatStore();
	const [showChatbot, setShowChatbot] = useState(false);
	const [isMobile, setIsMobile] = useState(window.innerWidth <= 520);
	const [footerHeight, setFooterHeight] = useState(100);
	const footerRef = useRef<HTMLDivElement>(null);
	const { containerRef, hasNewMessage, scrollToBottom, ensureBottomIfAtBottom } = useScrollManager([messages]);

	useEffect(() => {
		const handleResize = () => {
			setIsMobile(window.innerWidth <= 520);
		};

		window.addEventListener("resize", handleResize);
		return () => window.removeEventListener("resize", handleResize);
	}, []);

	useEffect(() => {
		const el = footerRef.current;
		if (!el) return;
		const ro = new ResizeObserver((entries) => {
			const rect = entries[0]?.contentRect;
			if (rect) setFooterHeight(Math.ceil(rect.height));
		});
		ro.observe(el);
		return () => ro.disconnect();
	}, []);

	const generateBotResponse = async (files?: FileItem[]) => {
		const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
		if (!apiKey) {
			appendMessage({ role: "model", text: "未配置 API 密钥", isError: true });
			return;
		}

		const thinkingId = appendMessage({ role: "model", text: "正在思考..." });

		try {
			// 获取最新的消息历史（包括刚添加的用户消息）
			const currentMessages = useChatStore.getState().messages;
			const reply = await generateGeminiReply(apiKey, currentMessages);
			patchMessage(thinkingId, { text: reply });
		} catch (error) {
			patchMessage(thinkingId, {
				text: error instanceof Error ? error.message : "请求失败",
				isError: true
			});
		}
	};

	return (
		<div style={{ ...styles.container }}>
			<button
				style={{
					...styles.toggler,
					...(showChatbot && { transform: "rotate(90deg)" }),
					...(isMobile && styles.mobileStyles.toggler)
				}}
				onClick={() => setShowChatbot((prev) => !prev)}
			>
				<span
					style={{ ...styles.toggleSpan, opacity: showChatbot ? 0 : 1 }}
					className="material-symbols-rounded"
				>
					mode_comment
				</span>
				<span
					style={{ ...styles.toggleSpan, opacity: showChatbot ? 1 : 0 }}
					className="material-symbols-rounded"
				>
					close
				</span>
			</button>

			<div
				style={{
					...styles.chatbotPopup,
					...(showChatbot && {
						opacity: 1,
						transform: "scale(1)",
						pointerEvents: "auto"
					}),
					...(isMobile && styles.mobileStyles.chatbotPopup)
				}}
			>
				{/* Chatbot Header */}
				<div style={{ ...styles.chatHeader, ...(isMobile && styles.mobileStyles.chatHeader) }}>
					<div style={styles.headerInfo}>
						<ChatbotIcon isHeader />
						<h2 style={styles.logoText}>Chatbot</h2>
					</div>
					<button
						style={styles.headerButton}
						className="material-symbols-rounded"
						onClick={() => setShowChatbot((prev) => !prev)}
					>
						keyboard_arrow_down
					</button>
				</div>

				{/* Chatbot Body */}
				<div
					ref={containerRef}
					style={{
						...styles.chatBody,
						...(isMobile && styles.mobileStyles.chatBody),
						paddingBottom: footerHeight + 16
					}}
				>
					<div style={{ display: "flex", alignItems: "center" }}>
						<ChatbotIcon />
						<span style={{ padding: 10 }}>你好,请问有什么我可以帮助你的吗？</span>
					</div>

					{/* render the chat history dynamically */}
					{messages.map((chat) => (
						<ChatMessage key={chat.id} chat={chat} />
					))}
				</div>

				{/* 新消息提示 */}
				{hasNewMessage && (
					<div style={styles.newMessageTip} onClick={(e) => scrollToBottom()}>
						有新消息 ↓
					</div>
				)}

				{/* Chatbot Footer */}
				<div ref={footerRef} style={{ ...styles.chatFooter, ...(isMobile && styles.mobileStyles.chatFooter) }}>
					<ChatForm generateBotResponse={generateBotResponse} onScrollToBottom={ensureBottomIfAtBottom} />
				</div>
			</div>
		</div>
	);
};

const styles = {
	container: {
		width: "100%",
		minHeight: "100vh",
		background: "linear-gradient(#F4F0FF, #DACDFF)"
	},
	toggler: {
		position: "fixed" as const,
		bottom: 10,
		right: 35,
		border: "none",
		height: 50,
		width: 50,
		display: "flex",
		cursor: "pointer",
		borderRadius: "50%",
		background: "#6D4FC2",
		alignItems: "center",
		justifyContent: "center",
		transition: "all 0.2s ease"
	},
	toggleSpan: {
		position: "absolute" as const,
		color: "#fff"
	},
	chatbotPopup: {
		position: "fixed" as const,
		opacity: 0,
		pointerEvents: "none" as const,
		bottom: 70,
		right: 35,
		width: 420,
		transform: "scale(0.2)",
		overflow: "hidden",
		background: "#fff",
		borderRadius: 15,
		transformOrigin: "bottom right",
		boxShadow: "0 0 128px rgba(0, 0, 0, 0.1), 0 32px 64px -48px rgba(0, 0, 0, 0.5)"
	},
	chatHeader: {
		display: "flex",
		padding: "10px 22px",
		alignItems: "center",
		justifyContent: "space-between",
		background: "#6D4FC2"
	},
	headerInfo: {
		display: "flex",
		gap: 10,
		alignItems: "center"
	},
	logoText: {
		color: "#fff",
		fontSize: "1.31rem",
		fontWeight: 600
	},
	headerButton: {
		height: 40,
		width: 40,
		border: "none",
		outline: "none",
		color: "#fff",
		cursor: "pointer",
		fontSize: "1.9rem",
		paddingTop: 2,
		borderRadius: "50%",
		marginRight: -10,
		background: "none",
		transition: "0.2s ease",
		":hover": {
			background: "#593bab"
		}
	},
	chatBody: {
		display: "flex",
		flexDirection: "column" as const,
		gap: 20,
		height: 440,
		overflowY: "auto" as const,
		padding: "25px 22px 90px",
		scrollbarWidth: "thin" as const,
		scrollbarColor: "#DDD3F9 transparent"
	},
	newMessageTip: {
		position: "absolute" as const,
		bottom: 80,
		right: 20,
		background: "#6D4FC2",
		color: "#fff",
		padding: "6px 12px",
		borderRadius: 20,
		fontSize: "0.8rem",
		cursor: "pointer",
		zIndex: 100
	},
	chatFooter: {
		position: "absolute" as const,
		bottom: 0,
		width: "100%",
		background: "#fff",
		padding: "8px 16px 10px"
	},
	// 移动端样式
	mobileStyles: {
		toggler: {
			right: 20,
			bottom: 20
		},
		chatbotPopup: {
			right: 0,
			bottom: 0,
			height: "100%",
			borderRadius: 0,
			width: "100%"
		},
		chatHeader: {
			padding: "12px 15px"
		},
		chatBody: {
			height: "calc(90% - 55px)",
			padding: "25px 15px"
		},
		chatFooter: {
			padding: "10px 16px 10px"
		}
	}
};

export default App;
