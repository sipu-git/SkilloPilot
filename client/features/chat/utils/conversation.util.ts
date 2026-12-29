export function buildConversationTitle(prompt: string): string {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(prompt.trim())) {
        return "Career chat";
    }

    const source = prompt.replace(/^\s*#+\s*/gm, "")
        .replace(/\*\*/g, "")
        .replace(/\r\n?/g, "\n");
    const lines = source.split("\n")
        .map((line) => line.replace(/^\s*[-*•]\s*/, "").trim())
        .filter(Boolean);

    const roleHeaderIndex = lines.findIndex((line) =>
        /^(about the role|role overview|job title|position)\s*:?\s*$/i.test(line),
    );

    const roleTitle = roleHeaderIndex >= 0
        ? lines[roleHeaderIndex + 1]
        : lines.find((line) => /^(job title|position)\s*:/i.test(line))
            ?.replace(/^(job title|position)\s*:\s*/i, "");

    const flattened = lines.join(" ").replace(/\s+/g, " ").trim();
    const startsWithJobPosting = /^(about the job|about the company|the role is responsible|role overview)\b/i.test(flattened);
    const title = roleTitle || (startsWithJobPosting ? "Job description review" : flattened.split(/[.!?]\s/)[0]) || "Career chat";
    const cleaned = title.replace(/\s+/g, " ").trim();

    return cleaned.length > 56
        ? `${cleaned.slice(0, 53).trimEnd()}...`
        : cleaned;
}
