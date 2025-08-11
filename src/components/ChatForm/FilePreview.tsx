import { FileItem } from "../../types";

interface FilePreviewProps {
	item: FileItem;
	index: number;
	onRemove: (index: number) => void;
}

const FilePreview = ({ item, index, onRemove }: FilePreviewProps) => {
	return (
		<div style={styles.fileItem}>
			{item.type.startsWith("image/") ? (
				<img
					src={item.url}
					alt={item.name}
					style={styles.previewImage}
					onClick={() => openImage(item.url)}
				/>
			) : (
				<div style={styles.fileIcon}>📄</div>
			)}
			<span style={styles.fileName}>{item.name}</span>
			<button onClick={() => onRemove(index)} style={styles.removeButton}>×</button>
		</div>
	);
};

const styles = {
	fileItem: {
		display: "flex",
		alignItems: "center",
		padding: "8px",
		background: "#f5f5f5",
		borderRadius: "4px",
		position: "relative" as const
	},
	previewImage: {
		width: 40,
		height: 40,
		objectFit: "cover" as const,
		borderRadius: 4,
		cursor: "pointer"
	},
	fileIcon: {
		width: 40,
		height: 40,
		display: "flex",
		alignItems: "center",
		justifyContent: "center",
		fontSize: "1.5rem"
	},
	fileName: {
		marginLeft: "8px",
		marginRight: "8px",
		fontSize: "0.9rem"
	},
	removeButton: {
		position: "absolute" as const,
		right: 0,
		top: 0,
		border: "none",
		background: "none",
		cursor: "pointer",
		fontSize: "1.2rem",
		padding: "2px 6px"
	}
};

function openImage(url?: string) {
	if (!url) return;
	const w = window.open("");
	if (w) {
		w.document.write(
			`<html><head><title>图片预览</title></head><body style=\"margin:0;display:flex;align-items:center;justify-content:center;background:#000;\"><img src=\"${url}\" style=\"max-width:100%;max-height:100vh;object-fit:contain;\" alt=\"preview\"/></body></html>`
		);
		w.document.close();
	}
}

export default FilePreview;