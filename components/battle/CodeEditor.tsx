"use client";

import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { cpp } from "@codemirror/lang-cpp";
import { bracketMatching, defaultHighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap, lineNumbers, placeholder } from "@codemirror/view";
import { useEffect, useRef } from "react";

/** Neon-on-navy to match the arena; no autocomplete or bracket auto-close, so the player writes every token. */
const theme = EditorView.theme(
  {
    "&": { backgroundColor: "#060a16", color: "#e8f1ff", border: "1px solid rgba(62, 240, 255, 0.45)", borderRadius: "10px", fontSize: "0.9rem" },
    "&.cm-focused": { outline: "2px solid rgba(62, 240, 255, 0.7)" },
    ".cm-content": { fontFamily: "ui-monospace, SFMono-Regular, Consolas, monospace", minHeight: "120px", caretColor: "#3ef0ff" },
    ".cm-gutters": { backgroundColor: "#060a16", color: "#5d6b8a", border: "none" },
    ".cm-activeLine": { backgroundColor: "rgba(62, 240, 255, 0.06)" },
    ".cm-placeholder": { color: "#5d6b8a" },
  },
  { dark: true },
);

export interface CodeEditorProps {
  /** The text the editor opens with; later changes come from the player. */
  initial: string;
  label: string;
  hint: string;
  onChange: (text: string) => void;
}

/** CodeMirror 6 for desktop Build. Remount it (change its key) to load a different component. */
export default function CodeEditor({ initial, label, hint, onChange }: CodeEditorProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const initialRef = useRef({ initial, label, hint });

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const seed = initialRef.current;
    const view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: seed.initial,
        extensions: [
          lineNumbers(),
          history(),
          indentOnInput(),
          bracketMatching(),
          cpp(),
          syntaxHighlighting(defaultHighlightStyle),
          keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
          placeholder(seed.hint),
          theme,
          EditorView.contentAttributes.of({ "aria-label": seed.label }),
          EditorView.updateListener.of((u) => {
            if (u.docChanged) onChangeRef.current(u.state.doc.toString());
          }),
        ],
      }),
    });
    view.focus();
    return () => view.destroy();
  }, []);

  return <div ref={hostRef} data-editor="cpp" />;
}
