import React from 'react';
import sanitizeHtml from 'sanitize-html';
import {isEditorTextColor} from "@/lib/util/utils";

// style 에서 글자 색은 에디터 색 목록(EDITOR_TEXT_COLORS)의 색만 남기고 바탕색은 지운다. 게시글 글자가 밝은 화면이나 다크 화면에서 바탕에 묻혀 안 보이는 일이 없게 한다
// 지금 에디터는 목록 밖의 색과 바탕색을 넣지 않는다. 그 전에 저장한 본문(붙여 넣은 글의 검은 글자, 흰 바탕)도 같게 그리려고 여기서도 거른다
//   거르는 것은 style 의 color, background, background-color 와 font 태그의 color 다. 에디터가 만들지 않는 색(ql-color-* 클래스 등)은 보지 않는다
// parseStyleAttributes 를 꺼서 sanitize-html 이 style 을 해석하지 않으므로 선언을 ; 로 나눠 직접 거른다
const filterColorStyle = (style) => style.split(';').filter(declaration => {
  const separatorIndex = declaration.indexOf(':');
  if (separatorIndex === -1) return declaration.trim() !== '';
  const property = declaration.slice(0, separatorIndex).trim().toLowerCase();
  if (property === 'background' || property === 'background-color') return false;
  if (property === 'color') return isEditorTextColor(declaration.slice(separatorIndex + 1));
  return true;
}).join(';');

// 모든 태그의 style 과 font 태그의 color 속성에서 목록 밖의 색을 지운다
const removeUnlistedColors = (tagName, attribs) => {
  const nextAttribs = {...attribs};
  if (nextAttribs.style !== undefined) nextAttribs.style = filterColorStyle(nextAttribs.style);
  if (tagName === 'font' && nextAttribs.color !== undefined && !isEditorTextColor(nextAttribs.color)) delete nextAttribs.color;
  return {tagName, attribs: nextAttribs};
};

// 에디터(InputEditor)로 저장한 HTML 을 그대로 출력하면 본문에 심은 스크립트가 방문자 브라우저에서 실행된다
// 출력 직전에 허용한 태그와 속성만 남긴다. script, 이벤트 속성(onclick 등), javascript: 주소는 지워진다
// 서버 렌더링과 브라우저에서 같은 결과가 나오도록 DOM 없이 동작하는 sanitize-html 을 쓴다
const SANITIZE_OPTIONS = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    'img', 'picture', 'source', 'video', 'audio', 'iframe',
    'del', 'ins', 'details', 'summary', 'center', 'font', 'strike', 'big',
  ],
  allowedAttributes: {
    '*': ['class', 'style', 'title', 'align', 'valign', 'width', 'height', 'dir', 'lang', 'data-list', 'data-checked'],
    a: ['href', 'target', 'rel'],
    img: ['src', 'srcset', 'alt', 'loading'],
    source: ['src', 'srcset', 'type', 'media'],
    video: ['src', 'poster', 'controls', 'autoplay', 'muted', 'loop', 'playsinline', 'preload'],
    audio: ['src', 'controls', 'loop', 'preload'],
    iframe: ['src', 'frameborder', 'allow', 'allowfullscreen'],
    font: ['color', 'size', 'face'],
    table: ['border', 'cellpadding', 'cellspacing'],
    td: ['colspan', 'rowspan'],
    th: ['colspan', 'rowspan', 'scope'],
    col: ['span'],
    colgroup: ['span'],
    ol: ['start', 'type'],
    li: ['value'],
  },
  allowedSchemes: ['http', 'https', 'mailto', 'tel'],
  // 예전 에디터로 본문에 직접 넣은 이미지(data: 주소)는 img 에서만 허용한다
  allowedSchemesByTag: {
    img: ['http', 'https', 'data'],
  },
  // 끼워 넣는 영상은 아래 주소에서 오는 것만 남긴다. 다른 주소의 iframe 은 src 가 지워진다
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
  // style 해석은 서버에서만 동작해 서버와 브라우저의 결과가 달라지므로 끈다 (style 값은 글자 색, 바탕색만 거르고 그대로 통과한다)
  parseStyleAttributes: false,
  transformTags: {
    '*': removeUnlistedColors,
  },
};

const EditorContent = ({ description }) => {
  return (
    <div className="ql-snow solution-detail">
      <div className="ql-editor">
        <div className="editor-wrap" dangerouslySetInnerHTML={{ __html: sanitizeHtml(description, SANITIZE_OPTIONS) }} />
      </div>
    </div>
  );
};

export default EditorContent;
