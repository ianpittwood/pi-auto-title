import { stripVTControlCharacters } from "node:util";
import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";
import { Type } from "typebox";

const toolName = "set_session_title";

function shortTitle(title: string): string {
	const clean = stripVTControlCharacters(title).replace(/[\s\p{Cc}\p{Bidi_Control}]+/gu, " ").trim();
	const chars = Array.from(clean);
	if (chars.length <= 48) return clean;
	const prefix = chars.slice(0, 47).join("");
	return (chars[47] === " " ? prefix : prefix.replace(/ \S*$/, "") || prefix).trimEnd() + "…";
}

export default function autoTitle(pi: ExtensionAPI) {
	pi.registerTool({
		name: toolName,
		label: "Set session title",
		description: "Give this unnamed terminal tab a short topic. Pi adds the directory.",
		parameters: Type.Object({ title: Type.String() }),
		async execute(_id, { title }, _signal, _onUpdate, ctx) {
			let result = "Title unchanged.";
			if (ctx.mode === "tui" && !pi.getSessionName()) {
				const name = shortTitle(title);
				if (!name) throw new Error("Provide a nonempty topic.");
				pi.setSessionName(name);
				result = "Title set.";
			}
			return { content: [{ type: "text", text: result }], details: {} };
		},
	});

	pi.on("before_agent_start", ({ systemPromptOptions }, ctx) => {
		const { selectedTools, promptGuidelines } = systemPromptOptions;
		const index = selectedTools.indexOf(toolName);
		if (index < 0) return;
		if (ctx.mode !== "tui" || pi.getSessionName()) {
			selectedTools.splice(index, 1);
			return;
		}
		promptGuidelines.push(
			"Call set_session_title once with a specific 2–6 word summary of the user's main goal, not their opening words. Omit secrets and the directory. Then continue the requested work without announcing the title.",
		);
	});
}
