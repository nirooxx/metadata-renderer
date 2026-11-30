import { lazy, Suspense, type RefObject } from 'react';
import BrowserOnly from '@docusaurus/BrowserOnly';
import { useColorMode } from '@docusaurus/theme-common';
import { IconButton, Tabs } from '@open-resource-discovery/ui-components';
import '@open-resource-discovery/ui-components/styles';
import { X } from 'lucide-react';
import type { MetadataRendererOptions, RendererTheme } from '@open-resource-discovery/metadata-renderer';
import ThemeEditor from '@site/src/components/Playground/ThemeEditor';
import styles from '@site/src/pages/playground.module.css';

const OptionsEditor = lazy(() => import('@site/src/components/Playground/OptionsEditor'));
type SettingsCategory = 'theme' | 'options';

type Props = {
    containerRef: RefObject<HTMLDivElement | null>;
    previewRef: RefObject<HTMLDivElement | null>;
    openPanel: SettingsCategory | null;
    onPanelChange: (category: SettingsCategory) => void;
    isMobile: boolean;
    onClose: () => void;
    file: string;
    onThemeChange: (theme: RendererTheme) => void;
    onOptionsChange: (options: MetadataRendererOptions) => void;
    autoDetect: boolean;
    onAutoDetectChange: (value: boolean) => void;
    strictTypeCheck: boolean;
    onStrictTypeCheckChange: (value: boolean) => void;
};

export default function PlaygroundSettings({
    containerRef,
    previewRef,
    openPanel,
    onPanelChange,
    isMobile,
    onClose,
    file,
    onThemeChange,
    onOptionsChange,
    autoDetect,
    onAutoDetectChange,
    strictTypeCheck,
    onStrictTypeCheckChange,
}: Props) {
    const { colorMode } = useColorMode();
    const mobileOpen = isMobile && openPanel !== null;

    return (
        <div
            ref={containerRef}
            className={`${styles.ThemePanel} ord-ui${colorMode === 'dark' ? ' dark' : ''}`}
            role={mobileOpen ? 'dialog' : undefined}
            aria-modal={mobileOpen || undefined}
            aria-label="Playground settings"
            tabIndex={-1}
        >
            <div className={styles.SettingsHeader}>
                <h2>Settings</h2>
                <IconButton
                    icon={<X size={18} aria-hidden="true" />}
                    label="Close settings"
                    title="Close settings"
                    className={styles.SettingsClose}
                    onClick={onClose}
                />
            </div>
            <Tabs.Root
                value={openPanel ?? 'options'}
                onValueChange={(value) => {
                    if (value === 'theme' || value === 'options') onPanelChange(value);
                }}
                className={styles.SettingsContent}
            >
                <Tabs.List className={styles.SettingsTabs} aria-label="Settings category">
                    <Tabs.Tab value="options" data-settings-category="options">
                        Options
                    </Tabs.Tab>
                    <Tabs.Tab value="theme" data-settings-category="theme">
                        Theme Editor
                    </Tabs.Tab>
                </Tabs.List>
                <Tabs.Panel value="theme" keepMounted className={styles.SettingsTabPanel}>
                    <BrowserOnly>
                        {() => (
                            <ThemeEditor
                                target={previewRef}
                                file={file}
                                onClose={isMobile ? undefined : onClose}
                                onThemeChange={onThemeChange}
                            />
                        )}
                    </BrowserOnly>
                </Tabs.Panel>
                <Tabs.Panel value="options" keepMounted className={styles.SettingsTabPanel}>
                    <BrowserOnly>
                        {() => (
                            <Suspense fallback={null}>
                                <OptionsEditor
                                    onOptionsChange={onOptionsChange}
                                    onClose={isMobile ? undefined : onClose}
                                    autoDetect={autoDetect}
                                    onAutoDetectChange={onAutoDetectChange}
                                    strictTypeCheck={strictTypeCheck}
                                    onStrictTypeCheckChange={onStrictTypeCheckChange}
                                />
                            </Suspense>
                        )}
                    </BrowserOnly>
                </Tabs.Panel>
            </Tabs.Root>
        </div>
    );
}
