import React from 'react';
import sanitizeHtml from 'sanitize-html';
import {isEditorTextColor} from "@/lib/util/utils";

const filterColorStyle = (style) => style.split(';').filter(declaration => {
  const separatorIndex = declaration.indexOf(':');
  if (separatorIndex === -1) return declaration.trim() !== '';
  const property = declaration.slice(0, separatorIndex).trim().toLowerCase();
  if (property === 'background' || property === 'background-color') return false;
  if (property === 'color') return isEditorTextColor(declaration.slice(separatorIndex + 1));
  return true;
}).join(';');

const removeUnlistedColors = (tagName, attribs) => {
  const nextAttribs = {...attribs};
  if (nextAttribs.style !== undefined) nextAttribs.style = filterColorStyle(nextAttribs.style);
  if (tagName === 'font' && nextAttribs.color !== undefined && !isEditorTextColor(nextAttribs.color)) delete nextAttribs.color;
  return {tagName, attribs: nextAttribs};
};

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
  allowedSchemesByTag: {
    img: ['http', 'https', 'data'],
  },
  allowedIframeHostnames: ['www.youtube.com', 'www.youtube-nocookie.com', 'player.vimeo.com'],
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
