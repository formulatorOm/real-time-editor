import React, { useRef, useEffect } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "./TextEditor.css";

export default function TextEditor({ text, onChange }) {
  const quillRef = useRef(null);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, 4, 5, 6, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      ['link', 'image', 'video'],
      ['clean'],
      ['code-block'],
      [{ 'align': [] }],
      [{ 'direction': 'rtl' }]
    ],
  };

  const formats = [
    'header', 'bold', 'italic', 'underline', 'strike', 'blockquote',
    'list', 'bullet', 'indent',
    'link', 'image', 'video',
    'color', 'background',
    'align', 'direction',
    'code-block'
  ];

  const handleChange = (value) => {
    onChange(value);
  };

  return (
    <div className="text-editor-wrapper">
      <ReactQuill
        ref={quillRef}
        theme="snow"
        value={text}
        onChange={handleChange}
        modules={modules}
        formats={formats}
        placeholder="Start typing your rich text here..."
        style={{ height: "100%", fontSize: "16px" }}
      />
    </div>
  );
}
