import type { RefObject } from 'react';
import { useColorMode } from '@docusaurus/theme-common';
import { IconButton } from '@open-resource-discovery/ui-components';
import '@open-resource-discovery/ui-components/styles';
import { Settings } from 'lucide-react';
import type { MetaTypeChoice } from '@site/src/components/Playground/editorComponent';
import style from './toolbar.module.css';

type Props = {
    metaType: MetaTypeChoice;
    onMetaTypeChange: (t: MetaTypeChoice) => void;
    openPanel: 'theme' | 'options' | null;
    onToggleTheme: () => void;
    onToggleOptions: () => void;
    onToggleSettings: () => void;
    settingsButtonRef: RefObject<HTMLButtonElement | null>;
};

export default function PlaygroundToolbar({
    metaType,
    onMetaTypeChange,
    openPanel,
    onToggleTheme,
    onToggleOptions,
    onToggleSettings,
    settingsButtonRef,
}: Props) {
    const { colorMode } = useColorMode();
    return (
        <div className={`ord-ui ${colorMode === 'dark' ? 'dark ' : ''}${style.header}`}>
            <div className={style.headerLeft}>
                <button
                    type="button"
                    className={style.themeToggle}
                    onClick={onToggleTheme}
                    aria-expanded={openPanel === 'theme'}
                    aria-controls="playground-settings"
                >
                    Theme Editor
                </button>
                <button
                    type="button"
                    className={style.themeToggle}
                    onClick={onToggleOptions}
                    aria-expanded={openPanel === 'options'}
                    aria-controls="playground-settings"
                >
                    Options
                </button>
            </div>
            <div className={style.mobileActions}>
                <IconButton
                    ref={settingsButtonRef}
                    className={style.settingsButton}
                    icon={<Settings aria-hidden="true" />}
                    label="Settings"
                    title="Settings"
                    onClick={onToggleSettings}
                    aria-expanded={openPanel !== null}
                    aria-controls="playground-settings"
                    aria-haspopup="dialog"
                />
            </div>
            <div className={style.headerRight}>
                <label className={style.typeLabel}>
                    <span>Type</span>
                    <select
                        className={style['select-format']}
                        aria-label="Metadata type"
                        value={metaType}
                        onChange={(event) => onMetaTypeChange(event.target.value as MetaTypeChoice)}
                    >
                        {metaType === '' && (
                            <option value="" disabled>
                                Select type
                            </option>
                        )}
                        <option value="auto">Automatic detection</option>
                        <option value="openapi">OpenAPI</option>
                        <option value="csn">CSN Interop</option>
                        <option value="asyncapi">AsyncAPI</option>
                        <option value="a2a">A2A</option>
                        <option value="mcp">MCP</option>
                    </select>
                </label>
            </div>
        </div>
    );
}
