/** The breakpoint is a percentage of the display's available width. */
export const DEFAULT_PANE_THRESHOLD_PERCENT = 60;
export const MIN_PANE_THRESHOLD_PERCENT = 1;
export const MAX_PANE_THRESHOLD_PERCENT = 100;

export function normalizePaneThresholdPercent(value: unknown): number
{
	if (typeof value !== "number" || !Number.isFinite(value)) return DEFAULT_PANE_THRESHOLD_PERCENT;
	return Math.min(MAX_PANE_THRESHOLD_PERCENT, Math.max(MIN_PANE_THRESHOLD_PERCENT, Math.round(value)));
}

/** Hidden/unmeasurable panes fall back to the wide default. */
export function isNarrowPane(paneWidth: number, displayWidth: number, thresholdPercent: number): boolean
{
	return paneWidth > 0 && displayWidth > 0 && paneWidth * 100 < displayWidth * thresholdPercent;
}

/** Use the display of the pane's own window, including for a pop-out. */
export function getDisplayWidth(pane: HTMLElement): number
{
	const screen = pane.ownerDocument.defaultView?.screen;
	return screen && screen.availWidth > 0 ? screen.availWidth : (screen?.width ?? 0);
}
