import { GraphQLError } from "graphql/error";

export function badInput(message: string): never {
    throw new GraphQLError(message, {
        extensions: { code: "BAD_USER_INPUT" },
    });
}

export const CareerProfileUtils = {

    cleanOptionalText(value: string | null | undefined, maxLength: number, label: string): string | null | undefined {
        if (value == null) return value;

        const cleaned = value.trim();
        if (cleaned.length > maxLength) {
            badInput(`${label} must be ${maxLength} characters or fewer.`);
        }

        return cleaned || null;
    },
    cleanStringList(values: string[] | null | undefined, maxItems: number, maxLength: number, label: string): string[] | undefined {
        // Omitted or null means leave the current value alone. Send [] to clear it.
        if (values == null) return undefined;

        if (values.length > maxItems) {
            badInput(`${label} can contain at most ${maxItems} items.`);
        }

        const cleaned = values.map((value) => value.trim()).filter(Boolean);
        if (cleaned.some((value) => value.length > maxLength)) {
            badInput(`Each ${label.toLowerCase()} item must be ${maxLength} characters or fewer.`);
        }

        const unique = new Map<string, string>();
        for (const value of cleaned) {
            const key = value.toLocaleLowerCase();
            if (!unique.has(key)) unique.set(key, value);
        }

        return [...unique.values()];
    }

} 