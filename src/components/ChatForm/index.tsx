import { useRef, useState, FormEvent, ChangeEvent, useEffect } from "react";
import { useChatStore, createFileItem } from "../../store/chatStore";
import { FileItem } from "../../types";
import FilePreview from "./FilePreview";
import MessageInput from "./MessageInput";

interface ChatFormProps {
	generateBotResponse: (files?: FileItem[]) => Promise<void> | void;
	onScrollToBottom?: () => void;
}

const ChatForm = ({ generateBotResponse, onScrollToBottom }: ChatFormProps) => {
	const inputRef = useRef<HTMLInputElement>(null);
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [inputValue, setInputValue] = useState("");
	const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
	const { appendMessage } = useChatStore();

	const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
		if (e.target.files) {
			const newFiles = Array.from(e.target.files).map(createFileItem);
			setSelectedFiles((prevFiles) => [...prevFiles, ...newFiles]);
		}
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	const removeFile = (index: number) => {
		const fileToRemove = selectedFiles[index];
		if (fileToRemove?.url) URL.revokeObjectURL(fileToRemove.url);
		setSelectedFiles((prevFiles) => prevFiles.filter((_, i) => i !== index));
	};

	useEffect(() => {
		if (!onScrollToBottom) return;
		let raf2 = 0;
		const raf1 = requestAnimationFrame(() => {
			raf2 = requestAnimationFrame(() => {
				onScrollToBottom();
			});
		});
		const t = setTimeout(() => onScrollToBottom(), 300);

		return () => {
			cancelAnimationFrame(raf1);
			if (raf2) cancelAnimationFrame(raf2);
			clearTimeout(t);
		};
	}, [selectedFiles, onScrollToBottom]);

	const handleFormSubmit = (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();
		if (!inputRef.current) return;

		const userMessage = inputValue.trim();
		if (!userMessage && selectedFiles.length === 0) return;

		appendMessage({ role: "user", text: userMessage, files: selectedFiles });
		generateBotResponse(selectedFiles);

		setInputValue("");
		setSelectedFiles([]);
		if (fileInputRef.current) fileInputRef.current.value = "";
	};

	return (
		<div style={styles.container}>
			{selectedFiles.length > 0 && (
				<div style={styles.previewContainer}>
					{selectedFiles.map((item, index) => (
						<FilePreview
							key={item.id}
							item={item}
							index={index}
							onRemove={removeFile}
						/>
					))}
				</div>
			)}
			<MessageInput
				fileInputRef={fileInputRef as React.RefObject<HTMLInputElement>}
				inputRef={inputRef as React.RefObject<HTMLInputElement>}
				inputValue={inputValue}
				setInputValue={setInputValue}
				handleFileChange={handleFileChange}
				selectedFiles={selectedFiles}
				handleFormSubmit={handleFormSubmit}
			/>
		</div>
	);
};

const styles = {
	container: {
		width: "100%"
	},
	previewContainer: {
		marginTop: "10px",
		display: "flex",
		flexWrap: "wrap" as const,
		gap: "8px",
		marginBottom: "10px"
	}
};

export default ChatForm;