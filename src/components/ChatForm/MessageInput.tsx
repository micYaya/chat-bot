import { FormEvent, ChangeEvent } from "react";
import { FileItem } from "../../types";

interface MessageInputProps {
	fileInputRef: React.RefObject<HTMLInputElement>;
	inputRef: React.RefObject<HTMLInputElement>;
	inputValue: string;
	setInputValue: (value: string) => void;
	handleFileChange: (e: ChangeEvent<HTMLInputElement>) => void;
	selectedFiles: FileItem[];
	handleFormSubmit: (e: FormEvent<HTMLFormElement>) => void;
}

const MessageInput = ({
	fileInputRef,
	inputRef,
	inputValue,
	setInputValue,
	handleFileChange,
	selectedFiles,
	handleFormSubmit
}: MessageInputProps) => {
	return (
		<form style={styles.form} onSubmit={handleFormSubmit}>
			<input
				type="file"
				ref={fileInputRef}
				multiple
				accept="image/*"
				style={styles.hiddenInput}
				onChange={handleFileChange}
			/>
			<button
				type="button"
				className="material-symbols-rounded"
				style={styles.attachButton}
				onClick={() => fileInputRef.current?.click()}
			>
				attach_file
			</button>
			<input
				ref={inputRef}
				style={styles.input}
				value={inputValue}
				onChange={(e) => setInputValue(e.target.value)}
				placeholder="发送消息..."
				onInput={(e: any) => {
					const el = e.currentTarget;
					el.style.height = "auto";
					el.style.height = Math.min(el.scrollHeight, 160) + "px";
				}}
			/>
			<button
				className="material-symbols-rounded"
				style={{
					...styles.sendButton,
					...((inputValue || selectedFiles.length > 0) && styles.showButton)
				}}
			>
				arrow_upward
			</button>
		</form>
	);
};

const styles = {
	form: {
		display: "flex",
		alignItems: "center",
		background: "#fff",
		borderRadius: 32,
		outline: "1px solid #CCCCE5",
		boxShadow: "0 0 8px rgba(0, 0, 0, 0.06)",
		":focusWithin": {
			outline: "2px solid #6D4FC2"
		}
	},
	hiddenInput: {
		display: "none"
	},
	attachButton: {
		height: 35,
		width: 35,
		border: "none",
		outline: "none",
		background: "none",
		color: "#6D4FC2",
		fontSize: "1.2rem",
		cursor: "pointer",
		paddingLeft: 12
	},
	input: {
		border: "none",
		outline: "none",
		width: "100%",
		background: "none",
		minHeight: 47,
		padding: "0 10px",
		fontSize: "1rem"
	},
	sendButton: {
		height: 35,
		width: 35,
		border: "none",
		outline: "none",
		display: "none",
		cursor: "pointer",
		fontSize: "1.15rem",
		color: "#fff",
		flexShrink: 0,
		marginRight: 6,
		borderRadius: "50%",
		background: "#6D4FC2",
		transition: "0.2s ease",
		":hover": {
			background: "#593bab"
		}
	},
	showButton: {
		display: "block"
	}
};

export default MessageInput;