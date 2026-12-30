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

// Quill 클래스 (img 요소로 blot 을 찾는 Quill.find, 붙여 넣은 서식을 거르는 Delta 용). quill 은 SSR 에서 불러오면 에러가 나서 react-quill-new 를 불러올 때 받아둔다
let Quill = null;

// dynamic : react-quill-new 내부 코드중에 csr 기반 코드가 있어서 ssr에서 에러나지 않도록 csr로만 동작하라는 의미로 dynamic이란걸 써줘야한다고함
const ReactQuill = dynamic(
    async () => {
        const {default: RQ} = await import("react-quill-new")
        Quill = RQ.Quill;
        // 툴바 버튼 내용은 ui/icons 에 등록된 이름으로 채워진다. HTML 편집 버튼은 아이콘 대신 글자로 표시
        Quill.import('ui/icons').html = 'HTML';

        // Quill 2 가 늘 붙이는 uploader 를 바꾼다 (Quill 1 에는 없던 모듈이다)
        // - 원래 uploader 는 본문에 놓는 drop 을 모두 막아서(preventDefault), 웹페이지의 글을 끌어다 놓으면 아무것도 들어가지 않는다.
        //   drop 은 듣지 않는다. 끌어다 놓은 파일은 dropImages 가 업로드해서 넣고, 다른 곳에서 끌어온 글은 dropText 가 붙여넣기처럼 넣는다
        // - Quill 붙여넣기는 웹페이지에서 복사한 이미지(img 하나와 그 파일)를 upload 로 넘긴다. 원래 uploader 처럼 base64 로 넣지 않고 업로드해서 넣는다
        const Module = Quill.import('core/module');
        Quill.register('modules/uploader', class extends Module {
            upload(range, files) {
                const imageFiles = getImageFiles(files);
                if (imageFiles.length > 0) insertImages(this.quill, imageFiles);
            }
        }, true);

        // 컴포넌트에다 ref props를 전달할 수 없어서 forwardedRef라는거 써줘야한다함
        return ({forwardedRef, ...props}) => <RQ ref={forwardedRef} {...props} />
    },
    {
        ssr: false,
    }
)

// 이미지 파일만 추린다 (드래그/붙여넣기는 파일 선택창의 accept 제한이 없어서 직접 거른다)
const getImageFiles = (fileList) => Array.from(fileList).filter((file) => file.type.startsWith('image/'));

// 파일 탐색기나 캡처 도구에서 온 파일인지. 웹페이지 안의 이미지나 글을 끌거나 복사하면 text/html 이 같이 오므로 기존 동작(Quill 붙여넣기 등)에 맡긴다
const isFileTransfer = (dataTransfer) => {
    const types = Array.from(dataTransfer.types);
    return types.includes('Files') && !types.includes('text/html');
};

// 서버가 거절한 업로드(422 형식, 크기, 403 업로드 횟수 제한)는 axiosInstance 가 서버 문구로 알린다
const SERVER_ALERTED_STATUSES = [403, 422];

// 이미지를 업로드해서 커서 위치에 순서대로 넣는다 (툴바 파일 선택, 드래그, 붙여넣기 공통)
const insertImages = async (editor, files) => {
    // 여러 장이면 병렬 업로드 후 선택한 순서대로 삽입
    let responses;
    try {
        responses = await Promise.all(files.map((file) => imagesApi.store({file})));
    } catch (error) {
        // 사진 업로드는 비회원 API 라 응답이 없거나 서버 오류일 때 알리는 곳이 없어 여기서 알린다 (axiosInstance 의 GUEST_API_PATHS)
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

// 화면 좌표의 캐럿 위치 (Chrome/Safari 는 caretRangeFromPoint, Firefox 는 caretPositionFromPoint 만 지원)
const getCaretRange = (x, y) => {
    if (document.caretRangeFromPoint) return document.caretRangeFromPoint(x, y);
    const position = document.caretPositionFromPoint(x, y);
    if (position === null) return null;
    const range = document.createRange();
    range.setStart(position.offsetNode, position.offset);
    return range;
};

// 드롭한 지점으로 커서를 옮긴다. 위치를 못 찾으면 그대로 두어 기존 커서 위치에 들어가게 한다
const moveCaretToPoint = (editor, x, y) => {
    const caretRange = getCaretRange(x, y);
    if (caretRange === null || !editor.root.contains(caretRange.startContainer)) return;
    const selection = document.getSelection();
    selection.removeAllRanges();
    selection.addRange(caretRange);
    editor.update();
};

// 이미지 중 에디터 스크롤 영역 안에 보이는 부분의 좌표 (.ql-container 기준). 스크롤로 전부 가려졌으면 null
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

// 붙여 넣은 글, HTML 편집창의 글, 저장된 본문을 에디터 서식으로 바꿀 때(Quill clipboard) 색 목록(EDITOR_TEXT_COLORS) 밖의 글자 색과 바탕색을 지운다
// 게시글은 밝은 화면과 다크 화면에서 같은 색으로 그려져서 목록 밖의 색(붙여 넣은 글의 검은 글자, 흰 바탕)은 한쪽 화면에서 글자가 보이지 않을 수 있다 (EditorContent 도 같은 기준으로 거른다)
//   서식 줄 색 고르기는 목록의 색만 보여준다. 색을 지운 글자는 감싼 글의 색(목록의 색이 아니면 기본 색)을 따른다
const removeUnlistedColorFormats = (node, delta) => {
    const Delta = Quill.import('delta');
    return delta.reduce((nextDelta, op) => {
        const attributes = {...op.attributes};
        delete attributes.background;
        if (attributes.color !== undefined && !isEditorTextColor(attributes.color)) delete attributes.color;
        return nextDelta.insert(op.insert, attributes);
    }, new Delta());
};

// Quill clipboard 의 요소 노드 matcher 자리 (Node.ELEMENT_NODE). 모듈 설정은 서버 렌더링에서도 만들어지는데 서버에는 Node 가 없어 값으로 둔다
const ELEMENT_NODE = 1;

// HTML 편집창에서 읽기 쉽게 문단마다 줄바꿈 (문단 사이 줄바꿈은 에디터에 반영할 때 무시된다)
const formatHtml = (html) => html.replace(/(<\/(?:p|h[1-6]|ol|ul|blockquote|pre)>)/g, '$1\n');

// 서식 줄 버튼의 aria-label. Quill 은 영어 서식 이름(bold, list: ordered)을 붙인다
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

// 서식 줄 드롭다운(글자 크기, 글자 색, 정렬)과 그 항목의 aria-label. Quill 은 붙이지 않는다. 항목 키는 항목 값이고 기본값 항목은 '' 다
// 글자 크기 항목은 input-editor.css 가 보여주는 글자(작게, 보통, 크게, 아주 크게)를 스크린 리더가 읽어서 따로 붙이지 않는다
const TOOLBAR_PICKER_LABELS = {
    size: {label: '글자 크기', items: {}},
    color: {label: '글자 색', items: {'': '기본 색', ...Object.fromEntries(EDITOR_TEXT_COLORS.map((color) => [color.value, color.label]))}},
    align: {label: '정렬', items: {'': '왼쪽 정렬', center: '가운데 정렬', right: '오른쪽 정렬', justify: '양쪽 정렬'}},
};

// 다크 모드의 서식 줄, 드롭다운, 링크 툴팁, 인라인 코드 색. input-editor.css 의 --input-editor-theme-* 변수로 넘기고, 변수가 없으면 snow 테마 색이다
const darkThemeClassName = [
    'dark:[--input-editor-theme-border-color:var(--prot-dark-border-default)]',
    'dark:[--input-editor-theme-icon-color:var(--prot-dark-text-secondary)]',
    'dark:[--input-editor-theme-popup-background:var(--prot-dark-surface-elevated)]',
    'dark:[--input-editor-theme-text-color:var(--prot-dark-text-primary)]',
    'dark:[--input-editor-theme-link-color:var(--prot-dark-text-primary)]',
    'dark:[--input-editor-theme-code-background:var(--prot-dark-surface-selected)]',
    'dark:[--input-editor-theme-shadow-color:transparent]',
].join(' ');

// labelledBy: 칸 이름 글자의 id. 글 칸(contenteditable)은 label 로 잇지 못해 이 id 로 잇는다 (없으면 잇지 않는다)
export default function InputEditor({form, setForm, name = "description", height = 600, labelledBy = null, placeholder}) {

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

    // 입력한 HTML 을 Quill 이 지원하는 형식으로 바꿔 에디터에 반영 (에디터 onChange 로 폼 값도 갱신된다)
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

        // 이미지를 클릭(우클릭 포함)하면 그 이미지 하나를 선택 범위로 잡는다
        // 기본 동작은 이미지 앞뒤에 커서만 놓여서 선택과 삭제가 안 됐음. 선택되면 Delete/Backspace, 잘라내기, 삭제 버튼으로 지울 수 있다
        const selectImage = (event) => {
            if (event.target.tagName !== 'IMG') return;
            // silent: 긴 이미지를 클릭했을 때 선택 영역을 보여주려고 이미지 맨 위로 스크롤이 튀는 것을 막는다
            editor.setSelection(editor.getIndex(Quill.find(event.target)), 1, 'silent');
            selectedImageRef.current = event.target;
            updateImageBox();
        };

        // 선택한 이미지가 지워지거나 선택이 다른 곳으로 옮겨지면 해제하고, 그 외 변경은 위치만 다시 계산
        // 포커스가 에디터 밖으로 빠질 때(range null)는 유지해서 삭제 버튼을 누르는 순간 버튼이 사라지지 않게 한다
        const syncSelectedImage = (eventName, range) => {
            const image = selectedImageRef.current;
            if (image === null) return;
            const isDeleted = !image.isConnected;
            const isMoved = !isDeleted && eventName === 'selection-change' && range !== null
                && !(range.length === 1 && range.index === editor.getIndex(Quill.find(image)));
            if (isDeleted || isMoved) selectedImageRef.current = null;
            updateImageBox();
        };

        // 파일을 끌어다 놓을 수 있게 기본 동작(드롭 거부, 브라우저가 파일 열기)을 막는다
        const allowFileDrop = (event) => {
            if (!isFileTransfer(event.dataTransfer)) return;
            event.preventDefault();
            setIsDragOver(true);
        };

        // 에디터 안의 요소 사이를 지날 때도 발생하므로 에디터 밖으로 나갈 때만 해제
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

        // 다른 웹페이지나 프로그램에서 끌어다 놓은 글은 붙여넣기처럼 Quill clipboard 로 바꿔 놓은 자리에 넣는다
        // 브라우저 기본 동작에 맡기면 끌어온 HTML 이 본문에 그대로 들어가 색 목록 밖의 글자 색과 바탕색(removeUnlistedColorFormats 가 거르는 것)이 남는다
        // 본문 안의 글은 Quill 이 끌기 시작(dragstart)을 막아서(quill/blots/scroll.js 의 handleDragStart) 끌어 옮길 수 없다. 그래서 본문에 놓이는 글은 모두 다른 곳에서 온 글이다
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

        // 캡처한 이미지나 탐색기에서 복사한 이미지 파일을 붙여넣으면 업로드해서 삽입
        // 캡처 단계로 Quill 의 붙여넣기 처리보다 먼저 받고, preventDefault 하면 Quill 은 이 붙여넣기를 건너뛴다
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

    // 서식 줄 버튼, 드롭다운의 aria-label 과 링크 툴팁 주소 칸의 placeholder 를 한국어로 바꾼다. 화면에 보이는 글자(글자 크기 목록, 툴팁 문구)는 input-editor.css 가 바꾼다
    useEffect(() => {
        if (!editor) return;
        const toolbar = editor.getModule('toolbar').container;
        toolbar.querySelectorAll('button').forEach((button) => {
            // Quill 이 붙인 영어 이름을 남겨 두고 그것으로 찾는다. 같은 서식 줄에서 다시 돌아도(개발 서버의 Fast Refresh) 바꾼 한국어 이름으로 찾지 않게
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
        // 본문의 링크를 누르면 뜨는 툴팁에서 수정을 누르고 주소를 비웠을 때 보이는 placeholder (Quill 기본값은 https://quilljs.com)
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
                    // HTML 편집 모드 전환. 들어갈 때 현재 에디터 내용을 편집창에 채운다
                    // 빈 에디터(내용 길이 1 = 빈 줄 하나)면 바로 붙여넣을 수 있게 비워둔다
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
            // Tab 은 탭 문자를 넣지 않고 브라우저 기본 동작대로 다음 칸으로 넘어간다 (키보드로 폼을 옮겨 다닐 수 있게)
            //   목록, 인용, 들여쓴 줄의 맨 앞이거나 그 줄의 글을 선택했을 때와 코드 블록(붙여 넣은 pre) 안에서는 Quill 기본 동작대로 들여쓴다
            keyboard: {
                bindings: {
                    tab: false,
                },
            },
        }),
        []
    );

    // source: Quill 변경 출처 ('user' 사용자 입력, 'api' 값 불러오기/정규화)
    // 사용자 입력은 바로 반영한다. 값을 불러와 바뀐 내용은 react-quill-new 가 렌더 도중(shouldComponentUpdate)에 onChange 를 부르므로
    // 부모 상태 변경을 다음 틱으로 미룬다. 첫 변경을 출처와 상관없이 미루면, 그 사이 다른 칸을 바꿀 때 부모가 옛 값으로 다시 그려
    // 에디터를 덮고 늦게 도는 반영이 옛 값을 저장한다 (첫 입력한 본문이 '<p><br></p>' 로 저장됨)
    const onChange = (data, delta, source) => {
        if (source === 'user') {
            setForm({...form, [name]: data});
            return;
        }
        setTimeout(() => setForm({...form, [name]: data}));
    };

    return (
        <>
            {/* 루트에 height만 주면 툴바 높이만큼 편집 영역이 넘치므로 flex로 컨테이너가 나머지를 채우게 처리 */}
            {/* useSemanticHTML false: 저장값을 에디터 HTML 그대로 받는다. 기본값(getSemanticHTML)은 Quill 2.0.3 에서 공백을 모두 &nbsp; 로 바꿔 긴 글이 줄바꿈되지 않는다 */}
            {/* 다크 모드 색은 변수로 넘긴다 (darkThemeClassName, input-editor.css) */}
            <ReactQuill
                forwardedRef={setQuillRef}
                value={form[name]}
                onChange={onChange}
                useSemanticHTML={false}
                modules={modules}
                theme="snow"
                placeholder={placeholder}
                style={{height}}
                className={`input-editor${htmlSource !== null ? ' is-html-mode' : ''} flex flex-col [&_.ql-container]:min-h-0 [&_.ql-container]:flex-1 [&_.ql-container]:overflow-y-auto ${darkThemeClassName}`}
            />

            {/* 선택 테두리, 드래그 안내, HTML 편집창은 본문 영역(.ql-container, position: relative) 위에 겹쳐 그린다 */}
            {editor && createPortal(
                <>
                    {imageBox && !isDragOver && htmlSource === null && (
                        <div style={{position: 'absolute', ...imageBox, border: '2px solid #06c', boxSizing: 'border-box', pointerEvents: 'none'}}>
                            {/* mousedown 기본 동작을 막아 에디터 포커스와 선택을 유지한 채 삭제 */}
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
                    {/* 바탕과 글자 색은 글 칸을 따른다 (다크 모드에서 흰 상자로 보이지 않게) */}
                    {htmlSource !== null && (
                        <textarea value={htmlSource} onChange={changeHtmlSource} autoFocus spellCheck={false}
                                  placeholder="HTML 코드를 입력하거나 붙여넣으세요."
                                  style={{position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', padding: '12px 15px', border: 0, outline: 'none', resize: 'none', boxSizing: 'border-box', background: 'transparent', color: 'inherit', fontFamily: 'Consolas, Monaco, monospace', fontSize: 13, lineHeight: 1.5}}/>
                    )}
                </>,
                editor.container
            )}

            {/* 서식 줄의 이미지 버튼이 누르는 파일 입력칸. 자리를 차지하지 않게 숨기고, 서버가 받는 사진 형식만 고를 수 있게 한다 */}
            <input type="file" accept={IMAGE_UPLOAD_ACCEPT} ref={inputRef} onChange={changeImg} style={{display: 'none'}}/>
        </>
    );
}
