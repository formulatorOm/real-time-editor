import React, { useMemo } from "react";
import CodeMirror from "@uiw/react-codemirror";
import { oneDark } from "@codemirror/theme-one-dark";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { java } from "@codemirror/lang-java";
import { cpp } from "@codemirror/lang-cpp";
import { rust } from "@codemirror/lang-rust";
import "./CodeEditor.css";

const LANG_MAP = {
  javascript: javascript({ jsx: true }),
  python: python(),
  java: java(),
  cpp: cpp(),
  rust: rust(),
};

export default function CodeEditor({ code, language, onChange }) {
  const extensions = useMemo(() => {
    return [LANG_MAP[language] || javascript()];
  }, [language]);

  return (
    <div className="code-editor-wrapper">
      <CodeMirror
        value={code}
        theme={oneDark}
        extensions={extensions}
        onChange={onChange}
        height="100%"
        style={{ height: "100%", fontSize: "14px" }}
        basicSetup={{
          lineNumbers: true,
          foldGutter: true,
          dropCursor: true,
          allowMultipleSelections: true,
          indentOnInput: true,
          closeBrackets: true,
          autocompletion: true,
          highlightActiveLine: true,
          highlightSelectionMatches: true,
        }}
      />
    </div>
  );
}
