import CustomNoteWidth from "src/main";
import {
	WidthUnit,
	UnitConfig,
	UnitRange,
	UNIT_CONFIGS,
	ControlMode,
	PillsPreset,
	DEFAULT_PILLS_PRESETS,
	PILLS_PRESET_COUNT,
	PerNoteMode,
	StatusBarValueDisplay,
	WidthValue,
	VALID_UNITS,
} from "src/utility/config";
import { setLocaleOverride } from "src/i18n/i18n";
import { DEFAULT_PANE_THRESHOLD_PERCENT, normalizePaneThresholdPercent } from "src/utility/responsiveWidth";

/**
 * Legacy keys carried by settings files from older plugin versions. Kept
 * only so `loadSettings()` can migrate them into the current schema without
 * losing type safety.
 */
interface LegacySettings
{
	widthPercentage?: number;
	defaultNoteWidth?: number;
	enableSaveWidthIndividually?: boolean;
	enableYAMLWidth?: boolean;
	enableChangeDefaultNoteWidth?: boolean;
	priorityList?: unknown;
	autoSaveYaml?: boolean;
	enableStatusBarValue?: boolean;
	enableTextInput?: boolean;
}

/**
 * The shape of what `loadData()` returns before migration completes.
 * All fields are optional because older files may omit them.
 */
type LoadedSettings = Partial<CustomNoteWidthSettings> & LegacySettings;

/**
 * Interface representing the settings structure for CustomNoteWidth.
 */
export interface CustomNoteWidthSettings
{
	language: string;
	defaultWidth: number;
	defaultWidthUnit: WidthUnit;
	enableResponsiveWidth: boolean;
	responsiveThresholdPercent: number;
	narrowWidth: number;
	narrowWidthUnit: WidthUnit;
	sliderWidth: number;
	yamlKey: string;
	enableSlider: boolean;
	/** How the width value is displayed next to the slider ('editable' | 'readonly' | 'hidden'). */
	statusBarValueDisplay: StatusBarValueDisplay;
	/** Show the unit selector (%/px/ch) in the status bar. */
	enableStatusBarUnitSelector: boolean;
	enablePerNoteWidth: boolean;
	/** Where per-note widths are stored ('frontmatter', 'local', or 'view-only'). */
	perNoteMode: PerNoteMode;
	/** Local per-note width overrides keyed by file path, used in 'local' mode. */
	localOverrides: Record<string, WidthValue>;
	unitRanges: Record<WidthUnit, UnitRange>;
	enableCodeBlockWidth: boolean;
	codeBlockWidth: number;
	codeBlockWidthUnit: WidthUnit;
	codeBlockWidthModes: { reading: boolean; source: boolean; livePreview: boolean };
	controlMode: ControlMode;
	pillsPresets: PillsPreset[];
}

/**
 * Manages settings functionalities for the CustomNoteWidth plugin.
 */
export default class SettingsManager
{
	settings!: CustomNoteWidthSettings;

	/** Default settings for the plugin. */
	DEFAULT_SETTINGS: CustomNoteWidthSettings = {
		language: "auto",
		defaultWidth: 50,
		defaultWidthUnit: '%',
		enableResponsiveWidth: false,
		responsiveThresholdPercent: DEFAULT_PANE_THRESHOLD_PERCENT,
		narrowWidth: 95,
		narrowWidthUnit: '%',
		sliderWidth: 85,
		yamlKey: "custom-width",
		enableSlider: true,
		statusBarValueDisplay: 'editable',
		enableStatusBarUnitSelector: true,
		enablePerNoteWidth: true,
		perNoteMode: 'frontmatter',
		localOverrides: {},
		unitRanges: {
			'%': { min: 0, max: 100 },
			'px': { min: 100, max: 4000 },
			'ch': { min: 10, max: 200 },
		},
		enableCodeBlockWidth: false,
		codeBlockWidth: 800,
		codeBlockWidthUnit: 'px',
		codeBlockWidthModes: { reading: true, source: true, livePreview: true },
		controlMode: 'slider',
		pillsPresets: [...DEFAULT_PILLS_PRESETS],
	};

	/**
	 * Constructs a new SettingsManager instance.
	 * @param plugin - Reference to the CustomNoteWidth plugin.
	 */
	constructor(private plugin: CustomNoteWidth)
	{
	}

	/**
	 * Retrieves a specific setting from the plugin's settings object.
	 * @param key - The setting key to retrieve.
	 * @returns - Value associated with the specified key.
	 */
	private getSetting<T extends keyof CustomNoteWidthSettings>(key: T): CustomNoteWidthSettings[T]
	{
		const value = this.settings[key];

		if (value === undefined)
		{
			throw new Error(`Invalid setting key: ${key}`);
		}

		return value;
	}

	/**
	 * Retrieves the default width setting.
	 * @returns - The default width percentage.
	 */
	public getDefaultWidth(): number
	{
		return this.getSetting("defaultWidth");
	}

	/**
	 * Retrieves the enable slider setting.
	 * @returns - The enable slider setting value.
	 */
	public getEnableSlider(): boolean
	{
		return this.getSetting("enableSlider");
	}

	/**
	 * Retrieves the YAML key setting.
	 * @returns - The YAML key setting value.
	 */
	public getYAMLKey(): string
	{
		return this.getSetting("yamlKey");
	}

	/** Retrieves the status-bar value display mode. */
	public getStatusBarValueDisplay(): StatusBarValueDisplay
	{
		return this.getSetting("statusBarValueDisplay");
	}

	/** Retrieves whether the status bar shows the unit selector. */
	public getEnableStatusBarUnitSelector(): boolean
	{
		return this.getSetting("enableStatusBarUnitSelector");
	}

	/**
	 * Retrieves the slider width setting.
	 * @returns - The slider width setting value.
	 */
	public getSliderWidth(): number
	{
		return this.getSetting("sliderWidth");
	}

	/**
	 * Retrieves the enable per-note width setting.
	 * @returns - Whether per-note width via YAML is enabled.
	 */
	public getEnablePerNoteWidth(): boolean
	{
		return this.getSetting("enablePerNoteWidth");
	}

	/** Retrieves the per-note storage mode. */
	public getPerNoteMode(): PerNoteMode
	{
		return this.getSetting("perNoteMode");
	}

	/** Retrieves the local overrides map. */
	public getLocalOverrides(): Record<string, WidthValue>
	{
		return this.getSetting("localOverrides");
	}

	/**
	 * Retrieves the default width unit setting.
	 * @returns - The default width unit.
	 */
	public getDefaultWidthUnit(): WidthUnit
	{
		return this.getSetting("defaultWidthUnit");
	}

	/**
	 * Retrieves whether code block width is enabled.
	 * @returns - Whether code block width is enabled.
	 */
	public getEnableCodeBlockWidth(): boolean
	{
		return this.getSetting("enableCodeBlockWidth");
	}

	/**
	 * Retrieves the code block width value.
	 * @returns - The code block width value.
	 */
	public getCodeBlockWidth(): number
	{
		return this.getSetting("codeBlockWidth");
	}

	/**
	 * Retrieves the code block width unit.
	 * @returns - The code block width unit.
	 */
	public getCodeBlockWidthUnit(): WidthUnit
	{
		return this.getSetting("codeBlockWidthUnit");
	}

	/**
	 * Retrieves the code block width mode flags.
	 * @returns - Object with reading, source, livePreview booleans.
	 */
	public getCodeBlockWidthModes(): { reading: boolean; source: boolean; livePreview: boolean }
	{
		return this.getSetting("codeBlockWidthModes");
	}

	/**
	 * Retrieves the language setting.
	 * @returns - The language setting value ("auto", "en", "de").
	 */
	public getLanguage(): string
	{
		return this.getSetting("language");
	}

	/**
	 * Retrieves the control mode setting.
	 * @returns - The control mode ("slider" or "pills").
	 */
	public getControlMode(): ControlMode
	{
		return this.getSetting("controlMode");
	}

	/**
	 * Retrieves the pills presets.
	 * @returns - Array of pills presets.
	 */
	public getPillsPresets(): PillsPreset[]
	{
		return this.getSetting("pillsPresets");
	}

	/**
	 * Returns the effective UnitConfig for a given unit, merging
	 * the hardcoded defaults with the user's custom min/max ranges.
	 * @param unit - The width unit.
	 * @returns The effective UnitConfig.
	 */
	public getUnitConfig(unit: WidthUnit): UnitConfig
	{
		const base = UNIT_CONFIGS[unit];
		const ranges = this.settings.unitRanges?.[unit] ?? { min: base.min, max: base.max };
		return {
			...base,
			min: ranges.min,
			max: ranges.max,
			maxInputLength: Math.max(
				ranges.max.toString().length,
				ranges.min.toString().length,
			),
		};
	}

	/**
	 * Asynchronously loads the settings, migrating from old format if necessary.
	 */
	public async loadSettings(): Promise<void>
	{
		const raw = await this.plugin.loadData() as unknown;
		if (!raw || typeof raw !== 'object')
		{
			this.settings = { ...this.DEFAULT_SETTINGS };
			setLocaleOverride(null);
			return;
		}
		// Strip prototype-pollution vectors: a hand-edited data.json could
		// carry `__proto__`, `constructor` or `prototype` as own keys. JSON.parse
		// treats them as normal properties, but `Object.assign` further down
		// would then modify the target's prototype chain.
		const rawObj = raw as Record<string, unknown>;
		delete rawObj['__proto__'];
		delete rawObj['constructor'];
		delete rawObj['prototype'];
		// A pixel threshold from the early responsive build cannot be converted
		// without a reference window. Keep its widths, but use the new default percentage.
		delete rawObj.responsiveBreakpoint;
		const loaded = rawObj as LoadedSettings;

		// Migrate old settings format (10 settings) to new format (7 settings)
		if ('widthPercentage' in loaded || 'defaultNoteWidth' in loaded || 'enableSaveWidthIndividually' in loaded)
		{
			loaded.defaultWidth = loaded.defaultNoteWidth ?? loaded.widthPercentage ?? 100;
			loaded.enablePerNoteWidth = (loaded.enableSaveWidthIndividually || loaded.enableYAMLWidth) ?? true;
			loaded.defaultWidthUnit = '%';

			// Clean up old keys
			delete loaded.widthPercentage;
			delete loaded.defaultNoteWidth;
			delete loaded.enableSaveWidthIndividually;
			delete loaded.enableYAMLWidth;
			delete loaded.enableChangeDefaultNoteWidth;
			delete loaded.priorityList;
		}

		// Ensure defaultWidthUnit exists (migration from v1.x without units)
		if (!('defaultWidthUnit' in loaded))
		{
			loaded.defaultWidthUnit = '%';
		}

		// Ensure unitRanges exists (migration from versions without custom ranges)
		if (!('unitRanges' in loaded))
		{
			loaded.unitRanges = {
				'%': { min: 0, max: 100 },
				'px': { min: 100, max: 4000 },
				'ch': { min: 10, max: 200 },
			};
		}

		// Ensure code block width settings exist (migration from versions without code block width)
		if (!('enableCodeBlockWidth' in loaded))
		{
			loaded.enableCodeBlockWidth = false;
			loaded.codeBlockWidth = 800;
			loaded.codeBlockWidthUnit = 'px';
		}

		// Ensure code block width modes exist (migration from versions without mode selection)
		if (!('codeBlockWidthModes' in loaded))
		{
			loaded.codeBlockWidthModes = { reading: true, source: true, livePreview: true };
		}

		// Ensure control mode and pills presets exist (migration from versions before pills)
		if (!('controlMode' in loaded))
		{
			loaded.controlMode = 'slider';
		}

		// Migrate autoSaveYaml (old boolean toggle) to the three-way perNoteMode.
		if (!('perNoteMode' in loaded))
		{
			loaded.perNoteMode = (loaded.autoSaveYaml === false) ? 'view-only' : 'frontmatter';
		}
		if ('autoSaveYaml' in loaded)
		{
			delete loaded.autoSaveYaml;
		}

		if (!('localOverrides' in loaded))
		{
			loaded.localOverrides = {};
		}

		// Migrate the legacy value-visibility flag(s) into the three-way
		// `statusBarValueDisplay` enum.
		// - enableStatusBarValue=false             -> 'hidden'
		// - enableSlider=false + enableTextInput=false -> 'hidden'
		//   (legacy combo that meant "no status bar" in 2.3.0; preserve invisibility)
		// - enableTextInput=false                  -> 'readonly'
		// - otherwise                              -> 'editable' (the default)
		if (!('statusBarValueDisplay' in loaded))
		{
			if (loaded.enableStatusBarValue === false)
			{
				loaded.statusBarValueDisplay = 'hidden';
			}
			else if (loaded.enableSlider === false && loaded.enableTextInput === false)
			{
				loaded.statusBarValueDisplay = 'hidden';
			}
			else if (loaded.enableTextInput === false)
			{
				loaded.statusBarValueDisplay = 'readonly';
			}
			else
			{
				loaded.statusBarValueDisplay = 'editable';
			}
		}
		if ('enableTextInput' in loaded)
		{
			delete loaded.enableTextInput;
		}
		if ('enableStatusBarValue' in loaded)
		{
			delete loaded.enableStatusBarValue;
		}

		if (!('enableStatusBarUnitSelector' in loaded))
		{
			loaded.enableStatusBarUnitSelector = true;
		}

		if (!('pillsPresets' in loaded) || !Array.isArray(loaded.pillsPresets) || loaded.pillsPresets.length !== PILLS_PRESET_COUNT)
		{
			loaded.pillsPresets = [...DEFAULT_PILLS_PRESETS];
		}

		this.settings = Object.assign({}, this.DEFAULT_SETTINGS, loaded);

		this.settings.enableResponsiveWidth = loaded.enableResponsiveWidth === true;
		this.settings.responsiveThresholdPercent = normalizePaneThresholdPercent(loaded.responsiveThresholdPercent);
		if (!VALID_UNITS.includes(this.settings.narrowWidthUnit))
		{
			this.settings.narrowWidthUnit = this.DEFAULT_SETTINGS.narrowWidthUnit;
		}
		if (!Number.isFinite(this.settings.narrowWidth))
		{
			this.settings.narrowWidth = this.DEFAULT_SETTINGS.narrowWidth;
		}

		// Apply locale override from saved language setting
		setLocaleOverride(this.settings.language === "auto" ? null : this.settings.language);
	}

	/**
	 * Asynchronously saves the provided settings.
	 * @param settings - The settings to be saved.
	 */
	public async saveSettings(settings: CustomNoteWidthSettings): Promise<void>
	{
		this.settings = settings;
		await this.plugin.saveData(settings);
	}

	/** Stores a per-note width in the local overrides map and persists it. */
	public async setLocalOverride(path: string, wv: WidthValue): Promise<void>
	{
		const updated = { ...this.settings.localOverrides, [path]: wv };
		await this.saveSettings({ ...this.settings, localOverrides: updated });
	}

	/** Removes a per-note width from the local overrides map. */
	public async clearLocalOverride(path: string): Promise<void>
	{
		if (!(path in this.settings.localOverrides)) return;
		const updated = { ...this.settings.localOverrides };
		delete updated[path];
		await this.saveSettings({ ...this.settings, localOverrides: updated });
	}

	/** Moves a local override to a new path (used on rename). */
	public async renameLocalOverride(oldPath: string, newPath: string): Promise<void>
	{
		if (!(oldPath in this.settings.localOverrides)) return;
		const updated = { ...this.settings.localOverrides };
		updated[newPath] = updated[oldPath];
		delete updated[oldPath];
		await this.saveSettings({ ...this.settings, localOverrides: updated });
	}

	/** Clears every local override. Returns the number that were removed. */
	public async clearAllLocalOverrides(): Promise<number>
	{
		const count = Object.keys(this.settings.localOverrides).length;
		if (count === 0) return 0;
		await this.saveSettings({ ...this.settings, localOverrides: {} });
		return count;
	}

}
