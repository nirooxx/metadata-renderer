import type * as monaco from 'monaco-editor';
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import { Editor } from '@monaco-editor/react';
import { useColorMode } from '@docusaurus/theme-common';
import type { MetaType } from '@open-resource-discovery/metadata-renderer';
import { fileExamples, type FileFormats } from '@site/src/components/Playground/example';
import style from './editorComponent.module.css';

export type MetaTypeChoice = MetaType | 'auto' | '';

export interface EditorHandle {
    copy: () => Promise<void>;
    clear: () => void;
}

type Props = {
    fileFormat: FileFormats;
    onFileFormatChange: (f: FileFormats) => void;
    isEmpty: boolean;
    onIsEmptyChange: (isEmpty: boolean) => void;
    onChange: (value: string) => void;
    onExampleSelect?: () => void;
};

const EditorComponent = forwardRef<EditorHandle, Props>(function EditorComponent(
    { fileFormat, onFileFormatChange, isEmpty, onIsEmptyChange, onChange, onExampleSelect },
    ref,
) {
    const { colorMode } = useColorMode();
    const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
    const pendingExample = useRef<string | null>(null);
    const latestValue = useRef('');
    const changeTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        return () => {
            if (changeTimeout.current !== null) clearTimeout(changeTimeout.current);
        };
    }, []);

    useImperativeHandle(ref, () => ({
        copy: async () => {
            const value = editorRef.current?.getValue() ?? latestValue.current;
            await navigator.clipboard.writeText(value);
        },
        clear: () => {
            pendingExample.current = null;
            latestValue.current = '';
            if (editorRef.current) {
                editorRef.current.setValue('');
            } else {
                onIsEmptyChange(true);
                onChange('');
            }
        },
    }));

    function handleEditorDidMount(editor: monaco.editor.IStandaloneCodeEditor) {
        editorRef.current = editor;
        if (pendingExample.current !== null) {
            editor.setValue(pendingExample.current);
            pendingExample.current = null;
        }
    }

    function handleEditorChange(value: string | undefined) {
        latestValue.current = value ?? '';
        onIsEmptyChange(!value);

        if (changeTimeout.current !== null) clearTimeout(changeTimeout.current);
        changeTimeout.current = setTimeout(() => {
            onChange(value ?? '');
        }, 500);
    }

    return (
        <div className={style.container}>
            {isEmpty ? (
                <div className={style['empty-state']}>
                    <div className={style.emptyStateContent}>
                        <h3>Paste your document here</h3>
                        <span className={style.label}>or choose an example below</span>
                        <div className={style.examples}>
                            {fileExamples.map((example) => (
                                <button
                                    type="button"
                                    className={style['example-button']}
                                    key={example.name}
                                    onClick={() => {
                                        onFileFormatChange(example.extension);
                                        latestValue.current = example.content;
                                        if (editorRef.current) {
                                            editorRef.current.setValue(example.content);
                                        } else {
                                            pendingExample.current = example.content;
                                        }
                                        // Examples should render immediately instead of waiting for the typing debounce.
                                        if (changeTimeout.current !== null) clearTimeout(changeTimeout.current);
                                        onIsEmptyChange(false);
                                        onChange(example.content);
                                        onExampleSelect?.();
                                    }}
                                >
                                    {colorMode === 'dark' ? example.image.dark : example.image.light}
                                    {example.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            ) : null}
            <div className={style.editorWrapper}>
                <Editor
                    height="100%"
                    language={fileFormat}
                    theme={colorMode === 'dark' ? 'vs-dark' : 'light'}
                    onMount={handleEditorDidMount}
                    onChange={handleEditorChange}
                    options={{
                        automaticLayout: true,
                        lineNumbers: 'on',
                        lineNumbersMinChars: 3,
                        ariaLabel: 'Metadata document editor',
                        minimap: {
                            enabled: false,
                        },
                        hover: {
                            delay: 500,
                            sticky: false,
                        },
                        tabSize: 2,
                        scrollBeyondLastLine: false,
                        scrollbar: {
                            vertical: 'auto',
                            horizontal: 'auto',
                            verticalScrollbarSize: 10,
                            horizontalScrollbarSize: 10,
                            alwaysConsumeMouseWheel: false,
                        },
                        padding: {
                            top: 10,
                            bottom: 10,
                        },
                    }}
                />
            </div>
        </div>
    );
});

export default EditorComponent;
