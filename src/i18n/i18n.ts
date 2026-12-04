/**
 * Internationalization module.
 * Detects Obsidian's display language via moment.locale() and provides
 * translated strings. Supported locales: en, de, en-gb, ru, zh-cn.
 * Supports an explicit locale override via setLocaleOverride().
 */

/**
 * Translation dictionary type — flat key-value map.
 */
interface Translations
{
	[key: string]: string;
}

/**
 * Represents a selectable locale option for the settings UI.
 */
interface LocaleOption
{
	value: string;
	label: string;
}

/** Explicit locale override. When set (non-null), t() uses this instead of moment.locale(). */
let localeOverride: string | null = null;

/**
 * Supported locale options for the language dropdown.
 */
export const SUPPORTED_LOCALES: LocaleOption[] = [
	{ value: "auto", label: "Auto" },
	{ value: "en", label: "English" },
	{ value: "de", label: "Deutsch" },
	{ value: "ru", label: "Русский" },
	{ value: "zh-cn", label: "简体中文" },
];

/**
 * Sets an explicit locale override. Pass null to revert to auto-detection.
 * @param locale - The locale to use, or null for auto-detection.
 */
export function setLocaleOverride(locale: string | null): void
{
	localeOverride = locale;
}

// ============================
// English (default)
// ============================

const en: Translations = {
	// Buttons
	"button.cancel": "Cancel",
	"button.apply": "Apply",

	// Commands
	"command.change_note_width.name": "Change the width of the open note",
	"command.change_note_width.modal_title": "Enter the width for the open note",
	"command.change_default_width.name": "Change the default note width",
	"command.change_default_width.modal_title": "Enter the default note width",
	"command.change_all_width.name": "Change the width for all notes",
	"command.change_all_width.modal_title": "Enter the width for all notes",
	"command.apply_pill_preset.name": "Apply pill preset {{index}}",
	"command.create_diagnostics.name": "Create diagnostics report",

	// Notices
	"notice.slider_too_large": "Slider too large!",
	"notice.local_overrides_cleared": "Removed {{count}} local width override(s).",
	"notice.local_overrides_empty": "No local width overrides to clear.",
	"notice.yaml_key_forbidden": "This YAML key is not allowed.",
	"notice.diagnostics_created": "Diagnostics report copied to the clipboard and saved to the plugin folder. Attach it to your GitHub issue.",
	"notice.diagnostics_failed": "Could not write the diagnostics report. Check the developer console for details.",
	"modal.reset_overrides.title": "Reset local width overrides",
	"modal.reset_overrides.desc": "{{count}} note(s) have a locally stored width. Pick which ones to remove.",
	"modal.reset_overrides.search_placeholder": "Filter by path…",
	"modal.reset_overrides.select_all": "Select all",
	"modal.reset_overrides.empty_filter": "No matches.",
	"modal.reset_overrides.remove": "Remove {{count}}",

	// Progress modals
	"progress.changing_keys": "Changing all YAML-Frontmatter keys...",
	"progress.changing_values": "Changing the value for all YAML-Frontmatter's...",

	// Settings — Language
	"settings.language.name": "Language",
	"settings.language.auto": "Auto",
	"settings.language.desc": "Choose the plugin language. 'Auto' uses Obsidian's language.",

	// Settings — UI
	"settings.enable_slider.name": "Enable slider",
	"settings.enable_slider.desc": "Toggle to enable/disable the slider.",
	"settings.slider_width.name": "Slider width",
	"settings.slider_width.desc": "Change the width of the slider.",
	"settings.statusbar_value.name": "Value display in status bar",
	"settings.statusbar_value.desc": "How the current width is shown next to the slider.",
	"settings.statusbar_value.option.editable": "Editable (input field)",
	"settings.statusbar_value.option.readonly": "Read-only (plain text)",
	"settings.statusbar_value.option.hidden": "Hidden (slider only)",
	"settings.enable_statusbar_unit_selector.name": "Show unit selector in status bar",
	"settings.enable_statusbar_unit_selector.desc": "Show the unit dropdown (%, px, ch) next to the slider. Turn off to keep the unit fixed.",
	"settings.control_mode.name": "Control mode",
	"settings.control_mode.desc": "Choose between the classic slider or preset pills for quick width switching.",
	"settings.control_mode.slider": "Slider",
	"settings.control_mode.pills": "Pills",
	"settings.pill_preset.name": "Preset {{index}}",
	"settings.pill_preset.desc": "Width value and unit for this preset pill.",

	// Settings — Width
	"settings.default_width_unit.name": "Default width unit",
	"settings.default_width_unit.desc": "Choose the unit for the default width (%, px, or ch).",
	"settings.default_width.name": "Default width",
	"settings.default_width.desc": "Set the default width ({{unit}}) for notes without a per-note width. Range: {{min}}\u2013{{max}}",

	// Settings — Responsive width
	"settings.responsive_width.name": "Responsive note width",
	"settings.responsive_width.desc": "Use a separate default width in narrow panes. Per-note widths still take precedence.",
	"settings.responsive_breakpoint.name": "Narrow pane threshold (%)",
	"settings.responsive_breakpoint.desc": "Applies when responsive width is enabled. Use the narrow default below this share of the current display’s available width ({{min}}–{{max}}%).",
	"settings.narrow_width.name": "Narrow pane width",
	"settings.narrow_width.desc": "Default width for narrow panes. Range: {{min}}–{{max}} {{unit}}.",
	"settings.wide_width.name": "Wide pane width",

	// Settings — Range
	"settings.unit_range.name": "{{unit}} range",
	"settings.unit_range.desc": "Min and max for {{unit}} unit (absolute bounds: {{min}}\u2013{{max}}).",

	// Settings — Per-Note
	"settings.enable_per_note.name": "Enable per-note width",
	"settings.enable_per_note.desc": "When on, notes can have their own width instead of using the global default.",
	"settings.per_note_mode.name": "Where per-note width is stored",
	"settings.per_note_mode.desc": "Choose where per-note widths live. 'Frontmatter' writes them into the note itself. 'Locally' saves them per note inside the plugin without touching the file. 'View only' keeps the change until the note is closed, then discards it.",
	"settings.per_note_mode.option.frontmatter": "Frontmatter",
	"settings.per_note_mode.option.local": "Locally",
	"settings.per_note_mode.option.view_only": "View only",
	"settings.reset_local_overrides.name": "Reset local width overrides",
	"settings.reset_local_overrides.desc": "Remove every per-note width you have stored locally.",
	"settings.reset_local_overrides.button": "Reset",
	"settings.yaml_key.name": "YAML front matter key",
	"settings.yaml_key.desc": "Frontmatter key used to store the per-note width.",

	// Settings — Code Block
	"settings.enable_code_block.name": "Enable code block width",
	"settings.enable_code_block.desc": "Control the width of code blocks independently from the editor width.",
	"settings.code_block_unit.name": "Code block width unit",
	"settings.code_block_unit.desc": "Choose the unit for code block width (%, px, or ch).",
	"settings.code_block_width.name": "Code block width",
	"settings.code_block_width.desc": "Set the width ({{unit}}) for code blocks. Range: {{min}}\u2013{{max}}",
	"settings.reading_mode.name": "Reading mode",
	"settings.reading_mode.desc": "Apply code block width in reading/preview mode.",
	"settings.source_mode.name": "Source mode",
	"settings.source_mode.desc": "Apply code block width in source/edit mode.",
	"settings.live_preview.name": "Live preview mode",
	"settings.live_preview.desc": "Apply code block width in live preview mode.",

	// Settings — Diagnostics
	"settings.diagnostics.name": "Diagnostics",
	"settings.diagnostics.desc": "Create an anonymised diagnostics report to attach to a bug report on GitHub. It never includes note contents, file names, or vault paths.",
	"settings.diagnostics.button": "Create diagnostics report",

	// Plugin info
	"plugin.loaded": "{{name}} v{{version}} loaded!",
	"plugin.unloaded": "{{name}} v{{version}} unloaded!",
};

// ============================
// German
// ============================

const de: Translations = {
	// Buttons
	"button.cancel": "Abbrechen",
	"button.apply": "Anwenden",

	// Commands
	"command.change_note_width.name": "Breite der ge\u00F6ffneten Notiz \u00E4ndern",
	"command.change_note_width.modal_title": "Breite f\u00FCr die ge\u00F6ffnete Notiz eingeben",
	"command.change_default_width.name": "Standard-Notizbreite \u00E4ndern",
	"command.change_default_width.modal_title": "Standard-Notizbreite eingeben",
	"command.change_all_width.name": "Breite f\u00FCr alle Notizen \u00E4ndern",
	"command.change_all_width.modal_title": "Breite f\u00FCr alle Notizen eingeben",
	"command.apply_pill_preset.name": "Pill-Voreinstellung {{index}} anwenden",
	"command.create_diagnostics.name": "Diagnosebericht erstellen",

	// Notices
	"notice.slider_too_large": "Schieberegler zu gro\u00DF!",
	"notice.local_overrides_cleared": "{{count}} lokale Breite(n) entfernt.",
	"notice.local_overrides_empty": "Keine lokalen Breiten zum Zur\u00FCcksetzen.",
	"notice.yaml_key_forbidden": "Dieser YAML-Schl\u00FCssel ist nicht erlaubt.",
	"notice.diagnostics_created": "Diagnosebericht in die Zwischenablage kopiert und im Plugin-Ordner gespeichert. H\u00E4nge ihn an dein GitHub-Issue an.",
	"notice.diagnostics_failed": "Diagnosebericht konnte nicht geschrieben werden. Details stehen in der Entwicklerkonsole.",
	"modal.reset_overrides.title": "Lokale Notizbreiten zur\u00FCcksetzen",
	"modal.reset_overrides.desc": "{{count}} Notiz(en) haben eine lokal gespeicherte Breite. W\u00E4hle aus, welche entfernt werden sollen.",
	"modal.reset_overrides.search_placeholder": "Nach Pfad filtern\u2026",
	"modal.reset_overrides.select_all": "Alle ausw\u00E4hlen",
	"modal.reset_overrides.empty_filter": "Keine Treffer.",
	"modal.reset_overrides.remove": "{{count}} entfernen",

	// Progress modals
	"progress.changing_keys": "YAML-Frontmatter-Schl\u00FCssel werden ge\u00E4ndert\u2026",
	"progress.changing_values": "YAML-Frontmatter-Werte werden ge\u00E4ndert\u2026",

	// Settings — Language
	"settings.language.name": "Sprache",
	"settings.language.desc": "Sprache des Plugins w\u00E4hlen. \u201EAuto\u201C \u00FCbernimmt die Obsidian-Sprache.",

	// Settings — UI
	"settings.enable_slider.name": "Schieberegler aktivieren",
	"settings.enable_slider.desc": "Schieberegler ein-/ausschalten.",
	"settings.slider_width.name": "Schieberegler-Breite",
	"settings.slider_width.desc": "Breite des Schiebereglers \u00E4ndern.",
	"settings.statusbar_value.name": "Wertanzeige in der Statusleiste",
	"settings.statusbar_value.desc": "Wie die aktuelle Breite neben dem Schieberegler dargestellt wird.",
	"settings.statusbar_value.option.editable": "Bearbeitbar (Eingabefeld)",
	"settings.statusbar_value.option.readonly": "Nur lesen (einfacher Text)",
	"settings.statusbar_value.option.hidden": "Ausgeblendet (nur Schieberegler)",
	"settings.enable_statusbar_unit_selector.name": "Einheitenwahl in der Statusleiste anzeigen",
	"settings.enable_statusbar_unit_selector.desc": "Zeigt die Einheitenauswahl (%, px, ch) neben dem Schieberegler. Ausschalten, um die Einheit fest zu lassen.",
	"settings.control_mode.name": "Bedienmodus",
	"settings.control_mode.desc": "Klassischen Schieberegler oder Voreinstellungs-Pills f\u00FCr schnelles Umschalten w\u00E4hlen.",
	"settings.control_mode.slider": "Schieberegler",
	"settings.control_mode.pills": "Pills",
	"settings.pill_preset.name": "Voreinstellung {{index}}",
	"settings.pill_preset.desc": "Breitenwert und Einheit f\u00FCr diese Pill.",

	// Settings — Width
	"settings.default_width_unit.name": "Standard-Breiteneinheit",
	"settings.default_width_unit.desc": "Einheit f\u00FCr die Standardbreite w\u00E4hlen (%, px oder ch).",
	"settings.default_width.name": "Standardbreite",
	"settings.default_width.desc": "Standardbreite ({{unit}}) f\u00FCr Notizen ohne individuelle Breite festlegen. Bereich: {{min}}\u2013{{max}}",

	// Settings — Responsive width
	"settings.responsive_width.name": "Responsive Notizbreite",
	"settings.responsive_width.desc": "Eine eigene Standardbreite für schmale Ansichten verwenden. Individuelle Notizbreiten haben Vorrang.",
	"settings.responsive_breakpoint.name": "Grenze für schmale Ansichten (%)",
	"settings.responsive_breakpoint.desc": "Gilt bei aktivierter responsiver Notizbreite. Unterhalb dieses Anteils an der verfügbaren Bildschirmbreite gilt die schmale Standardbreite ({{min}}–{{max}} %).",
	"settings.narrow_width.name": "Breite für schmale Ansichten",
	"settings.narrow_width.desc": "Standardbreite für schmale Ansichten. Bereich: {{min}}–{{max}} {{unit}}.",
	"settings.wide_width.name": "Breite für breite Ansichten",

	// Settings — Range
	"settings.unit_range.name": "{{unit}}-Bereich",
	"settings.unit_range.desc": "Min und Max f\u00FCr die Einheit {{unit}} (absolute Grenzen: {{min}}\u2013{{max}}).",

	// Settings — Per-Note
	"settings.enable_per_note.name": "Individuelle Notizbreite",
	"settings.enable_per_note.desc": "Wenn aktiviert, können Notizen eine eigene Breite statt der globalen Standardbreite haben.",
	"settings.per_note_mode.name": "Wo die Notizbreite gespeichert wird",
	"settings.per_note_mode.desc": "Wähle, wo Notizbreiten liegen. 'Frontmatter' schreibt sie in die Notiz selbst. 'Lokal' speichert sie pro Notiz im Plugin, ohne die Datei anzufassen. 'Nur in der Ansicht' behält die Änderung, bis die Notiz geschlossen wird, dann wird sie verworfen.",
	"settings.per_note_mode.option.frontmatter": "Frontmatter",
	"settings.per_note_mode.option.local": "Lokal",
	"settings.per_note_mode.option.view_only": "Nur in der Ansicht",
	"settings.reset_local_overrides.name": "Lokale Notizbreiten zurücksetzen",
	"settings.reset_local_overrides.desc": "Entfernt alle lokal gespeicherten Breiten für einzelne Notizen.",
	"settings.reset_local_overrides.button": "Zurücksetzen",
	"settings.yaml_key.name": "YAML-Frontmatter-Schlüssel",
	"settings.yaml_key.desc": "Frontmatter-Schlüssel für die Notizbreite.",

	// Settings — Code Block
	"settings.enable_code_block.name": "Codeblock-Breite aktivieren",
	"settings.enable_code_block.desc": "Breite von Codebl\u00F6cken unabh\u00E4ngig von der Editorbreite steuern.",
	"settings.code_block_unit.name": "Codeblock-Breiteneinheit",
	"settings.code_block_unit.desc": "Einheit f\u00FCr die Codeblock-Breite w\u00E4hlen (%, px oder ch).",
	"settings.code_block_width.name": "Codeblock-Breite",
	"settings.code_block_width.desc": "Breite ({{unit}}) f\u00FCr Codebl\u00F6cke festlegen. Bereich: {{min}}\u2013{{max}}",
	"settings.reading_mode.name": "Lesemodus",
	"settings.reading_mode.desc": "Codeblock-Breite im Lese-/Vorschaumodus anwenden.",
	"settings.source_mode.name": "Quellmodus",
	"settings.source_mode.desc": "Codeblock-Breite im Quell-/Bearbeitungsmodus anwenden.",
	"settings.live_preview.name": "Live-Vorschau",
	"settings.live_preview.desc": "Codeblock-Breite im Live-Vorschaumodus anwenden.",

	// Settings — Diagnostics
	"settings.diagnostics.name": "Diagnose",
	"settings.diagnostics.desc": "Erstellt einen anonymisierten Diagnosebericht für einen Fehlerbericht auf GitHub. Er enthält nie Notizinhalte, Dateinamen oder Pfade.",
	"settings.diagnostics.button": "Diagnosebericht erstellen",

	// Plugin info
	"plugin.loaded": "{{name}} v{{version}} geladen!",
	"plugin.unloaded": "{{name}} v{{version}} entladen!",
};

// ============================
// Russian
// ============================

const ru: Translations = {
	// Buttons
	"button.cancel": "Отмена",
	"button.apply": "Применить",

	// Commands
	"command.change_note_width.name": "Изменить ширину открытой заметки",
	"command.change_note_width.modal_title": "Введите ширину для открытой заметки",
	"command.change_default_width.name": "Изменить ширину заметки по умолчанию",
	"command.change_default_width.modal_title": "Введите ширину заметки по умолчанию",
	"command.change_all_width.name": "Изменить ширину для всех заметок",
	"command.change_all_width.modal_title": "Введите ширину для всех заметок",
	"command.apply_pill_preset.name": "Применить набор кнопок {{index}}",
	"command.create_diagnostics.name": "Создать диагностический отчёт",

	// Notices
	"notice.slider_too_large": "Значение ползунка слишком большое!",
	"notice.local_overrides_cleared": "Удалено локальных ширин: {{count}}.",
	"notice.local_overrides_empty": "Нет локальных ширин для сброса.",
	"notice.yaml_key_forbidden": "Этот YAML-ключ запрещён.",
	"notice.diagnostics_created": "Диагностический отчёт скопирован в буфер обмена и сохранён в папке плагина. Прикрепите его к своему issue на GitHub.",
	"notice.diagnostics_failed": "Не удалось записать диагностический отчёт. Подробности в консоли разработчика.",
	"modal.reset_overrides.title": "Сброс локальных ширин заметок",
	"modal.reset_overrides.desc": "У {{count}} заметок(и) есть локально сохранённая ширина. Выберите, какие удалить.",
	"modal.reset_overrides.search_placeholder": "Фильтр по пути…",
	"modal.reset_overrides.select_all": "Выбрать все",
	"modal.reset_overrides.empty_filter": "Нет совпадений.",
	"modal.reset_overrides.remove": "Удалить: {{count}}",

	// Progress modals
	"progress.changing_keys": "Изменение всех ключей YAML свойств заметки…",
	"progress.changing_values": "Изменение значений для всех YAML свойств заметки…",

	// Settings — Language
	"settings.language.name": "Язык",
	"settings.language.desc": "Выберите язык плагина. \"Auto\" использует язык Obsidian.",

	// Settings — UI
	"settings.enable_slider.name": "Включить ползунок",
	"settings.enable_slider.desc": "Включить или отключить ползунок регулировки ширины.",
	"settings.slider_width.name": "Ширина ползунка",
	"settings.slider_width.desc": "Изменить ширину ползунка.",
	"settings.statusbar_value.name": "Отображение значения в строке состояния",
	"settings.statusbar_value.desc": "Как отображается текущая ширина рядом с ползунком.",
	"settings.statusbar_value.option.editable": "Редактируемое (поле ввода)",
	"settings.statusbar_value.option.readonly": "Только чтение (обычный текст)",
	"settings.statusbar_value.option.hidden": "Скрыто (только ползунок)",
	"settings.enable_statusbar_unit_selector.name": "Показывать выбор единицы в строке состояния",
	"settings.enable_statusbar_unit_selector.desc": "Показывает выбор единицы (%, px, ch) рядом с ползунком. Отключите, чтобы зафиксировать единицу.",
	"settings.control_mode.name": "Режим управления",
	"settings.control_mode.desc": "Выберите между классическим ползунком или набором кнопок для переключения ширины.",
	"settings.control_mode.slider": "Ползунок",
	"settings.control_mode.pills": "Кнопки",
	"settings.pill_preset.name": "Кнопка {{index}}",
	"settings.pill_preset.desc": "Значение ширины и единица измерения для этой кнопки.",

	// Settings — Width
	"settings.default_width_unit.name": "Единица ширины по умолчанию",
	"settings.default_width_unit.desc": "Выберите единицу для ширины по умолчанию (%, px или ch).",
	"settings.default_width.name": "Ширина по умолчанию",
	"settings.default_width.desc": "Установите ширину по умолчанию ({{unit}}) для заметок без индивидуальной ширины. Диапазон: {{min}}\u2013{{max}}",

	// Settings — Responsive width
	"settings.responsive_width.name": "Адаптивная ширина заметки",
	"settings.responsive_width.desc": "Использовать отдельную ширину по умолчанию для узких панелей. Настройки отдельных заметок имеют приоритет.",
	"settings.responsive_breakpoint.name": "Порог ширины панели (%)",
	"settings.responsive_breakpoint.desc": "Когда адаптивная ширина включена, узкая ширина используется ниже этой доли доступной ширины текущего экрана ({{min}}–{{max}} %).",
	"settings.narrow_width.name": "Ширина для узких панелей",
	"settings.narrow_width.desc": "Ширина по умолчанию для узких панелей. Диапазон: {{min}}–{{max}} {{unit}}.",
	"settings.wide_width.name": "Ширина для широких панелей",

	// Settings — Range
	"settings.unit_range.name": "Диапазон {{unit}}",
	"settings.unit_range.desc": "Минимум и максимум для единицы {{unit}} (абсолютные границы: {{min}}\u2013{{max}}).",

	// Settings — Per-Note
	"settings.enable_per_note.name": "Включить индивидуальную ширину заметок",
	"settings.enable_per_note.desc": "Если включено, заметки могут иметь собственную ширину вместо глобальной по умолчанию.",
	"settings.per_note_mode.name": "Где хранится ширина заметки",
	"settings.per_note_mode.desc": "Выберите, где хранятся ширины заметок. 'Frontmatter' записывает их в саму заметку. 'Локально' сохраняет их для каждой заметки в плагине, не трогая файл. 'Только в виде' сохраняет изменение до закрытия заметки, затем сбрасывает.",
	"settings.per_note_mode.option.frontmatter": "Frontmatter",
	"settings.per_note_mode.option.local": "Локально",
	"settings.per_note_mode.option.view_only": "Только в виде",
	"settings.reset_local_overrides.name": "Сбросить локальные ширины",
	"settings.reset_local_overrides.desc": "Удалить все локально сохранённые ширины для отдельных заметок.",
	"settings.reset_local_overrides.button": "Сбросить",
	"settings.yaml_key.name": "Ключ YAML свойства заметки",
	"settings.yaml_key.desc": "Ключ свойства для хранения ширины заметки.",

	// Settings — Code Block
	"settings.enable_code_block.name": "Включить регулировку ширины блоков кода",
	"settings.enable_code_block.desc": "Управлять шириной блоков кода независимо от ширины редактора.",
	"settings.code_block_unit.name": "Единица ширины блоков кода",
	"settings.code_block_unit.desc": "Выберите единицу для ширины блоков кода (%, px или ch).",
	"settings.code_block_width.name": "Ширина блоков кода",
	"settings.code_block_width.desc": "Установите ширину ({{unit}}) для блоков кода. Диапазон: {{min}}\u2013{{max}}",
	"settings.reading_mode.name": "В режиме просмотра",
	"settings.reading_mode.desc": "Применять ширину блоков кода в режиме просмотра.",
	"settings.source_mode.name": "В режиме просмотра исходного кода",
	"settings.source_mode.desc": "Применять ширину блоков кода в режиме просмотра исходного кода.",
	"settings.live_preview.name": "В режиме динамического просмотра",
	"settings.live_preview.desc": "Применять ширину блоков кода в режиме динамического просмотра.",

	// Settings — Diagnostics
	"settings.diagnostics.name": "Диагностика",
	"settings.diagnostics.desc": "Создаёт анонимный диагностический отчёт для отчёта об ошибке на GitHub. Он никогда не содержит содержимое заметок, имена файлов или пути.",
	"settings.diagnostics.button": "Создать диагностический отчёт",

	// Plugin info
	"plugin.loaded": "{{name}} v{{version}} загружен!",
	"plugin.unloaded": "{{name}} v{{version}} выгружен!",
};

// ============================
// Simplified Chinese
// ============================

const zhCn: Translations = {
	// Buttons
	"button.cancel": "取消",
	"button.apply": "应用",

	// Commands
	"command.change_note_width.name": "更改当前笔记的宽度",
	"command.change_note_width.modal_title": "输入当前笔记的宽度",
	"command.change_default_width.name": "更改默认笔记宽度",
	"command.change_default_width.modal_title": "输入默认笔记宽度",
	"command.change_all_width.name": "更改所有笔记的宽度",
	"command.change_all_width.modal_title": "输入所有笔记的宽度",
	"command.apply_pill_preset.name": "应用预设 {{index}}",
	"command.create_diagnostics.name": "生成诊断报告",

	// Notices
	"notice.slider_too_large": "滑块宽度过大！",
	"notice.local_overrides_cleared": "已移除 {{count}} 条本地笔记宽度设置。",
	"notice.local_overrides_empty": "没有可移除的本地笔记宽度设置。",
	"notice.yaml_key_forbidden": "不能使用此 YAML 属性名。",
	"notice.diagnostics_created": "诊断报告已复制到剪贴板并保存到插件文件夹。请将报告附到 GitHub 问题中。",
	"notice.diagnostics_failed": "无法写入诊断报告。请在开发者控制台查看详情。",
	"modal.reset_overrides.title": "重置本地笔记宽度",
	"modal.reset_overrides.desc": "有 {{count}} 篇笔记在本地保存了自定义宽度。请选择要重置的笔记。",
	"modal.reset_overrides.search_placeholder": "按路径筛选…",
	"modal.reset_overrides.select_all": "全选",
	"modal.reset_overrides.empty_filter": "没有匹配的笔记。",
	"modal.reset_overrides.remove": "移除 {{count}} 项",

	// Progress modals
	"progress.changing_keys": "正在更改所有笔记的 YAML 属性名…",
	"progress.changing_values": "正在更新所有笔记的 YAML 宽度属性值…",

	// Settings — Language
	"settings.language.name": "语言",
	"settings.language.auto": "跟随 Obsidian",
	"settings.language.desc": "选择插件界面语言。「跟随 Obsidian」使用 Obsidian 的界面语言。",

	// Settings — UI
	"settings.enable_slider.name": "启用宽度控件",
	"settings.enable_slider.desc": "在状态栏显示宽度控件。",
	"settings.slider_width.name": "滑块宽度",
	"settings.slider_width.desc": "调整滑块控件的宽度。",
	"settings.statusbar_value.name": "状态栏宽度显示",
	"settings.statusbar_value.desc": "选择如何在滑块旁显示当前宽度。",
	"settings.statusbar_value.option.editable": "可编辑（输入框）",
	"settings.statusbar_value.option.readonly": "只读（纯文本）",
	"settings.statusbar_value.option.hidden": "隐藏（仅显示滑块）",
	"settings.enable_statusbar_unit_selector.name": "在状态栏显示单位选择器",
	"settings.enable_statusbar_unit_selector.desc": "在滑块旁显示单位下拉菜单（%、px、ch）。关闭后使用固定单位。",
	"settings.control_mode.name": "控制方式",
	"settings.control_mode.desc": "使用滑块调节宽度，或通过预设按钮快速切换。",
	"settings.control_mode.slider": "滑块",
	"settings.control_mode.pills": "预设按钮",
	"settings.pill_preset.name": "预设 {{index}}",
	"settings.pill_preset.desc": "设置此预设的宽度值和单位。",

	// Settings — Width
	"settings.default_width_unit.name": "默认宽度单位",
	"settings.default_width_unit.desc": "选择默认宽度的单位（%、px 或 ch）。",
	"settings.default_width.name": "默认宽度",
	"settings.default_width.desc": "为未单独设置宽度的笔记指定默认宽度（{{unit}}）。范围：{{min}}–{{max}}。",

	// Settings — Range
	"settings.unit_range.name": "{{unit}} 范围",
	"settings.unit_range.desc": "设置 {{unit}} 的最小值和最大值（允许范围：{{min}}–{{max}}）。",

	// Settings — Per-Note
	"settings.enable_per_note.name": "允许单独设置笔记宽度",
	"settings.enable_per_note.desc": "启用后，每篇笔记都可以使用自己的宽度，而不必使用全局默认值。",
	"settings.per_note_mode.name": "单篇笔记宽度的保存位置",
	"settings.per_note_mode.desc": "「笔记属性」写入笔记的 YAML 属性；「本地」保存在插件中，不修改笔记文件；「仅当前视图」只在关闭笔记前有效。",
	"settings.per_note_mode.option.frontmatter": "笔记属性（YAML）",
	"settings.per_note_mode.option.local": "本地",
	"settings.per_note_mode.option.view_only": "仅当前视图",
	"settings.reset_local_overrides.name": "重置本地笔记宽度",
	"settings.reset_local_overrides.desc": "移除在插件中为单篇笔记保存的宽度设置。",
	"settings.reset_local_overrides.button": "重置",
	"settings.yaml_key.name": "YAML 属性名",
	"settings.yaml_key.desc": "用于保存单篇笔记宽度的 YAML 属性名。",

	// Settings — Code Block
	"settings.enable_code_block.name": "启用独立的代码块宽度",
	"settings.enable_code_block.desc": "单独调整代码块宽度，不受编辑器宽度限制。",
	"settings.code_block_unit.name": "代码块宽度单位",
	"settings.code_block_unit.desc": "选择代码块宽度的单位（%、px 或 ch）。",
	"settings.code_block_width.name": "代码块宽度",
	"settings.code_block_width.desc": "设置代码块宽度（{{unit}}）。范围：{{min}}–{{max}}。",
	"settings.reading_mode.name": "阅读视图",
	"settings.reading_mode.desc": "在阅读视图中应用设置的代码块宽度。",
	"settings.source_mode.name": "源码模式",
	"settings.source_mode.desc": "在源码模式中应用设置的代码块宽度。",
	"settings.live_preview.name": "实时预览",
	"settings.live_preview.desc": "在实时预览中应用设置的代码块宽度。",

	// Settings — Diagnostics
	"settings.diagnostics.name": "诊断",
	"settings.diagnostics.desc": "生成匿名诊断报告，以便在 GitHub 上报告问题。报告不会包含笔记正文、文件名或仓库路径。",
	"settings.diagnostics.button": "生成诊断报告",

	// Plugin info
	"plugin.loaded": "已加载 {{name}} v{{version}}。",
	"plugin.unloaded": "已卸载 {{name}} v{{version}}。",
};

// ============================
// Locale registry
// ============================

const translations: Record<string, Translations> = {
	en,
	de,
	ru,
	"zh-cn": zhCn,
	"en-gb": en, // en-GB uses English translations
};

/**
 * Resolves a locale string to a supported translation dictionary key.
 * Tries exact match first, then language prefix, then falls back to 'en'.
 * @param locale - The raw locale string (e.g. "de", "en-gb", "de-at").
 * @returns The resolved locale key.
 */
function resolveLocale(locale: string): string
{
	const lower = locale.toLowerCase();

	// Exact match
	if (translations[lower])
	{
		return lower;
	}

	// Language prefix (e.g. "de-at" → "de")
	const prefix = lower.split("-")[0];
	if (translations[prefix])
	{
		return prefix;
	}

	return "en";
}

/**
 * Returns a translated string for the given key, using Obsidian's display language.
 * Supports parameter interpolation with {{param}} placeholders.
 * Falls back to English if the current locale has no translation for the key.
 * @param key - The translation key (e.g. "settings.enable_slider.name").
 * @param params - Optional parameters to interpolate into the string.
 * @returns The translated string.
 */
/**
 * Structural type for the moment.js locale accessor Obsidian exposes on
 * `window.moment`. Kept local so we do not depend on `@types/moment`.
 */
interface MomentLike
{
	locale(): string;
}

/** Reads `window.moment` without widening the surrounding scope to `any`. */
function getWindowMoment(): MomentLike | undefined
{
	return (window as unknown as { moment?: MomentLike }).moment;
}

export function t(key: string, params?: Record<string, string | number>): string
{
	const rawLocale = localeOverride ?? getWindowMoment()?.locale() ?? "en";
	const locale = resolveLocale(rawLocale);
	const dict = translations[locale];
	let text = dict[key] ?? en[key] ?? key;

	if (params)
	{
		for (const [param, value] of Object.entries(params))
		{
			text = text.split(`{{${param}}}`).join(String(value));
		}
	}

	return text;
}
