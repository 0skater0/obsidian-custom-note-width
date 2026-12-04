import CustomNoteWidth from "src/main";
import { DOM_IDENTIFIERS } from "src/utility/constants";
import { WidthUnit, WidthValue } from "src/utility/config";
import { validateWidthValue } from "src/utility/utilities";

/**
 * Manages and updates the UI elements for the CustomNoteWidth plugin.
 */
export default class UIManager
{
	private appliedUnit?: WidthUnit;

	/**
	 * Constructs a new UIManager instance.
	 * @param plugin - Reference to the CustomNoteWidth plugin.
	 */
	constructor(private plugin: CustomNoteWidth)
	{
	}

	/**
	 * Retrieves the slider UI element directly from the DOM.
	 * Uses getElementById for reliable, cache-free lookups.
	 * @returns The slider element or null if not found.
	 */
	public getSliderElement(): HTMLInputElement | null
	{
		return document.getElementById(DOM_IDENTIFIERS.SLIDER) as HTMLInputElement | null;
	}

	/**
	 * Retrieves the text field input UI element directly from the DOM.
	 * Uses getElementById for reliable, cache-free lookups.
	 * @returns The text field input element or null if not found.
	 */
	public getTextFieldElement(): HTMLInputElement | null
	{
		return document.getElementById(DOM_IDENTIFIERS.SLIDER_VALUE) as HTMLInputElement | null;
	}

	/**
	 * Retrieves the unit selector element from the DOM.
	 * @returns The unit selector element or null if not found.
	 */
	public getUnitSelectorElement(): HTMLSelectElement | null
	{
		return document.getElementById(DOM_IDENTIFIERS.UNIT_SELECTOR) as HTMLSelectElement | null;
	}

	/**
	 * Retrieves the pills container element from the DOM.
	 * @returns The pills container or null if not found.
	 */
	public getPillsContainer(): HTMLElement | null
	{
		return document.getElementById(DOM_IDENTIFIERS.PILLS_CONTAINER);
	}

	/**
	 * Marks the pill matching the given width+unit (or the currently applied
	 * width, inferred from DOM/defaults) as active. Removes the active class
	 * from all other pills.
	 * @param wv - Optional explicit width value. When omitted, falls back to
	 *             text-field/slider DOM values, then to default width.
	 */
	public updatePillsActiveState(wv?: WidthValue): void
	{
		const container = this.getPillsContainer();
		if (!container) return;

		const presets = this.plugin.settingsManager.getPillsPresets();

		let currentValue: number;
		let currentUnit: WidthUnit;

		if (wv)
		{
			currentValue = wv.value;
			currentUnit = wv.unit;
		}
		else
		{
			const textField = this.getTextFieldElement();
			const slider = this.getSliderElement();
			currentValue = textField
				? parseInt(textField.value)
				: slider
					? parseInt(slider.value)
					: this.plugin.settingsManager.getDefaultWidth();
			currentUnit = this.getCurrentUnit();
		}

		presets.forEach((preset, index) =>
		{
			const pill = document.getElementById(DOM_IDENTIFIERS.PILL_PREFIX + index);
			if (!pill) return;
			const matches = preset.unit === currentUnit && preset.value === currentValue;
			pill.classList.toggle("is-active", matches);
		});
	}

	/**
	 * Sets the value for both the slider and text field input elements.
	 * @param value - The numeric value to set.
	 */
	public setSliderAndTextField(value: number): void
	{
		const slider = this.getSliderElement();
		const sliderTextField = this.getTextFieldElement();

		if (slider)
		{
			slider.value = value.toString();
		}

		if (sliderTextField)
		{
			sliderTextField.value = value.toString();
		}
	}

	/**
	 * Updates the slider's min, max, and step attributes based on the given unit.
	 * Also updates the text field's min/max if present.
	 * @param unit - The width unit to configure the slider for.
	 */
	public updateSliderRange(unit: WidthUnit): void
	{
		const config = this.plugin.settingsManager.getUnitConfig(unit);
		const slider = this.getSliderElement();
		const textField = this.getTextFieldElement();

		if (slider)
		{
			slider.min = config.min.toString();
			slider.max = config.max.toString();
			slider.step = config.step.toString();
		}

		if (textField)
		{
			textField.min = config.min.toString();
			textField.max = config.max.toString();
		}
	}

	/**
	 * Sets the unit selector dropdown to the given unit.
	 * @param unit - The unit to select.
	 */
	public setUnitSelector(unit: WidthUnit): void
	{
		this.appliedUnit = unit;
		const selector = this.getUnitSelectorElement();
		if (selector)
		{
			selector.value = unit;
		}
	}

	/**
	 * Gets the currently selected unit from the unit selector.
	 * Falls back to the applied unit when the selector is hidden.
	 * @returns The currently selected WidthUnit.
	 */
	public getCurrentUnit(): WidthUnit
	{
		const selector = this.getUnitSelectorElement();
		if (selector)
		{
			return selector.value as WidthUnit;
		}
		return this.appliedUnit ?? this.plugin.settingsManager.getDefaultWidthUnit();
	}

	/**
	 * Updates the UI directly to apply changes made in the settings tab.
	 * Rebuilds DOM elements and applies the default width from settings.
	 * Per-note width is re-applied on the next active-leaf-change or layout-change.
	 */
	public updateUI(): void
	{
		this.plugin.wrapperManager.removeWrapper();
		this.plugin.statusBarManager.removeStatusBarItem();
		this.plugin.wrapperManager.createWrapper();
		this.plugin.statusBarManager.setWrapper(this.plugin.wrapperManager.getWrapper());
		this.plugin.uiElementCreator.createUIElements();

		// Apply the default width as a baseline (relevant when no markdown view
		// is active, or when the resolved per-note width falls back to it).
		const defaultUnit = this.plugin.settingsManager.getDefaultWidthUnit();
		const unitConfig = this.plugin.settingsManager.getUnitConfig(defaultUnit);
		const defaultWv = validateWidthValue({
			value: this.plugin.settingsManager.getDefaultWidth(),
			unit: defaultUnit,
		}, unitConfig);
		this.plugin.noteWidthManager.updateNoteWidthEditorStyle(defaultWv);

		// Re-apply per-note width for the active leaf so the slider and text
		// element reflect the current note instead of the default. Without this,
		// changing a status-bar setting resets the visible width until the next
		// layout-change fires.
		this.plugin.noteWidthManager.refreshPaneWidths();
	}
}
