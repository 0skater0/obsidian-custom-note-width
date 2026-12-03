const assert = require('node:assert/strict');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');
const { buildSync } = require('esbuild');

const root = path.resolve(__dirname, '..');
const { outputFiles: [{ text: bundle }] } = buildSync({
    absWorkingDir: root,
    stdin: {
        contents: `export { default as NoteWidthManager } from './src/note/noteWidthManager';
                  export { default as SettingsManager } from './src/settings/settingsManager';
                  export { default as SettingsTab } from './src/settings/settingsTab';`,
        resolveDir: root,
    },
    bundle: true,
    external: ['obsidian'],
    format: 'cjs',
    platform: 'node',
    write: false,
});

function fixture(data = {}) {
    class MarkdownView {
        constructor(path, width) {
            this.file = { path };
            const values = new Map();
            const editor = {
                clientWidth: width,
                ownerDocument: doc,
                style: {
                    setProperty: (key, value) => values.set(key, value),
                    removeProperty: key => values.delete(key),
                },
            };
            const attributes = new Map();
            this.values = values;
            this.editor = editor;
            this.containerEl = {
                clientWidth: width, ownerDocument: doc,
                getAttribute: key => attributes.get(key),
                setAttribute: (key, value) => attributes.set(key, value),
                removeAttribute: key => attributes.delete(key),
                querySelector: () => editor,
                setCssProps: () => {},
            };
        }

        getMode() { return this.mode ?? 'source'; }
        get width() { return this.values.get('--file-line-width'); }
    }

    const observed = new Map();
    class ResizeObserver {
        constructor(callback) { this.callback = callback; }
        observe(el) {
            if (!observed.has(el)) observed.set(el, new Set());
            observed.get(el).add(this.callback);
        }
        disconnect() {
            for (const [el, callbacks] of observed) {
                callbacks.delete(this.callback);
                if (!callbacks.size) observed.delete(el);
            }
        }
    }

    const window = {
        ResizeObserver,
        innerWidth: 1300,
        screen: { availWidth: 1300, width: 1450 },
        getComputedStyle: () => ({ fontSize: '16px', fontFamily: 'sans-serif' }),
        requestAnimationFrame: () => 1,
        cancelAnimationFrame: () => {},
    };
    window.createEl = () => ({
        getContext: () => ({ measureText: () => ({ width: 10 }) }),
        remove: () => {},
    });
    const doc = { win: window, defaultView: window, body: { toggleClass() {}, removeClass() {} } };
    const rows = [];
    class PluginSettingTab {
        containerEl = { empty: () => { rows.length = 0; }, createDiv: () => ({ setText() {} }) };
    }
    class Setting {
        constructor() { rows.push(this); }
        setName(name) { this.name = name; return this; }
        setDesc(desc) { this.desc = desc; return this; }
        addText(fn) { return this.addControl('text', fn); }
        addToggle(fn) { return this.addControl('toggle', fn); }
        addDropdown(fn) { return this.addControl('dropdown', fn); }
        addButton(fn) { return this.addControl('button', fn); }
        addControl(kind, fn) {
            const control = {
                inputEl: { addEventListener(name, handler) { this[name] = handler; } },
                setValue(value) { this.value = value; return this; },
                onChange(handler) { this.change = handler; return this; },
                addOption() { return this; }, setPlaceholder() { return this; },
                setButtonText() { return this; }, onClick() { return this; },
            };
            fn(control);
            this[kind] = control;
            return this;
        }
    }
    const module = { exports: {} };
    vm.runInNewContext(bundle, {
        module, require: name => {
            assert.equal(name, 'obsidian');
            return { MarkdownView, Modal: class {}, PluginSettingTab, Setting };
        }, window, document: doc, createEl: window.createEl, DOMParser: class {},
    });

    const narrow = new MarkdownView('same.md', 600);
    const wide = new MarkdownView('same.md', 1000);
    const leaves = [{ view: narrow }, { view: wide }];
    const ui = {};
    const widths = new Map();
    let active = narrow;
    const plugin = {
        loadData: async () => data, saveData: async saved => { data = saved; },
        uiManager: {
            updateUI() {},
            updateSliderRange(value) { ui.range = value; },
            setSliderAndTextField(value) { ui.value = value; },
            setUnitSelector(value) { ui.unit = value; },
            updatePillsActiveState() {},
        },
        diagnosticsLog: { recordApply() {} },
    };
    const app = {
        workspace: { getLeavesOfType: () => leaves, getActiveViewOfType: () => active },
        metadataCache: { getFileCache: file => ({ frontmatter: { 'custom-width': widths.get(file.path) } }) },
    };

    const { SettingsManager, NoteWidthManager, SettingsTab } = module.exports;
    const settings = plugin.settingsManager = new SettingsManager(plugin);
    const ready = settings.loadSettings();
    const init = async () => { await ready; return new NoteWidthManager(app, plugin); };
    function resize(view, width, editorWidth = width) {
        view.containerEl.clientWidth = width;
        view.editor.clientWidth = editorWidth;
        observed.get(view.containerEl)?.forEach(callback => callback());
    }
    async function renderSettings() {
        plugin.noteWidthManager = await init();
        plugin.manifest = { version: 'test' };
        const tab = new SettingsTab(app, plugin);
        tab.donationButton = { createDonationButton() {} };
        tab.containerEl.appendChild = () => {};
        tab.display();
        return rows;
    }
    return { init, settings, renderSettings, narrow, wide, leaves, observed, resize, window, ui, widths, focus: pane => { active = pane; } };
}

test('the same note uses independent defaults in a wide and a narrow split', async () => {
    const f = fixture({ enableResponsiveWidth: true, defaultWidth: 70 });
    const manager = await f.init();
    manager.refreshPaneWidths();
    assert.equal(f.narrow.width, '570.5px');
    assert.equal(f.wide.width, '703px');
    assert.equal(f.ui.value, 95);
    f.resize(f.wide, 750);
    assert.equal(f.wide.width, '713px');
    assert.equal(f.ui.value, 95);
    f.resize(f.narrow, 800, 760);
    assert.equal(f.narrow.width, '535px');
    assert.equal(f.ui.value, 70);
    f.resize(f.narrow, 0);
    assert.equal(f.narrow.width, '535px');
    f.narrow.mode = 'preview';
    f.resize(f.narrow, 600);
    assert.equal(f.narrow.width, '570.5px');
});

test('responsive defaults can use separate units; intentional note widths still win', async () => {
    const f = fixture({
        enableResponsiveWidth: true, defaultWidth: 700, defaultWidthUnit: 'px',
        narrowWidth: 90, narrowWidthUnit: '%', enablePerNoteWidth: true,
    });
    const manager = await f.init();
    manager.refreshPaneWidths();
    assert.equal(f.wide.width, '700px');
    assert.equal(f.narrow.width, '541px');
    f.widths.set('same.md', '72ch');
    manager.refreshPaneWidths();
    assert.equal(f.wide.width, '72ch');
    assert.equal(f.narrow.width, '72ch');
    assert.equal(f.ui.unit, 'ch');
    f.settings.settings.perNoteMode = 'local';
    await f.settings.setLocalOverride('same.md', { value: 600, unit: 'px' });
    manager.refreshPaneWidths();
    assert.equal(f.narrow.width, '600px');
    f.settings.settings.perNoteMode = 'view-only';
    manager.setViewOnlyWidth('same.md', { value: 65, unit: 'ch' });
    manager.refreshPaneWidths();
    assert.equal(f.wide.width, '65ch');
});

test('default edits affect only the active band; observers are cleaned up on close and disable', async () => {
    const f = fixture({ enableResponsiveWidth: true, enablePerNoteWidth: false, defaultWidth: 70 });
    const manager = await f.init();
    manager.refreshPaneWidths();
    await manager.changeDefaultNoteWidth({ value: 100, unit: '%' });
    assert.equal(f.settings.settings.defaultWidth, 70);
    assert.equal(f.narrow.width, '600px');
    assert.equal(f.wide.width, '703px');
    f.focus(f.wide);
    await manager.changeDefaultNoteWidth({ value: 73, unit: '%' });
    assert.equal(f.settings.settings.narrowWidth, 100);
    assert.ok(Math.abs(parseFloat(f.wide.width) - 732.7) < 1e-6);

    f.leaves.shift();
    manager.refreshPaneWidths();
    assert.equal(f.observed.has(f.narrow.containerEl), false);
    f.settings.settings.enableResponsiveWidth = false;
    manager.refreshPaneWidths();
    assert.equal(f.observed.size, 0);
    assert.equal(f.ui.value, 73);
    manager.destroy();
    assert.equal(f.wide.width, undefined);
    manager.refreshPaneWidths();
    assert.equal(f.wide.width, undefined);
});

test('upgrades keep the old default until enabled and normalize invalid persisted settings', async () => {
    const f = fixture({ defaultWidth: 70, responsiveBreakpoint: 800, narrowWidthUnit: 'em', narrowWidth: null });
    const manager = await f.init();
    assert.equal(f.settings.settings.enableResponsiveWidth, false);
    assert.equal(f.settings.settings.responsiveThresholdPercent, 60);
    assert.equal(Object.hasOwn(f.settings.settings, "responsiveBreakpoint"), false);
    assert.equal(f.settings.settings.narrowWidth, 95);
    assert.equal(f.settings.settings.narrowWidthUnit, '%');
    manager.refreshPaneWidths();
    assert.equal(f.narrow.width, '423px');
    assert.equal(f.observed.size, 0);
});

test('shrinking a window with one pane switches its default even though it still fills the window', async () => {
    const f = fixture({ enableResponsiveWidth: true, responsiveThresholdPercent: 60, defaultWidth: 70 });
    f.leaves.shift();
    f.focus(f.wide);
    f.window.innerWidth = 1000;
    const manager = await f.init();
    manager.refreshPaneWidths();
    assert.equal(f.ui.value, 70); // 1000 / 1300 is wide
    f.window.innerWidth = 780;
    f.resize(f.wide, 780);
    assert.equal(f.ui.value, 70); // exactly 60% is wide
    f.window.innerWidth = 700;
    f.resize(f.wide, 700);
    assert.equal(f.ui.value, 95); // 700 / 1300 is narrow, not 700 / 700
    f.window.innerWidth = 1200;
    f.resize(f.wide, 1200);
    assert.equal(f.ui.value, 70);
});

test('a pop-out is classified using its own display, not the main window’s display', async () => {
    const f = fixture({ enableResponsiveWidth: true, defaultWidth: 70 });
    const mainDocument = f.wide.containerEl.ownerDocument;
    const popoutWindow = { ...f.window, screen: { availWidth: 1800, width: 1920 } };
    const popoutDocument = { ...mainDocument, defaultView: popoutWindow };
    f.wide.containerEl.ownerDocument = popoutDocument;
    f.wide.editor.ownerDocument = popoutDocument;
    f.focus(f.wide);
    const manager = await f.init();
    manager.refreshPaneWidths();
    assert.equal(f.ui.value, 95); // 1000 / 1800 is narrow; 1000 / 1300 is wide
});

test('the threshold field is visible even with responsive width off, and saves edits', async () => {
    const f = fixture({ language: 'en' });
    const rows = await f.renderSettings();
    const toggle = rows.find(row => row.name === 'Responsive note width');
    assert.equal(toggle.toggle.value, false);
    const field = rows.find(row => row.name === 'Narrow pane threshold (%)').text;
    assert.equal(field.value, '60');
    field.inputEl.valueAsNumber = 47;
    field.inputEl.change();
    assert.equal(f.settings.settings.responsiveThresholdPercent, 47);
    await toggle.toggle.change(true);
    assert.equal(f.settings.settings.enableResponsiveWidth, true);
    assert.equal(rows.find(row => row.name === 'Narrow pane threshold (%)').text.value, '47');
});

test('the wide and narrow defaults each show a value input and a unit selector on the same row', async () => {
    const f = fixture({ language: 'en', enableResponsiveWidth: true, defaultWidth: 70, narrowWidth: 100 });
    const rows = await f.renderSettings();
    const wide = rows.find(row => row.name === 'Wide pane width');
    const narrow = rows.find(row => row.name === 'Narrow pane width');
    assert.equal(wide.text.value, '70');
    assert.equal(wide.text.inputEl.type, 'number');
    assert.equal(wide.text.inputEl.type, narrow.text.inputEl.type);
    assert.equal(wide.text.inputEl.min, narrow.text.inputEl.min);
    assert.equal(wide.text.inputEl.max, narrow.text.inputEl.max);
    assert.equal(wide.dropdown.value, '%');
    assert.equal(narrow.text.value, '100');
    assert.equal(narrow.dropdown.value, '%');
    assert.equal(rows.some(row => row.name === 'Wide pane width unit'), false);
    await wide.text.change('75');
    assert.equal(f.settings.settings.defaultWidth, 75);
    await wide.dropdown.change('px');
    const updated = rows.find(row => row.name === 'Wide pane width');
    assert.equal(updated.text.value, '800');
    assert.equal(updated.dropdown.value, 'px');
    assert.equal(f.settings.settings.narrowWidth, 100);
    assert.equal(f.settings.settings.narrowWidthUnit, '%');
});
