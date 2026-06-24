"use client";

import React, { useMemo, useState, useRef, useCallback } from "react";
import dynamic from "next/dynamic";
import "react-quill-new/dist/quill.snow.css";
import { Eye, Edit3, Link, Film } from "lucide-react";

const ReactQuill = dynamic(() => import("react-quill-new"), { ssr: false }) as any;

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  showPreviewToggle?: boolean;
}

const COLORS = [
  "#000000", "#e60000", "#ff9900", "#ffff00", "#008a00", "#0066cc", "#9933ff",
  "#ffffff", "#facccc", "#ffebcc", "#ffffcc", "#cce8cc", "#cce0f5", "#ebd6ff",
  "#bbbbbb", "#f06666", "#ffc266", "#ffff66", "#66b966", "#66a3e0", "#c285ff",
  "#888888", "#a10000", "#b26b00", "#b2b200", "#006100", "#0047b2", "#6b24b2",
  "#444444", "#5c0000", "#663d00", "#666600", "#003700", "#002966", "#3d1466",
  "#22c55e", "#f97316", "#1c1a16"
];

type DialogType = 'link' | 'video' | null;

export default function RichTextEditor({ value, onChange, placeholder, showPreviewToggle = true }: RichTextEditorProps) {
  const [preview, setPreview] = useState(false);
  const [dialog, setDialog] = useState<DialogType>(null);
  const [inputUrl, setInputUrl] = useState('');
  const quillRef = useRef<any>(null);

  const handleLinkInsert = useCallback(() => {
    const quill = quillRef.current?.getEditor?.();
    if (!quill) return;
    const selection = quill.getSelection();
    const existing = selection ? quill.getFormat(selection)?.link : null;
    setInputUrl(existing || 'https://');
    setDialog('link');
  }, []);

  const handleVideoInsert = useCallback(() => {
    setInputUrl('https://');
    setDialog('video');
  }, []);

  const confirmInsert = useCallback(() => {
    const quill = quillRef.current?.getEditor?.();
    if (!quill || !inputUrl.trim()) { setDialog(null); return; }

    if (dialog === 'link') {
      const selection = quill.getSelection(true);
      if (selection && selection.length > 0) {
        quill.formatText(selection.index, selection.length, 'link', inputUrl);
      } else {
        quill.insertText(selection?.index ?? quill.getLength(), inputUrl, 'link', inputUrl);
      }
    } else if (dialog === 'video') {
      const url = inputUrl.trim();
      // Support YouTube/Vimeo embed conversion
      const ytMatch = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\s]+)/);
      const embedUrl = ytMatch ? `https://www.youtube.com/embed/${ytMatch[1]}` : url;
      const index = quill.getSelection(true)?.index ?? quill.getLength();
      quill.insertEmbed(index, 'video', embedUrl);
      quill.setSelection(index + 1, 0);
    }
    setDialog(null);
    setInputUrl('');
  }, [dialog, inputUrl]);

  const modules = useMemo(() => ({
    toolbar: {
      container: [
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
        ['bold', 'italic', 'underline', 'strike'],
        [{ 'color': COLORS }, { 'background': COLORS }],
        ['blockquote', 'code-block'],
        [{ 'list': 'ordered'}, { 'list': 'bullet' }],
        [{ 'align': [] }],
        ['link', 'image', 'video'],
        ['clean']
      ],
      handlers: {
        link: handleLinkInsert,
        video: handleVideoInsert,
      }
    },
  }), [handleLinkInsert, handleVideoInsert]);

  return (
    <div className="bg-white rounded-lg border border-slate-200 overflow-hidden relative">
      {showPreviewToggle && (
        <div className="absolute top-2 right-2 z-10">
          <button
            type="button"
            onClick={() => setPreview(!preview)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-md transition-colors"
          >
            {preview ? <Edit3 className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
            {preview ? 'Sửa nội dung' : 'Xem trước'}
          </button>
        </div>
      )}

      {preview ? (
        <div
          className="p-4 prose prose-sm max-w-none min-h-[16rem] overflow-auto bg-slate-50"
          dangerouslySetInnerHTML={{ __html: value || '<p class="text-slate-400 italic">Chưa có nội dung</p>' }}
        />
      ) : (
        <div className="rich-text-editor-wrapper">
          <ReactQuill
            ref={quillRef}
            theme="snow"
            value={value}
            onChange={onChange}
            modules={modules}
            placeholder={placeholder || "Nhập nội dung..."}
            className="h-[500px]"
          />
        </div>
      )}

      {/* Link / Video URL dialog */}
      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40" onClick={() => setDialog(null)}>
          <div className="bg-white rounded-xl shadow-2xl p-6 w-full max-w-md mx-4" onClick={e => e.stopPropagation()}>
            <div className="flex items-center gap-2 mb-4">
              {dialog === 'link' ? <Link className="w-5 h-5 text-blue-600" /> : <Film className="w-5 h-5 text-purple-600" />}
              <h3 className="font-bold text-slate-800 text-lg">
                {dialog === 'link' ? 'Chèn liên kết' : 'Chèn video'}
              </h3>
            </div>
            <label className="block text-sm font-semibold text-slate-600 mb-1.5">
              {dialog === 'link' ? 'URL liên kết' : 'URL video (YouTube, Vimeo hoặc link trực tiếp)'}
            </label>
            <input
              autoFocus
              type="url"
              value={inputUrl}
              onChange={e => setInputUrl(e.target.value)}
              onKeyDown={e => { if (e.key === 'Enter') confirmInsert(); if (e.key === 'Escape') setDialog(null); }}
              className="w-full px-3 py-2.5 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 outline-none mb-4"
              placeholder="https://"
            />
            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDialog(null)}
                className="px-4 py-2 text-slate-600 border border-slate-200 rounded-lg text-sm font-medium hover:bg-slate-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmInsert}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-bold hover:bg-blue-700"
              >
                {dialog === 'link' ? 'Chèn liên kết' : 'Chèn video'}
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx global>{`
        .rich-text-editor-wrapper .ql-toolbar {
          padding-right: 120px;
          border-top: none;
          border-left: none;
          border-right: none;
          background: #f8fafc;
          border-bottom: 1px solid #e2e8f0;
        }
        .rich-text-editor-wrapper .ql-container {
          border: none;
          font-family: inherit;
          font-size: 15px;
        }
        .rich-text-editor-wrapper .ql-editor {
          min-height: 400px;
        }
      `}</style>
    </div>
  );
}
