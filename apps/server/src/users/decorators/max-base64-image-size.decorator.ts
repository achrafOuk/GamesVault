import {
	registerDecorator,
	type ValidationArguments,
	type ValidationOptions,
} from "class-validator";

/** Decoded byte length, or "skip" when the value is not a base64 image payload. */
function getBase64ImageDecodedLength(value: string): number | "skip" {
	const trimmed = value.trim();
	if (trimmed.startsWith("http://") || trimmed.startsWith("https://")) {
		return "skip";
	}
	const dataIdx = trimmed.indexOf("base64,");
	if (trimmed.startsWith("data:") && dataIdx !== -1) {
		const b64 = trimmed.slice(dataIdx + "base64,".length);
		return Buffer.from(b64, "base64").length;
	}
	// Raw base64 (no data URL): only treat as image payload if it plausibly is one
	if (
		/^[A-Za-z0-9+/=\r\n]+$/.test(trimmed) &&
		trimmed.replace(/\s/g, "").length > 32
	) {
		return Buffer.from(trimmed.replace(/\s/g, ""), "base64").length;
	}
	return "skip";
}

export const DEFAULT_MAX_PROFILE_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MiB

/**
 * Rejects base64 (data URL or raw) image payloads whose decoded size exceeds
 * `maxBytes`. Skips `http(s)` URLs and non-base64 strings.
 */
export function MaxBase64ImageSize(
	maxBytes: number = DEFAULT_MAX_PROFILE_IMAGE_BYTES,
	validationOptions?: ValidationOptions,
) {
	return (object: object, propertyName: string) => {
		registerDecorator({
			name: "maxBase64ImageSize",
			target: object.constructor,
			propertyName,
			constraints: [maxBytes],
			options: validationOptions,
			validator: {
				validate(value: unknown) {
					if (typeof value !== "string" || value.length === 0) {
						return true;
					}
					const len = getBase64ImageDecodedLength(value);
					if (len === "skip") {
						return true;
					}
					return len <= maxBytes;
				},
				defaultMessage(args: ValidationArguments) {
					const [max] = args.constraints as [number];
					const mb = (max / (1024 * 1024)).toString();
					return `Profile image must be at most ${mb}MB after decoding.`;
				},
			},
		});
	};
}
