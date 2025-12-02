"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";

const MonacoEditor = dynamic(
  () => import("@monaco-editor/react").then((m) => m.default),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center text-slate-500 text-sm">
        Loading editor…
      </div>
    ),
  }
);

const languages = ["typescript", "javascript", "python", "cpp"] as const;

export type SessionStats = {
  elapsedSec: number;
  wpm: number;
  accuracy: number;
  totalChars: number;
  deletedChars: number;
  totalKeystrokes: number;
};

const handleMount = (editor: any, monaco: any) => {
  monaco.editor.defineTheme("donkey-dark", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "6b7280" },
      { token: "keyword", foreground: "a855f7" },
      { token: "number", foreground: "f97316" },
    ],
    colors: {
      "editor.background": "#000000ff",
      "editorLineNumber.foreground": "#4b5563",
      "editorCursor.foreground": "#f97316",
    },
  });
  monaco.editor.setTheme("donkey-dark");
};

export default function CodeEditor({
  language,
  initialCode,
  onComplete,
  onStart,
  hasStarted,
  roundInfo,
}: {
  language: (typeof languages)[number];
  initialCode: string;
  onComplete: (stats: SessionStats) => void;
  onStart: () => void;
  hasStarted: boolean;
  roundInfo?: { current: number; total: number };
}) {
  const [editorValue, setEditorValue] = useState<string>(initialCode);
  const [roundStartTime, setRoundStartTime] = useState<number | null>(null);
  const [totalChars, setTotalChars] = useState(0);
  const [deletedChars, setDeletedChars] = useState(0);
  const [totalKeystrokes, setTotalKeystrokes] = useState(0);

  const lastValueRef = useRef<string>(initialCode);
  const referenceRef = useRef<string>(initialCode);

  useEffect(() => {
    setEditorValue(initialCode);
    lastValueRef.current = initialCode;
    referenceRef.current = initialCode;
    setRoundStartTime(null);
    setTotalChars(0);
    setDeletedChars(0);
    setTotalKeystrokes(0);
  }, [initialCode]);

  // Auto-start round timer when session has started
  useEffect(() => {
    if (hasStarted && !roundStartTime) {
      setRoundStartTime(performance.now());
    }
  }, [hasStarted, roundStartTime]);

  const handleChange = (value?: string) => {
    const text = value ?? "";

    if (hasStarted && roundStartTime) {
      const prev = lastValueRef.current;
      const diff = text.length - prev.length;

      if (diff >= 0) setTotalChars((c) => c + diff);
      else setDeletedChars((d) => d + Math.abs(diff));

      setTotalKeystrokes((k) => k + Math.abs(diff));
    }

    lastValueRef.current = text;
    setEditorValue(text);
  };

  const handleStartClick = () => {
    onStart();
    setRoundStartTime(performance.now());
  };

  const handleSubmit = () => {
    if (!hasStarted || roundStartTime == null) return;

    const elapsedSec = (performance.now() - roundStartTime) / 1000;
    const minutes = elapsedSec / 60;
    const wpm = minutes > 0 ? totalChars / 5 / minutes : 0;

    const typed = editorValue.replace(/\s+/g, "");
    const reference = referenceRef.current.replace(/\s+/g, "");
    const maxLen = Math.max(reference.length, 1);

    let match = 0;
    for (let i = 0; i < Math.min(typed.length, reference.length); i++) {
      if (typed[i] === reference[i]) match++;
    }

    const accuracy = (match / maxLen) * 100;

    const sessionStats = {
      elapsedSec,
      wpm,
      accuracy,
      totalChars,
      deletedChars,
      totalKeystrokes,
    };

    onComplete(sessionStats);
  };

  return (
    <div className="h-[calc(100vh-4rem)] w-fit bg-[#423636]/30 flex flex-col items-center justify-center">
      <div className="flex w-full max-w-4xl items-center justify-between px-6 py-4 text-xs">
        <div className="flex items-center gap-4">
          <span className="text-sm font-semibold tracking-tight text-slate-800">
            donkeytype <span className="text-slate-500">/ algo practice</span>
          </span>
          {roundInfo && (
            <span className="text-xs text-slate-500 bg-white/50 px-3 py-1 rounded-full">
              Round {roundInfo.current} of {roundInfo.total}
            </span>
          )}
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {!hasStarted && (
              <button
                type="button"
                onClick={handleStartClick}
                className="rounded-full bg-violet-600 px-6 py-2 text-[0.78rem] font-semibold text-white shadow-md shadow-violet-500/20 hover:bg-violet-500 transition-colors"
              >
                Start
              </button>
            )}
            <button
              type="button"
              onClick={handleSubmit}
              disabled={!hasStarted}
              className="rounded-full border border-slate-300 px-6 py-2 text-[0.78rem] font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Submit
            </button>
          </div>
        </div>
      </div>

      <div className="w-[860px] h-[540px] rounded-lg overflow-hidden">
        <MonacoEditor
          height="100%"
          defaultLanguage={language}
          value={editorValue}
          onChange={handleChange}
          theme="donkey-dark"
          onMount={handleMount}
          options={{
            fontSize: 16,
            fontFamily:
              '"JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace',
            lineHeight: 25,
            minimap: { enabled: false },
            quickSuggestions: false,
            suggestOnTriggerCharacters: false,
            wordBasedSuggestions: "off",
            parameterHints: { enabled: false },
            tabCompletion: "off",
            scrollBeyondLastLine: false,
            automaticLayout: true,
          }}
        />
      </div>
    </div>
  );
}
