"use client";
import React, {useState, useRef, useEffect, useMemo, useCallback} from 'react';
import {createPortal} from 'react-dom';
import Error from "@/components/Error";
import imagesApi from "@/lib/api/imagesApi";
import {showAlert} from "@/lib/util/dialog";
import {EDITOR_TEXT_COLORS, IMAGE_UPLOAD_ACCEPT} from "@/lib/util/constants";
import {isEditorTextColor} from "@/lib/util/utils";
import dynamic from "next/dynamic";
import 'react-quill-new/dist/quill.snow.css';
import "@/public/css/input-editor.css";

let Quill = null;

const ReactQuill = dynamic(
    async () => {
        const {default: RQ} = await import("react-quill-new")
        Quill = RQ.Quill;
        Quill.import('ui/icons').html = 'HTML';

        const Module = Quill.import('core/module');
        Quill.register('modules/uploader', class extends Module {
            upload(range, files) {
                const imageFiles = getImageFiles(files);
                if (imageFiles.length > 0) insertImages(this.quill, imageFiles);
            }
        }, true);

        return ({forwardedRef, ...props}) => <RQ ref={forwardedRef} {...props} />
    },
    {
        ssr: false,
    }
)

const getImageFiles = (fileList) => Array.from(fileList).filter((file) => file.type.startsWith('image/'));

const isFileTransfer = (dataTransfer) => {
    const types = Array.from(dataTransfer.types);
    return types.includes('Files') && !types.includes('text/html');
};

const SERVER_ALERTED_STATUSES = [403, 422];

const insertImages = async (editor, files) => {
    let responses;
    try {
        responses = await Promise.all(files.map((file) => imagesApi.store({file})));
    } catch (error) {
        if (!SERVER_ALERTED_STATUSES.includes(error.response?.status)) showAlert({title: '이미지를 업로드하지 못했습니다. 다시 시도해주세요.'});
        return;
    }
    const urls = responses.map((response) => response.data);

    const range = editor.getSelection(true);
    let index = range.index;
    urls.forEach((url) => {
        editor.insertEmbed(index, 'image', url, 'user');
        index += 1;
    });
    editor.setSelection(index);
};

const getCaretRange = (x, y) => {
    if (document.caretRangeFromPoint) return document.caretRangeFromPoint(x, y);
    const position = document.caretPositionFromPoint(x, y);
    if (position === null) return null;
    const range = document.createRange();
    range.setStart(position.offsetNode, position.offset);
    return range;
};

const moveCaretToPoint = (editor, x, y) => {
    const caretRange = getCaretRange(x, y);
    if (caretRange === null || !editor.root.contains(caretRange.startContainer)) return;
    const selection = document.getSelection();
    selection.removeAllRanges();
    selection.addRange(caretRange);
    editor.update();
};

const getVisibleImageBox = (editor, image) => {
    const containerRect = editor.container.getBoundingClientRect();
    const editorRect = editor.root.getBoundingClientRect();
    const imageRect = image.getBoundingClientRect();
    const top = Math.max(imageRect.top, editorRect.top);
    const bottom = Math.min(imageRect.bottom, editorRect.bottom);
    const left = Math.max(imageRect.left, editorRect.left);
    const right = Math.min(imageRect.right, editorRect.right);
    if (bottom <= top || right <= left) return null;
    return {
        top: top - containerRect.top - editor.container.clientTop,
        left: left - containerRect.left - editor.container.clientLeft,
        width: right - left,
        height: bottom - top,
    };
};

const removeUnlistedColorFormats = (node, delta) => {
    const Delta = Quill.import('delta');
    return delta.reduce((nextDelta, op) => {
        const attributes = {...op.attributes};
        delete attributes.background;
        if (attributes.color !== undefined && !isEditorTextColor(attributes.color)) delete attributes.color;
        return nextDelta.insert(op.insert, attributes);
    }, new Delta());
};

const ELEMENT_NODE = 1;

const formatHtml = (html) => html.replace(/(<\/(?:p|h[1-6]|ol|ul|blockquote|pre)>)/g, '$1\n');

const TOOLBAR_BUTTON_LABELS = {
    'bold': '굵게',
    'italic': '기울임',
    'underline': '밑줄',
    'strike': '취소선',
    'blockquote': '인용',
    'list: ordered': '번호 목록',
    'list: bullet': '글머리 목록',
    'indent: -1': '내어쓰기',
    'indent: +1': '들여쓰기',
    'image': '이미지',
    'html': 'HTML 편집',
};

const TOOLBAR_PICKER_LABELS = {
    size: {label: '글자 크기', items: {}},
    color: {label: '글자 색', items: {'': '기본 색', ...Object.fromEntries(EDITOR_TEXT_COLORS.map((color) => [color.value, color.label]))}},
    align: {label: '정렬', items: {'': '왼쪽 정렬', center: '가운데 정렬', right: '오른쪽 정렬', justify: '양쪽 정렬'}},
};

const darkThemeClassName = [
    'dark:[--input-editor-theme-border-color:var(--prot-dark-border-default)]',
    'dark:[--input-editor-theme-icon-color:var(--prot-dark-text-secondary)]',
    'dark:[--input-editor-theme-popup-background:var(--prot-dark-surface-elevated)]',
    'dark:[--input-editor-theme-text-color:var(--prot-dark-text-primary)]',
    'dark:[--input-editor-theme-link-color:var(--prot-dark-text-primary)]',
    'dark:[--input-editor-theme-code-background:var(--prot-dark-surface-selected)]',
    'dark:[--input-editor-theme-shadow-color:transparent]',
].join(' ');

export default function InputEditor({form, setForm, name = "description", height = 600, labelledBy = null}) {

    const [editor, setEditor] = useState(null);
    const [imageBox, setImageBox] = useState(null);
    const [isDragOver, setIsDragOver] = useState(false);
    const [htmlSource, setHtmlSource] = useState(null);
    const quillRef = useRef(null);
    const inputRef = useRef(null);
    const selectedImageRef = useRef(null);

    const setQuillRef = useCallback((instance) => {
        quillRef.current = instance;
        setEditor(instance ? instance.getEditor() : null);
    }, []);

    const changeImg = (event) => {
        insertImages(editor, Array.from(event.target.files));
    };

    const deleteSelectedImage = () => {
        editor.deleteText(editor.getIndex(Quill.find(selectedImageRef.current)), 1, 'user');
    };

    const changeHtmlSource = (event) => {
        setHtmlSource(event.target.value);
        editor.setContents(editor.clipboard.convert({html: event.target.value}), 'user');
    };

    useEffect(() => {
        if (!editor) return;
        const root = editor.root;

        const updateImageBox = () => {
            const image = selectedImageRef.current;
            setImageBox(image === null ? null : getVisibleImageBox(editor, image));
        };

        const selectImage = (event) => {
            if (event.target.tagName !== 'IMG') return;
            editor.setSelection(editor.getIndex(Quill.find(event.target)), 1, 'silent');
            selectedImageRef.current = event.target;
            updateImageBox();
        };

        const syncSelectedImage = (eventName, range) => {
            const image = selectedImageRef.current;
            if (image === null) return;
            const isDeleted = !image.isConnected;
            const isMoved = !isDeleted && eventName === 'selection-change' && range !== null
                && !(range.length === 1 && range.index === editor.getIndex(Quill.find(image)));
            if (isDeleted || isMoved) selectedImageRef.current = null;
            updateImageBox();
        };

        const allowFileDrop = (event) => {
            if (!isFileTransfer(event.dataTransfer)) return;
            event.preventDefault();
            setIsDragOver(true);
        };

        const leaveFileDrag = (event) => {
            if (root.contains(event.relatedTarget)) return;
            setIsDragOver(false);
        };

        const dropImages = (event) => {
            if (!isFileTransfer(event.dataTransfer)) return;
            event.preventDefault();
            setIsDragOver(false);
            const files = getImageFiles(event.dataTransfer.files);
            if (files.length === 0) {
                showAlert({title: '이미지 파일만 업로드할 수 있습니다.'});
                return;
            }

            moveCaretToPoint(editor, event.clientX, event.clientY);
            insertImages(editor, files);
        };

        const dropText = (event) => {
            if (isFileTransfer(event.dataTransfer)) return;
            const html = event.dataTransfer.getData('text/html');
            const text = event.dataTransfer.getData('text/plain');
            if (html === '' && text === '') return;

            event.preventDefault();
            moveCaretToPoint(editor, event.clientX, event.clientY);
            const range = editor.getSelection(true);
            editor.clipboard.onPaste({index: range.index, length: 0}, {html, text});
        };

        const pasteImages = (event) => {
            if (!isFileTransfer(event.clipboardData)) return;
            const files = getImageFiles(event.clipboardData.files);
            if (files.length === 0) return;

            event.preventDefault();
            insertImages(editor, files);
        };

        root.addEventListener('click', selectImage);
        root.addEventListener('contextmenu', selectImage);
        root.addEventListener('scroll', updateImageBox);
        root.addEventListener('load', updateImageBox, true);
        root.addEventListener('dragover', allowFileDrop);
        root.addEventListener('dragleave', leaveFileDrag);
        root.addEventListener('drop', dropImages);
        root.addEventListener('drop', dropText);
        root.addEventListener('paste', pasteImages, true);
        editor.on('editor-change', syncSelectedImage);
        const resizeObserver = new ResizeObserver(updateImageBox);
        resizeObserver.observe(root);

        return () => {
            root.removeEventListener('click', selectImage);
            root.removeEventListener('contextmenu', selectImage);
            root.removeEventListener('scroll', updateImageBox);
            root.removeEventListener('load', updateImageBox, true);
            root.removeEventListener('dragover', allowFileDrop);
            root.removeEventListener('dragleave', leaveFileDrag);
            root.removeEventListener('drop', dropImages);
            root.removeEventListener('drop', dropText);
            root.removeEventListener('paste', pasteImages, true);
            editor.off('editor-change', syncSelectedImage);
            resizeObserver.disconnect();
        };
    }, [editor]);

    useEffect(() => {
        if (!editor) return;
        const toolbar = editor.getModule('toolbar').container;
        toolbar.querySelectorAll('button').forEach((button) => {
            button.dataset.formatLabel ??= button.getAttribute('aria-label');
            button.setAttribute('aria-label', TOOLBAR_BUTTON_LABELS[button.dataset.formatLabel]);
        });
        Object.entries(TOOLBAR_PICKER_LABELS).forEach(([format, {label, items}]) => {
            const picker = toolbar.querySelector(`.ql-picker.ql-${format}`);
            picker.querySelector('.ql-picker-label').setAttribute('aria-label', label);
            picker.querySelectorAll('.ql-picker-item').forEach((item) => {
                const itemLabel = items[item.getAttribute('data-value') ?? ''];
                if (itemLabel !== undefined) item.setAttribute('aria-label', itemLabel);
            });
        });
        editor.theme.tooltip.textbox.setAttribute('data-link', 'https://');
    }, [editor]);

    useEffect(() => {
        if (!editor || labelledBy === null) return;
        editor.root.setAttribute('role', 'textbox');
        editor.root.setAttribute('aria-multiline', 'true');
        editor.root.setAttribute('aria-labelledby', labelledBy);
    }, [editor, labelledBy]);

    const modules = useMemo(
        () => ({
            toolbar: {
                container: [
                    ["bold", "italic", "underline", "strike", "blockquote"],
                    [{size: ["small", false, "large", "huge"]}, {color: [false, ...EDITOR_TEXT_COLORS.map((color) => color.value)]}],
                    [
                        {list: "ordered"},
                        {list: "bullet"},
                        {indent: "-1"},
                        {indent: "+1"},
                        {align: []},
                    ],
                    ["image"],
                    ["html"],
                ],
                handlers: {
                    image: () => {
                        inputRef.current.click()
                    },
                    html: () => {
                        const quillEditor = quillRef.current.getEditor();
                        const initialSource = quillEditor.getLength() === 1 ? '' : formatHtml(quillEditor.root.innerHTML);
                        setHtmlSource((source) => (source === null ? initialSource : null));
                    },
                },
            },
            clipboard: {
                matchers: [[ELEMENT_NODE, removeUnlistedColorFormats]],
            },
            keyboard: {
                bindings: {
                    tab: false,
                },
            },
        }),
        []
    );

    const onChange = (data, delta, source) => {
        if (source === 'user') {
            setForm({...form, [name]: data});
            return;
        }
        setTimeout(() => setForm({...form, [name]: data}));
    };

    return (
        <>
            <ReactQuill
                forwardedRef={setQuillRef}
                value={form[name]}
                onChange={onChange}
                useSemanticHTML={false}
                modules={modules}
                theme="snow"
                style={{height}}
                className={`input-editor${htmlSource !== null ? ' is-html-mode' : ''} flex flex-col [&_.ql-container]:min-h-0 [&_.ql-container]:flex-1 [&_.ql-container]:overflow-y-auto ${darkThemeClassName}`}
            />

            {editor && createPortal(
                <>
                    {imageBox && !isDragOver && htmlSource === null && (
                        <div style={{position: 'absolute', ...imageBox, border: '2px solid #06c', boxSizing: 'border-box', pointerEvents: 'none'}}>
                            <button type="button" onMouseDown={(event) => event.preventDefault()} onClick={deleteSelectedImage}
                                    style={{position: 'absolute', top: 8, right: 8, padding: '5px 10px', border: 0, borderRadius: 4, background: 'rgba(0, 0, 0, 0.7)', color: '#fff', fontSize: 12, lineHeight: '16px', cursor: 'pointer', pointerEvents: 'auto'}}>
                                이미지 삭제
                            </button>
                        </div>
                    )}
                    {isDragOver && (
                        <div style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '2px dashed #06c', boxSizing: 'border-box', background: 'rgba(0, 102, 204, 0.08)', color: '#06c', fontSize: 14, fontWeight: 700, pointerEvents: 'none'}}>
                            놓은 위치에 이미지가 업로드됩니다
                        </div>
                    )}
                    {htmlSource !== null && (
                        <textarea value={htmlSource} onChange={changeHtmlSource} autoFocus spellCheck={false}
                                  placeholder="HTML 코드를 입력하거나 붙여넣으세요."
                                  style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', padding: '12px 15px', border: 0, outline: 'none', resize: 'none', boxSizing: 'border-box', background: 'transparent', color: 'inherit', fontFamily: 'Consolas, Monaco, monospace', fontSize: 13, lineHeight: 1.5}}/>
                    )}
                </>,
                editor.container
            )}

            <input type="file" accept={IMAGE_UPLOAD_ACCEPT} ref={inputRef} onChange={changeImg} style={{display: 'none'}}/>
        </>
    );
}
