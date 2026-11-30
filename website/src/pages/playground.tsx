import Layout from '@theme/Layout';
import {
    Panel,
    PanelGroup,
    PanelResizeHandle,
    type ImperativePanelHandle,
    type ImperativePanelGroupHandle,
} from 'react-resizable-panels';
import {
    detectMetaType,
    type MetaType,
    type MetadataRendererOptions,
    type RendererTheme,
} from '@open-resource-discovery/metadata-renderer';
import styles from './playground.module.css';
import EditorComponent, {
    type MetaTypeChoice,
    type EditorHandle,
} from '@site/src/components/Playground/editorComponent';
import Renderer from '@site/src/components/Playground/renderer';
import PlaygroundSettings from '@site/src/components/Playground/SettingsPanel';
import PlaygroundToolbar from '@site/src/components/Playground/PlaygroundToolbar';
import PaneHeader, { EditorActions } from '@site/src/components/Playground/PaneHeader';
import { useWindowSize } from '@docusaurus/theme-common';
import { useEffect, useRef, useState } from 'react';
import type { FileFormats } from '@site/src/components/Playground/example';

export default function Playground() {
    const [file, setFile] = useState<string>('');
    const [metaTypeOverride, setMetaTypeOverride] = useState<MetaTypeChoice>('auto');
    const [autoDetect, setAutoDetect] = useState(true);
    const [strictTypeCheck, setStrictTypeCheck] = useState(true);
    const [rendererTheme, setRendererTheme] = useState<RendererTheme | undefined>(undefined);
    const [rendererOptions, setRendererOptions] = useState<MetadataRendererOptions>({});
    const [fileFormat, setFileFormat] = useState<FileFormats>('json');
    const [isEmpty, setIsEmpty] = useState(true);
    const [editorExpanded, setEditorExpanded] = useState(true);
    const [previewExpanded, setPreviewExpanded] = useState(false);
    const windowSize = useWindowSize();
    const isMobile = windowSize === 'mobile';
    const editorRef = useRef<EditorHandle>(null);

    function handleMetaTypeChange(t: MetaTypeChoice) {
        setMetaTypeOverride(t);
        const next = t !== 'auto';
        setAutoDetect(!next);
        setRendererOptions((prev) => ({ ...prev, autoDetect: !next }));
    }

    function handleAutoDetectChange(v: boolean) {
        setAutoDetect(v);
        if (v) {
            setMetaTypeOverride('auto');
        } else {
            const detected = file ? detectMetaType(file) : 'unknown';
            setMetaTypeOverride(detected !== 'unknown' ? detected : '');
        }
    }
    const previewRef = useRef<HTMLDivElement>(null);
    const sidePanelRef = useRef<ImperativePanelHandle>(null);
    const workspaceRef = useRef<ImperativePanelGroupHandle>(null);
    const editorHeaderRef = useRef<HTMLDivElement>(null);
    const previewHeaderRef = useRef<HTMLDivElement>(null);
    const [mobileSizing, setMobileSizing] = useState({ editorMin: 15, previewMin: 15, workspaceMin: 280 });
    const workspaceLayouts = useRef({ desktop: [60, 40], mobile: [50, 50] });
    const appliedLayoutMode = useRef<'desktop' | 'mobile' | null>(null);
    const settingsRef = useRef<HTMLDivElement>(null);
    const settingsButtonRef = useRef<HTMLButtonElement>(null);
    const [openPanel, setOpenPanel] = useState<'theme' | 'options' | null>(null);
    const mobileSettingsOpen = isMobile && openPanel !== null;
    const bothExpanded = editorExpanded && previewExpanded;

    useEffect(() => {
        if (!isMobile) return;
        const workspace = document.getElementById('playground-workspace');
        const editorHeader = editorHeaderRef.current;
        const previewHeader = previewHeaderRef.current;
        if (!workspace || !editorHeader || !previewHeader) return;

        const measurePanes = () => {
            // Leave content below both headers; very short screens can scroll the workspace.
            const workspaceMin = editorHeader.offsetHeight + previewHeader.offsetHeight + 12 + 160;
            const availableHeight = Math.max(workspace.clientHeight - 12, workspaceMin - 12);
            const editorMin = Math.max(15, ((editorHeader.offsetHeight + 40) / availableHeight) * 100);
            const previewMin = Math.max(15, ((previewHeader.offsetHeight + 40) / availableHeight) * 100);
            setMobileSizing((current) =>
                Math.abs(current.editorMin - editorMin) < 0.1 &&
                Math.abs(current.previewMin - previewMin) < 0.1 &&
                current.workspaceMin === workspaceMin
                    ? current
                    : { editorMin, previewMin, workspaceMin },
            );
        };
        measurePanes();
        const observer = new ResizeObserver(measurePanes);
        observer.observe(workspace);
        observer.observe(editorHeader);
        observer.observe(previewHeader);
        return () => observer.disconnect();
    }, [isMobile]);

    useEffect(() => {
        if (windowSize === 'ssr') return;
        appliedLayoutMode.current = windowSize;
        workspaceRef.current?.setLayout(workspaceLayouts.current[windowSize]);
    }, [windowSize]);

    useEffect(() => {
        if (windowSize !== 'desktop') return;
        const panel = sidePanelRef.current;
        if (!openPanel) {
            panel?.collapse();
        } else if (panel?.isCollapsed()) {
            panel.expand(22);
        }
    }, [windowSize, openPanel]);

    useEffect(() => {
        if (!mobileSettingsOpen) return;
        const settings = settingsRef.current;
        if (!settings) return;
        const navbar = document.querySelector<HTMLElement>('nav.navbar');
        const navbarWasInert = navbar?.inert ?? false;
        if (navbar) navbar.inert = true;
        settings
            .querySelector<HTMLButtonElement>('[data-settings-category][data-active]')
            ?.focus({ preventScroll: true });

        const handleKeyDown = (event: KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.preventDefault();
                setOpenPanel(null);
                return;
            }
            if (event.key !== 'Tab') return;
            const controls = Array.from(
                settings.querySelectorAll<HTMLElement>(
                    'button:not([disabled]), input:not([disabled]), select:not([disabled]), ' +
                        'textarea:not([disabled]), summary, a[href], [tabindex]:not([tabindex="-1"])',
                ),
            ).filter(
                (element) =>
                    element.tabIndex >= 0 && element.getClientRects().length > 0 && !element.closest('[inert]'),
            );
            const first = controls[0];
            const last = controls[controls.length - 1];
            if (!first || !last) {
                event.preventDefault();
                settings.focus();
            } else if (
                event.shiftKey &&
                (document.activeElement === first || !settings.contains(document.activeElement))
            ) {
                event.preventDefault();
                last.focus();
            } else if (
                !event.shiftKey &&
                (document.activeElement === last || !settings.contains(document.activeElement))
            ) {
                event.preventDefault();
                first.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        return () => {
            document.removeEventListener('keydown', handleKeyDown);
            if (navbar) navbar.inert = navbarWasInert;
            if (window.matchMedia('(max-width: 996px)').matches) {
                settingsButtonRef.current?.focus({ preventScroll: true });
            }
        };
    }, [mobileSettingsOpen]);

    function togglePanel(panel: 'theme' | 'options') {
        setOpenPanel((current) => (current === panel ? null : panel));
    }

    const rendererType: MetaType | undefined =
        metaTypeOverride && metaTypeOverride !== 'auto' ? metaTypeOverride : undefined;

    return (
        <Layout noFooter title={'Playground'}>
            <div className={styles.PageContent}>
                <div className={styles.Toolbar} inert={mobileSettingsOpen}>
                    <PlaygroundToolbar
                        metaType={metaTypeOverride}
                        onMetaTypeChange={handleMetaTypeChange}
                        openPanel={openPanel}
                        onToggleTheme={() => togglePanel('theme')}
                        onToggleOptions={() => togglePanel('options')}
                        onToggleSettings={() => setOpenPanel((current) => (current ? null : 'options'))}
                        settingsButtonRef={settingsButtonRef}
                    />
                </div>
                <button
                    type="button"
                    className={styles.SettingsBackdrop}
                    data-open={mobileSettingsOpen}
                    onClick={() => setOpenPanel(null)}
                    aria-label="Close settings"
                    tabIndex={-1}
                />
                <PanelGroup
                    direction="horizontal"
                    className={styles.Container}
                    style={{ minHeight: isMobile && bothExpanded ? mobileSizing.workspaceMin : undefined }}
                >
                    <Panel
                        ref={sidePanelRef}
                        id="playground-settings"
                        defaultSize={0}
                        minSize={15}
                        maxSize={40}
                        className={`${styles.Panel} ${styles.SettingsPanel}`}
                        data-settings-open={openPanel !== null}
                        collapsible={true}
                        collapsedSize={0}
                        onCollapse={() => {
                            if (windowSize === 'desktop') setOpenPanel(null);
                        }}
                    >
                        <PlaygroundSettings
                            containerRef={settingsRef}
                            previewRef={previewRef}
                            openPanel={openPanel}
                            onPanelChange={setOpenPanel}
                            isMobile={isMobile}
                            onClose={() => setOpenPanel(null)}
                            file={file}
                            onThemeChange={setRendererTheme}
                            onOptionsChange={setRendererOptions}
                            autoDetect={autoDetect}
                            onAutoDetectChange={handleAutoDetectChange}
                            strictTypeCheck={strictTypeCheck}
                            onStrictTypeCheckChange={setStrictTypeCheck}
                        />
                    </Panel>
                    <PanelResizeHandle className={styles.ResizeHandle} disabled={isMobile}>
                        <div className={styles.ResizeHandleInner} />
                    </PanelResizeHandle>
                    <Panel defaultSize={100} minSize={30} className={styles.WorkspaceHost}>
                        <PanelGroup
                            ref={workspaceRef}
                            id="playground-workspace"
                            direction={isMobile ? 'vertical' : 'horizontal'}
                            className={styles.WorkspaceGroup}
                            onLayout={(layout) => {
                                if (windowSize === 'ssr' || appliedLayoutMode.current !== windowSize) return;
                                // Constraint updates may still invoke a callback from the previous viewport mode.
                                const currentMode = window.matchMedia('(max-width: 996px)').matches
                                    ? 'mobile'
                                    : 'desktop';
                                if (currentMode === windowSize) {
                                    workspaceLayouts.current[windowSize] = layout;
                                }
                            }}
                        >
                            <Panel
                                defaultSize={60}
                                minSize={isMobile ? mobileSizing.editorMin : 0}
                                maxSize={isMobile ? 100 - mobileSizing.previewMin : 100}
                                className={`${styles.Panel} ${styles.WorkspacePanel}`}
                                data-mobile-collapsed={!editorExpanded}
                                inert={mobileSettingsOpen}
                            >
                                <div className={styles.LeftPanel}>
                                    <PaneHeader
                                        headerRef={editorHeaderRef}
                                        title="Editor"
                                        controlsId="playground-editor"
                                        expanded={editorExpanded}
                                        onToggle={() => setEditorExpanded((current) => !current)}
                                    >
                                        <EditorActions
                                            fileFormat={fileFormat}
                                            onFileFormatChange={setFileFormat}
                                            isEmpty={isEmpty}
                                            onCopy={async () => {
                                                await editorRef.current?.copy();
                                            }}
                                            onClear={() => editorRef.current?.clear()}
                                        />
                                    </PaneHeader>
                                    <div id="playground-editor" className={styles.PaneContent}>
                                        <EditorComponent
                                            ref={editorRef}
                                            onChange={setFile}
                                            fileFormat={fileFormat}
                                            onFileFormatChange={setFileFormat}
                                            isEmpty={isEmpty}
                                            onIsEmptyChange={setIsEmpty}
                                            onExampleSelect={() => {
                                                if (isMobile) {
                                                    setEditorExpanded(false);
                                                    setPreviewExpanded(true);
                                                }
                                            }}
                                        />
                                    </div>
                                </div>
                            </Panel>
                            <PanelResizeHandle
                                className={`${styles.ResizeHandle} ${styles.PaneResizeHandle}`}
                                disabled={isMobile && !bothExpanded}
                                data-mobile-enabled={bothExpanded}
                                aria-label="Resize editor and preview"
                                hitAreaMargins={{ coarse: 16, fine: 6 }}
                            >
                                <div className={styles.ResizeHandleInner} />
                            </PanelResizeHandle>
                            <Panel
                                defaultSize={40}
                                minSize={isMobile ? mobileSizing.previewMin : 20}
                                maxSize={isMobile ? 100 - mobileSizing.editorMin : 70}
                                className={`${styles.Panel} ${styles.WorkspacePanel}`}
                                data-mobile-collapsed={!previewExpanded}
                                inert={mobileSettingsOpen}
                                collapsible={!isMobile}
                                collapsedSize={0}
                            >
                                <div className={styles.RightPanel}>
                                    <PaneHeader
                                        headerRef={previewHeaderRef}
                                        title="Preview"
                                        controlsId="playground-preview"
                                        expanded={previewExpanded}
                                        onToggle={() => setPreviewExpanded((current) => !current)}
                                    />
                                    <div id="playground-preview" className={styles.PaneContent}>
                                        <Renderer
                                            ref={previewRef}
                                            file={file}
                                            type={rendererType}
                                            theme={rendererTheme}
                                            options={rendererOptions}
                                        />
                                    </div>
                                </div>
                            </Panel>
                        </PanelGroup>
                    </Panel>
                </PanelGroup>
            </div>
        </Layout>
    );
}
