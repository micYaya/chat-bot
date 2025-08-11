import { ChatMessage } from "../types";

const toBase64 = (file: File) =>
	new Promise<string>((resolve, reject) => {
		const reader = new FileReader();
		reader.onloadend = () => resolve((reader.result as string).split(",")[1]);
		reader.onerror = reject;
		reader.readAsDataURL(file);
	});

export async function generateGeminiReply(apiKey: string, history: ChatMessage[]): Promise<string> {
	const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`;

	const formattedHistory = (
		await Promise.all(
			history.map(async ({ role, text, files }) => {
				const parts: any[] = [];

				// 文本 part（仅在有文本时加入）
				if (text && text.trim()) parts.push({ text });

				// 图片/文件 part（只处理有原始 File 的图片）
				if (files && files.length > 0) {
					const imageParts = await Promise.all(
						files
							.filter((f) => !!f.file && f.type?.startsWith("image/"))
							.map(async (f) => ({
								inlineData: { data: await toBase64(f.file as File), mimeType: f.type }
							}))
					);
					parts.push(...imageParts);
				}

				return { role, parts };
			})
		)
	).filter((c) => Array.isArray(c.parts) && c.parts.length > 0);

	const requestBody = { contents: formattedHistory } as any;

	+(
		// 调试：打印请求体
		(+console.log("发送到 Gemini API 的请求体:", JSON.stringify(requestBody, null, 2)))
	);

	const response = await fetch(url, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify(requestBody)
	});

	if (!response.ok) {
		// 读取返回体中的详细错误
		let detail = response.statusText;
		try {
			const errJson = await response.json();
			detail = errJson?.error?.message || JSON.stringify(errJson);
		} catch {
			try {
				detail = await response.text();
			} catch {}
		}
		throw new Error(`请求失败(${response.status}): ${detail}`);
	}

	const data = await response.json();
	return data.candidates?.[0]?.content?.parts?.[0]?.text || "（无响应）";
}
