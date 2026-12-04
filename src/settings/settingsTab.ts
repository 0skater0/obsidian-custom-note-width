import { App, PluginSettingTab, Setting, ToggleComponent, DropdownComponent, Notice } from "obsidian";
import type CustomNoteWidth from "src/main";
import DonationButton from "src/settings/donationButton";
import YamlFrontMatterProcessor from "src/note/yamlFrontMatterProcessor";
import ProgressBarModal from "src/modals/progressBarModal";
import ResetOverridesModal from "src/modals/resetOverridesModal";
import { normalizePaneThresholdPercent, MIN_PANE_THRESHOLD_PERCENT, MAX_PANE_THRESHOLD_PERCENT } from "src/utility/responsiveWidth";
import { validateWidth } from "src/utility/utilities";
import { PLUGIN_NAME } from "src/utility/constants";
import { t, setLocaleOverride, SUPPORTED_LOCALES } from "src/i18n/i18n";
import { WidthUnit, UNIT_CONFIGS, VALID_UNITS, UNIT_ABSOLUTE_BOUNDS, ControlMode, PerNoteMode, PillsPreset, StatusBarValueDisplay, VALID_STATUS_BAR_VALUE_DISPLAYS } from "src/utility/config";

/**
 * Represents the settings tab for the CustomNoteWidth plugin.
 */
export default class CustomNoteWidthSettingTab extends PluginSettingTab
{
	donationButton: DonationButton;
	yamlProcessor: YamlFrontMatterProcessor;

	/**
	 * Constructs a new CustomNoteWidthSettingTab instance.
	 * @param app - The Obsidian application instance.
	 * @param plugin - Reference to the CustomNoteWidth plugin.
	 */
	constructor(app: App, private plugin: CustomNoteWidth)
	{
		super(app, plugin);
		this.donationButton = new DonationButton();
		this.yamlProcessor = new YamlFrontMatterProcessor(app);
	}

	/**
	 * Placeholder for Obsidian 1.13+ declarative settings search integration.
	 * Returns an empty list to preserve 2.4.1 behaviour (settings live inside
	 * `display()`); implementing the declarative API would be a functional
	 * change and is deliberately deferred to a follow-up.
	 * @returns Empty array; individual settings are registered by `display()`.
	 */
	public getSettingDefinitions(): [] {
		return [];
	}

	/**
	 * Re-renders the settings tab without losing the current scroll position.
	 * Obsidian rebuilds containerEl on display() and resets scroll to the top.
	 */
	private redrawKeepingScroll(): void
	{
		const scroller = this.findScrollableAncestor();
		const scroll = scroller?.scrollTop ?? 0;
		this.display();
		if (scroller && scroll > 0)
		{
			window.requestAnimationFrame(() =>
			{
				scroller.scrollTop = scroll;
			});
		}
	}

	/** Finds the ancestor element that actually scrolls the settings tab. */
	private findScrollableAncestor(): HTMLElement | null
	{
		let el: HTMLElement | null = this.containerEl;
		while (el)
		{
			const overflowY = window.getComputedStyle(el).overflowY;
			if ((overflowY === 'auto' || overflowY === 'scroll') && el.scrollHeight > el.clientHeight)
			{
				return el;
			}
			el = el.parentElement;
		}
		return null;
	}

	public display(): void
	{
		let updateTimeout: number;

		// Get the container element for the settings modal.
		const { containerEl } = this;
		containerEl.empty();

		// --- Language Section ---

		new Setting(containerEl)
			.setName(t("settings.language.name"))
			.setDesc(t("settings.language.desc"))
			.addDropdown((dropdown) =>
			{
				for (const loc of SUPPORTED_LOCALES)
				{
					dropdown.addOption(loc.value, loc.value === "auto" ? t("settings.language.auto") : loc.label);
				}
				dropdown.setValue(this.plugin.settingsManager.getLanguage());
				dropdown.onChange(async (value) =>
				{
					setLocaleOverride(value === "auto" ? null : value);
					await this.plugin.settingsManager.saveSettings({
						...this.plugin.settingsManager.settings,
						language: value,
					});
					this.redrawKeepingScroll();
				});
			});

		// --- UI Section ---

		// Toggle to enable the slider
		new Setting(containerEl)
			.setName(t("settings.enable_slider.name"))
			.setDesc(t("settings.enable_slider.desc"))
			.addToggle((cb: ToggleComponent) =>
			{
				cb.setValue(this.plugin.settingsManager.getEnableSlider());
				cb.onChange(async (value: boolean) =>
				{
					await this.plugin.settingsManager.saveSettings({
						...this.plugin.settingsManager.settings,
						enableSlider: value,
					});
					this.plugin.uiManager.updateUI();
					this.redrawKeepingScroll();
				});
			});

		// Control mode (slider vs pills) — only when enabled
		if (this.plugin.settingsManager.getEnableSlider())
		{
			new Setting(containerEl)
				.setName(t("settings.control_mode.name"))
				.setDesc(t("settings.control_mode.desc"))
				.addDropdown((dropdown) =>
				{
					dropdown.addOption("slider", t("settings.control_mode.slider"));
					dropdown.addOption("pills", t("settings.control_mode.pills"));
					dropdown.setValue(this.plugin.settingsManager.getControlMode());
					dropdown.onChange(async (value) =>
					{
						await this.plugin.settingsManager.saveSettings({
							...this.plugin.settingsManager.settings,
							controlMode: value as ControlMode,
						});
						this.plugin.uiManager.updateUI();
						this.redrawKeepingScroll();
					});
				});
		}

		// Pills presets editor
		if (this.plugin.settingsManager.getEnableSlider() && this.plugin.settingsManager.getControlMode() === "pills")
		{
			const presets = this.plugin.settingsManager.getPillsPresets();
			presets.forEach((preset: PillsPreset, index: number) =>
			{
				new Setting(containerEl)
					.setName(t("settings.pill_preset.name", { index: index + 1 }))
					.setDesc(t("settings.pill_preset.desc"))
					.addText((text) =>
					{
						const config = this.plugin.settingsManager.getUnitConfig(preset.unit);
						text
							.setPlaceholder(config.defaultValue.toString())
							.setValue(preset.value.toString())
							.onChange(async (value) =>
							{
								const parsed = parseInt(value);
								if (value === "" || isNaN(parsed)) return;
								const currentPresets = [...this.plugin.settingsManager.getPillsPresets()];
								const unitConfig = this.plugin.settingsManager.getUnitConfig(currentPresets[index].unit);
								let clamped = parsed;
								if (clamped < unitConfig.min) clamped = unitConfig.min;
								if (clamped > unitConfig.max) clamped = unitConfig.max;
								currentPresets[index] = { ...currentPresets[index], value: clamped };
								await this.plugin.settingsManager.saveSettings({
									...this.plugin.settingsManager.settings,
									pillsPresets: currentPresets,
								});
								this.plugin.uiManager.updateUI();
							});
					})
					.addDropdown((dropdown) =>
					{
						for (const unit of VALID_UNITS)
						{
							dropdown.addOption(unit, unit);
						}
						dropdown.setValue(preset.unit);
						dropdown.onChange(async (value) =>
						{
							const newUnit = value as WidthUnit;
							const currentPresets = [...this.plugin.settingsManager.getPillsPresets()];
							const config = this.plugin.settingsManager.getUnitConfig(newUnit);
							let newValue = currentPresets[index].value;
							if (newValue < config.min || newValue > config.max)
							{
								newValue = config.defaultValue;
							}
							currentPresets[index] = { value: newValue, unit: newUnit };
							await this.plugin.settingsManager.saveSettings({
								...this.plugin.settingsManager.settings,
								pillsPresets: currentPresets,
							});
							this.plugin.uiManager.updateUI();
							this.redrawKeepingScroll();
						});
					});
			});
		}

		// Only show this setting if the slider is enabled AND in slider mode
		if (this.plugin.settingsManager.getEnableSlider() && this.plugin.settingsManager.getControlMode() === "slider")
		{
			new Setting(containerEl)
				.setName(t("settings.slider_width.name"))
				.setDesc(t("settings.slider_width.desc"))
				.addText((text) => text
					.setPlaceholder("85")
					.setValue(this.plugin.settingsManager.getSliderWidth().toString())
					.onChange(async (value) =>
					{
						const sliderWidth = parseInt(value);

						if (value === "")
						{
							return;
						}
						else if (isNaN(sliderWidth))
						{
							await this.plugin.settingsManager.saveSettings({
								...this.plugin.settingsManager.settings,
								sliderWidth: this.plugin.settingsManager.DEFAULT_SETTINGS.sliderWidth
							});
							text.setValue(this.plugin.settingsManager.DEFAULT_SETTINGS.sliderWidth.toString());
							const slider = this.plugin.uiManager.getSliderElement();
							if (slider) slider.setCssStyles({ width: `${this.plugin.settingsManager.DEFAULT_SETTINGS.sliderWidth}px` });
						}
						else if (sliderWidth / window.innerWidth > 0.9)
						{
							new Notice(t("notice.slider_too_large"), 5000);
							await this.plugin.settingsManager.saveSettings({
								...this.plugin.settingsManager.settings,
								sliderWidth: this.plugin.settingsManager.DEFAULT_SETTINGS.sliderWidth
							});
							text.setValue(this.plugin.settingsManager.DEFAULT_SETTINGS.sliderWidth.toString());
							const slider = this.plugin.uiManager.getSliderElement();
							if (slider) slider.setCssStyles({ width: `${this.plugin.settingsManager.DEFAULT_SETTINGS.sliderWidth}px` });
						}
						else
						{
							await this.plugin.settingsManager.saveSettings({
								...this.plugin.settingsManager.settings,
								sliderWidth: sliderWidth
							});
							const slider = this.plugin.uiManager.getSliderElement();
							if (slider) slider.setCssStyles({ width: `${sliderWidth}px` });
						}
					})
				);
		}

		// Status-bar value display: editable / readonly / hidden.
		// Always visible so the no-slider fallback can be configured too.
		new Setting(containerEl)
			.setName(t("settings.statusbar_value.name"))
			.setDesc(t("settings.statusbar_value.desc"))
			.addDropdown((dropdown) =>
			{
				for (const mode of VALID_STATUS_BAR_VALUE_DISPLAYS)
				{
					dropdown.addOption(mode, t(`settings.statusbar_value.option.${mode}`));
				}
				dropdown.setValue(this.plugin.settingsManager.getStatusBarValueDisplay());
				dropdown.onChange(async (value) =>
				{
					await this.plugin.settingsManager.saveSettings({
						...this.plugin.settingsManager.settings,
						statusBarValueDisplay: value as StatusBarValueDisplay,
					});
					this.plugin.uiManager.updateUI();
				});
			});

		// Unit selector visibility: only meaningful in slider mode (pills mode has no unit selector).
		if (this.plugin.settingsManager.getEnableSlider() && this.plugin.settingsManager.getControlMode() === "slider")
		{
			new Setting(containerEl)
				.setName(t("settings.enable_statusbar_unit_selector.name"))
				.setDesc(t("settings.enable_statusbar_unit_selector.desc"))
				.addToggle((cb: ToggleComponent) =>
				{
					cb.setValue(this.plugin.settingsManager.getEnableStatusBarUnitSelector());
					cb.onChange(async (value: boolean) =>
					{
						await this.plugin.settingsManager.saveSettings({
							...this.plugin.settingsManager.settings,
							enableStatusBarUnitSelector: value,
						});
						this.plugin.uiManager.updateUI();
					});
				});
		}

		// --- Width Section ---

		const settingsManager = this.plugin.settingsManager;
		const responsive = settingsManager.settings.enableResponsiveWidth;

		new Setting(containerEl)
			.setName(t("settings.responsive_width.name"))
			.setDesc(t("settings.responsive_width.desc"))
			.addToggle((toggle) =>
			{
				toggle.setValue(responsive).onChange(async (enabled) =>
				{
					await settingsManager.saveSettings({ ...settingsManager.settings, enableResponsiveWidth: enabled });
					this.redrawKeepingScroll();
					this.plugin.noteWidthManager.refreshPaneWidths();
				});
			});

		new Setting(containerEl)
			.setName(t("settings.responsive_breakpoint.name"))
			.setDesc(t("settings.responsive_breakpoint.desc", { min: MIN_PANE_THRESHOLD_PERCENT, max: MAX_PANE_THRESHOLD_PERCENT }))
			.addText((text) =>
			{
				text.inputEl.type = "number";
				text.inputEl.min = String(MIN_PANE_THRESHOLD_PERCENT);
				text.inputEl.max = String(MAX_PANE_THRESHOLD_PERCENT);
				text.setValue(String(settingsManager.settings.responsiveThresholdPercent));
				text.inputEl.addEventListener("change", () =>
				{
					const number = text.inputEl.valueAsNumber;
					const breakpoint = Number.isFinite(number)
						? normalizePaneThresholdPercent(number)
						: settingsManager.settings.responsiveThresholdPercent;
					text.setValue(String(breakpoint));
					void settingsManager.saveSettings({ ...settingsManager.settings, responsiveThresholdPercent: breakpoint })
						.then(() => this.plugin.noteWidthManager.refreshPaneWidths());
				});
			});

		if (responsive)
		{
			const { narrowWidthUnit } = settingsManager.settings;
			const narrowRange = settingsManager.getUnitConfig(narrowWidthUnit);
			const narrowWidth = validateWidth(settingsManager.settings.narrowWidth, narrowWidthUnit, narrowRange);
			new Setting(containerEl)
				.setName(t("settings.narrow_width.name"))
				.setDesc(t("settings.narrow_width.desc", { min: narrowRange.min, max: narrowRange.max, unit: narrowWidthUnit }))
				.addText((text) =>
				{
					text.inputEl.type = "number";
					text.inputEl.min = String(narrowRange.min);
					text.inputEl.max = String(narrowRange.max);
					text.setValue(String(narrowWidth));
					text.inputEl.addEventListener("change", () =>
					{
						const number = text.inputEl.valueAsNumber;
						const next = Number.isFinite(number) ? validateWidth(number, narrowWidthUnit, narrowRange) : narrowWidth;
						text.setValue(String(next));
						void settingsManager.saveSettings({ ...settingsManager.settings, narrowWidth: next })
							.then(() => this.plugin.noteWidthManager.refreshPaneWidths());
					});
				})
				.addDropdown((dropdown) =>
				{
					for (const unit of VALID_UNITS) dropdown.addOption(unit, unit);
					dropdown.setValue(narrowWidthUnit).onChange(async (value) =>
					{
						const unit = value as WidthUnit;
						const range = settingsManager.getUnitConfig(unit);
						const current = settingsManager.settings.narrowWidth;
						const next = current < range.min || current > range.max ? range.defaultValue : current;
						await settingsManager.saveSettings({ ...settingsManager.settings, narrowWidthUnit: unit, narrowWidth: next });
						this.plugin.noteWidthManager.refreshPaneWidths();
						this.redrawKeepingScroll();
					});
				});
		}

		const addDefaultWidthUnit = (dropdown: DropdownComponent): void =>
		{
			for (const unit of VALID_UNITS) dropdown.addOption(unit, unit);
			dropdown.setValue(settingsManager.getDefaultWidthUnit());
			dropdown.onChange(async (value) =>
			{
				const unit = value as WidthUnit;
				const config = settingsManager.getUnitConfig(unit);
				const current = settingsManager.getDefaultWidth();
				const next = current < config.min || current > config.max ? config.defaultValue : current;
				await settingsManager.saveSettings({ ...settingsManager.settings, defaultWidthUnit: unit, defaultWidth: next });
				this.plugin.uiManager.updateUI();
				this.redrawKeepingScroll();
			});
		};
		if (!responsive)
		{
			new Setting(containerEl)
				.setName(t("settings.default_width_unit.name"))
				.setDesc(t("settings.default_width_unit.desc"))
				.addDropdown(addDefaultWidthUnit);
		}

		// Default width setting (always visible)
		{
			const unit = this.plugin.settingsManager.getDefaultWidthUnit();
			const config = this.plugin.settingsManager.getUnitConfig(unit);

			const defaultWidthSetting = new Setting(containerEl)
				.setName(t(responsive ? "settings.wide_width.name" : "settings.default_width.name"))
				.setDesc(t("settings.default_width.desc", { unit, min: config.min, max: config.max }))
				.addText((text) =>
				{
					if (responsive)
					{
						text.inputEl.type = "number";
						text.inputEl.min = String(config.min);
						text.inputEl.max = String(config.max);
					}
					else
					{
						text.setPlaceholder(config.defaultValue.toString());
					}
					text
						.setValue(this.plugin.settingsManager.getDefaultWidth().toString())
						.onChange(async (value) =>
						{
							const defaultWidth = parseInt(value);

							if (value === "" || value.trim() === "")
							{
								return;
							}
							else if (isNaN(defaultWidth))
							{
								await this.plugin.settingsManager.saveSettings({
									...this.plugin.settingsManager.settings,
									defaultWidth: config.defaultValue
								});
								text.setValue(config.defaultValue.toString());
							}
							else if (defaultWidth < config.min)
							{
								await this.plugin.settingsManager.saveSettings({
									...this.plugin.settingsManager.settings,
									defaultWidth: config.min
								});
								text.setValue(config.min.toString());
							}
							else if (defaultWidth > config.max)
							{
								await this.plugin.settingsManager.saveSettings({
									...this.plugin.settingsManager.settings,
									defaultWidth: config.max
								});
								text.setValue(config.max.toString());
							}
							else
							{
								await this.plugin.settingsManager.saveSettings({
									...this.plugin.settingsManager.settings,
									defaultWidth: defaultWidth
								});
							}
							if (responsive) this.plugin.noteWidthManager.refreshPaneWidths();
						})
				});
			if (responsive) defaultWidthSetting.addDropdown(addDefaultWidthUnit);
		}

		// --- Range Section ---

		for (const rangeUnit of VALID_UNITS)
		{
			const bounds = UNIT_ABSOLUTE_BOUNDS[rangeUnit];
			const currentRanges = this.plugin.settingsManager.settings.unitRanges[rangeUnit];

			new Setting(containerEl)
				.setName(t("settings.unit_range.name", { unit: rangeUnit }))
				.setDesc(t("settings.unit_range.desc", { unit: rangeUnit, min: bounds.min, max: bounds.max }))
				.addText((text) =>
					text
						.setPlaceholder(UNIT_CONFIGS[rangeUnit].min.toString())
						.setValue(currentRanges.min.toString())
						.onChange(async (value) =>
						{
							let min = parseInt(value);
							if (value === "" || isNaN(min)) return;
							min = Math.max(bounds.min, Math.min(bounds.max, min));
							if (min >= currentRanges.max) min = currentRanges.max - 1;
							const updatedRanges = { ...this.plugin.settingsManager.settings.unitRanges };
							updatedRanges[rangeUnit] = { ...updatedRanges[rangeUnit], min };
							await this.plugin.settingsManager.saveSettings({
								...this.plugin.settingsManager.settings,
								unitRanges: updatedRanges,
							});
							this.plugin.uiManager.updateUI();
						})
				)
				.addText((text) =>
					text
						.setPlaceholder(UNIT_CONFIGS[rangeUnit].max.toString())
						.setValue(currentRanges.max.toString())
						.onChange(async (value) =>
						{
							let max = parseInt(value);
							if (value === "" || isNaN(max)) return;
							max = Math.max(bounds.min, Math.min(bounds.max, max));
							if (max <= currentRanges.min) max = currentRanges.min + 1;
							const updatedRanges = { ...this.plugin.settingsManager.settings.unitRanges };
							updatedRanges[rangeUnit] = { ...updatedRanges[rangeUnit], max };
							await this.plugin.settingsManager.saveSettings({
								...this.plugin.settingsManager.settings,
								unitRanges: updatedRanges,
							});
							this.plugin.uiManager.updateUI();
						})
				);
		}

		// --- Per-Note Section ---

		// Toggle to enable per-note width via YAML frontmatter
		new Setting(containerEl)
			.setName(t("settings.enable_per_note.name"))
			.setDesc(t("settings.enable_per_note.desc"))
			.addToggle((cb: ToggleComponent) =>
			{
				cb.setValue(this.plugin.settingsManager.getEnablePerNoteWidth());
				cb.onChange(async (value: boolean) =>
				{
					await this.plugin.settingsManager.saveSettings({
						...this.plugin.settingsManager.settings,
						enablePerNoteWidth: value,
					});
					// Discard any session-only widths so the frontmatter is
					// authoritative again as soon as per-note mode is toggled.
					this.plugin.noteWidthManager.clearAllViewOnlyWidths();
					this.plugin.noteWidthManager.refreshPaneWidths();
					this.redrawKeepingScroll();
				});
			});

		// Only show per-note sub-settings if per-note width is enabled
		if (this.plugin.settingsManager.getEnablePerNoteWidth())
		{
			// Per-note storage mode
			new Setting(containerEl)
				.setName(t("settings.per_note_mode.name"))
				.setDesc(t("settings.per_note_mode.desc"))
				.addDropdown((dropdown) =>
				{
					dropdown.addOption("frontmatter", t("settings.per_note_mode.option.frontmatter"));
					dropdown.addOption("local", t("settings.per_note_mode.option.local"));
					dropdown.addOption("view-only", t("settings.per_note_mode.option.view_only"));
					dropdown.setValue(this.plugin.settingsManager.getPerNoteMode());
					dropdown.onChange(async (value) =>
					{
						await this.plugin.settingsManager.saveSettings({
							...this.plugin.settingsManager.settings,
							perNoteMode: value as PerNoteMode,
						});
						// A mode switch invalidates the previous source of
						// truth. Drop session-only widths so the new mode is
						// visible immediately without a stale value shadowing
						// the frontmatter (or a local override).
						this.plugin.noteWidthManager.clearAllViewOnlyWidths();
						this.plugin.noteWidthManager.refreshPaneWidths();
						this.redrawKeepingScroll();
					});
				});

			// Reset button for local overrides — only relevant in 'local' mode
			if (this.plugin.settingsManager.getPerNoteMode() === 'local')
			{
				new Setting(containerEl)
					.setName(t("settings.reset_local_overrides.name"))
					.setDesc(t("settings.reset_local_overrides.desc"))
					.addButton((btn) =>
					{
						btn.setButtonText(t("settings.reset_local_overrides.button"));
						btn.setWarning();
						btn.onClick(() =>
						{
							const overrides = this.plugin.settingsManager.getLocalOverrides();
							if (Object.keys(overrides).length === 0)
							{
								new Notice(t("notice.local_overrides_empty"));
								return;
							}
							new ResetOverridesModal(this.app, overrides, async (paths) =>
							{
								if (paths.length === 0) return;
								for (const path of paths)
								{
									await this.plugin.settingsManager.clearLocalOverride(path);
								}
								new Notice(t("notice.local_overrides_cleared", { count: paths.length }));
								this.plugin.noteWidthManager.refreshPaneWidths();
							}).open();
						});
					});
			}

			new Setting(containerEl)
				.setName(t("settings.yaml_key.name"))
				.setDesc(t("settings.yaml_key.desc"))
				.addText((text) =>
				{
					text.setPlaceholder(this.plugin.settingsManager.DEFAULT_SETTINGS.yamlKey)
						.setValue(this.plugin.settingsManager.getYAMLKey())
						.onChange(async (value) =>
						{
							// Reset the timer on every change
							if (updateTimeout) window.clearTimeout(updateTimeout);

							updateTimeout = window.setTimeout(() =>
							{
								void (async () =>
								{
									const oldKey = this.plugin.settingsManager.getYAMLKey();

									if (!value || value.trim() === "")
									{
										return;
									}

									// Reject prototype-pollution keys: the YAML key is written
									// into every note's frontmatter object, so `__proto__`
									// or similar names could tamper with the callback's target.
									if (["__proto__", "constructor", "prototype"].includes(value.trim()))
									{
										new Notice(t("notice.yaml_key_forbidden"), 5000);
										text.setValue(oldKey);
										return;
									}

									if (oldKey !== value)
									{
										const progressBarModal = new ProgressBarModal(this.app, t("progress.changing_keys"));
										progressBarModal.display();

										// Call the method to replace old key with new key in all notes
										await this.yamlProcessor.replaceYamlKeyInAllNotes(oldKey, value, progressBarModal);

										progressBarModal.close();
									}

									await this.plugin.settingsManager.saveSettings({
										...this.plugin.settingsManager.settings,
										yamlKey: value
									});
								})();
							}, 1500);
						});
				});
		}

		// --- Code Block Width Section ---

		// Toggle to enable separate code block width
		new Setting(containerEl)
			.setName(t("settings.enable_code_block.name"))
			.setDesc(t("settings.enable_code_block.desc"))
			.addToggle((cb: ToggleComponent) =>
			{
				cb.setValue(this.plugin.settingsManager.getEnableCodeBlockWidth());
				cb.onChange(async (value: boolean) =>
				{
					await this.plugin.settingsManager.saveSettings({
						...this.plugin.settingsManager.settings,
						enableCodeBlockWidth: value,
					});
					this.plugin.noteWidthManager.refreshPaneWidths();
					this.redrawKeepingScroll();
				});
			});

		if (this.plugin.settingsManager.getEnableCodeBlockWidth())
		{
			// Code block width unit selector
			new Setting(containerEl)
				.setName(t("settings.code_block_unit.name"))
				.setDesc(t("settings.code_block_unit.desc"))
				.addDropdown((dropdown) =>
				{
					for (const unit of VALID_UNITS)
					{
						dropdown.addOption(unit, unit);
					}
					dropdown.setValue(this.plugin.settingsManager.getCodeBlockWidthUnit());
					dropdown.onChange(async (value) =>
					{
						const newUnit = value as WidthUnit;
						const config = this.plugin.settingsManager.getUnitConfig(newUnit);
						let currentWidth = this.plugin.settingsManager.getCodeBlockWidth();

						if (currentWidth < config.min || currentWidth > config.max)
						{
							currentWidth = config.defaultValue;
						}

						await this.plugin.settingsManager.saveSettings({
							...this.plugin.settingsManager.settings,
							codeBlockWidthUnit: newUnit,
							codeBlockWidth: currentWidth,
						});
						this.plugin.noteWidthManager.refreshPaneWidths();
						this.redrawKeepingScroll();
					});
				});

			// Code block width value
			{
				const unit = this.plugin.settingsManager.getCodeBlockWidthUnit();
				const config = this.plugin.settingsManager.getUnitConfig(unit);

				new Setting(containerEl)
					.setName(t("settings.code_block_width.name"))
					.setDesc(t("settings.code_block_width.desc", { unit, min: config.min, max: config.max }))
					.addText((text) =>
						text
							.setPlaceholder(config.defaultValue.toString())
							.setValue(this.plugin.settingsManager.getCodeBlockWidth().toString())
							.onChange(async (value) =>
							{
								let width = parseInt(value);

								if (value === "" || value.trim() === "")
								{
									return;
								}
								else if (isNaN(width))
								{
									width = config.defaultValue;
									text.setValue(config.defaultValue.toString());
								}
								else if (width < config.min)
								{
									width = config.min;
									text.setValue(config.min.toString());
								}
								else if (width > config.max)
								{
									width = config.max;
									text.setValue(config.max.toString());
								}

								await this.plugin.settingsManager.saveSettings({
									...this.plugin.settingsManager.settings,
									codeBlockWidth: width,
								});
								this.plugin.noteWidthManager.refreshPaneWidths();
							})
					);
			}

			// Mode toggles
			const modes = this.plugin.settingsManager.getCodeBlockWidthModes();

			new Setting(containerEl)
				.setName(t("settings.reading_mode.name"))
				.setDesc(t("settings.reading_mode.desc"))
				.addToggle((cb: ToggleComponent) =>
				{
					cb.setValue(modes.reading);
					cb.onChange(async (value: boolean) =>
					{
						const updated = { ...this.plugin.settingsManager.settings.codeBlockWidthModes, reading: value };
						await this.plugin.settingsManager.saveSettings({
							...this.plugin.settingsManager.settings,
							codeBlockWidthModes: updated,
						});
						this.plugin.noteWidthManager.refreshPaneWidths();
					});
				});

			new Setting(containerEl)
				.setName(t("settings.source_mode.name"))
				.setDesc(t("settings.source_mode.desc"))
				.addToggle((cb: ToggleComponent) =>
				{
					cb.setValue(modes.source);
					cb.onChange(async (value: boolean) =>
					{
						const updated = { ...this.plugin.settingsManager.settings.codeBlockWidthModes, source: value };
						await this.plugin.settingsManager.saveSettings({
							...this.plugin.settingsManager.settings,
							codeBlockWidthModes: updated,
						});
						this.plugin.noteWidthManager.refreshPaneWidths();
					});
				});

			new Setting(containerEl)
				.setName(t("settings.live_preview.name"))
				.setDesc(t("settings.live_preview.desc"))
				.addToggle((cb: ToggleComponent) =>
				{
					cb.setValue(modes.livePreview);
					cb.onChange(async (value: boolean) =>
					{
						const updated = { ...this.plugin.settingsManager.settings.codeBlockWidthModes, livePreview: value };
						await this.plugin.settingsManager.saveSettings({
							...this.plugin.settingsManager.settings,
							codeBlockWidthModes: updated,
						});
						this.plugin.noteWidthManager.refreshPaneWidths();
					});
				});
		}

		// --- Diagnostics Section ---

		new Setting(containerEl)
			.setName(t("settings.diagnostics.name"))
			.setDesc(t("settings.diagnostics.desc"))
			.addButton((btn) =>
			{
				btn.setButtonText(t("settings.diagnostics.button"));
				btn.onClick(() =>
				{
					void this.plugin.diagnostics.createReportAndReveal();
				});
			});

		// Donation button
		containerEl.appendChild(this.donationButton.createDonationButton(containerEl));

		// Version info
		const versionEl = containerEl.createDiv({ cls: "cnw-version-info" });
		versionEl.setText(`${PLUGIN_NAME} v${this.plugin.manifest.version}`);
	}
}
