"use client";

import dynamic from 'next/dynamic';
import 'react-quill-new/dist/quill.snow.css';

const ReactQuill = dynamic(() => import('react-quill-new'), { 
  ssr: false,
  loading: () => <div className="h-40 bg-slate-100 dark:bg-slate-800 animate-pulse rounded border border-slate-200 dark:border-slate-700 flex items-center justify-center text-sm text-slate-400">Đang tải trình soạn thảo...</div>
});

export default function RichTextEditor({ value, onChange }: { value: string; onChange: (val: string) => void }) {
  return (
    <div className="quill-editor-container bg-white text-black rounded p-1">
      <label className="block text-xs font-semibold text-slate-500 mb-1">
        Nội dung soạn thảo (WYSIWYG)
      </label>
      <ReactQuill 
        theme="snow" 
        value={value || ""} 
        onChange={onChange}
        modules={{
          toolbar: [
            [{ header: [1, 2, 3, false] }],
            ['bold', 'italic', 'underline', 'strike'],
            [{ 'color': [] }, { 'background': [] }],
            [{ list: 'ordered' }, { list: 'bullet' }],
            ['link', 'clean']
          ]
        }}
      />
    </div>
  );
}
