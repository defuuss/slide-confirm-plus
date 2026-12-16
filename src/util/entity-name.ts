import type { SliderName } from "../config/schema";
import type { HomeAssistant, HassEntity } from "../types/home-assistant";

// Earlier HA releases expose a different formatter signature.
export function hasNameSupport(hass?: HomeAssistant) {
	const version = (hass?.config as { version?: unknown } | undefined)?.version;
	if (typeof version !== "string" || typeof hass?.formatEntityName !== "function") return false;
	const [year, month] = version.split(".").map(Number);
	return year > 2026 || (year === 2026 && month >= 4);
}
export function sliderName(
	hass: HomeAssistant | undefined,
	state: HassEntity | undefined,
	name?: SliderName,
): string | undefined {
	if (typeof name === "string" && name) return name;
	if (!state) return undefined;
	if (hasNameSupport(hass) && hass && typeof hass.formatEntityName === "function") {
		try {
			const value: unknown = hass.formatEntityName(state, name || undefined);
			if (typeof value === "string" && value) return value;
		} catch {
			/* The registry may still be loading. */
		}
	}
	return state.attributes.friendly_name;
}
