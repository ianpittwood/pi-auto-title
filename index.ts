import { stripVTControlCharacters } from "node:util";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

function snippet(content: string | readonly { type: string; text?: string }[]): string {
	const raw = typeof content === "string" ? content : content.filter(part => part.type === "text").map(part => part.text).join(" ");
	const clean = stripVTControlCharacters(raw).replace(/[\s\p{Cc}\p{Bidi_Control}]+/gu, " ").trim();
	const chars = Array.from(clean);
	if (chars.length <= 48) return clean;
	const prefix = chars.slice(0, 47).join("");
	return (chars[47] === " " ? prefix : prefix.replace(/ \S*$/, "") || prefix).trimEnd() + "…";
}

export default function autoTitle(pi: ExtensionAPI) {
	pi.on("session_start", (_event, ctx) => {
		if (ctx.mode !== "tui" || pi.getSessionName()) return;
		for (const entry of ctx.sessionManager.getBranch()) {
			if (entry.type !== "message" || entry.message.role !== "user") continue;
			const name = snippet(entry.message.content);
			if (name) {
				pi.setSessionName(name);
				break;
			}
		}
	});

	pi.on("message_start", ({ message }, ctx) => {
		if (message.role !== "user" || ctx.mode !== "tui" || pi.getSessionName()) return;
		const name = snippet(message.content);
		if (name) pi.setSessionName(name);
	});
}
