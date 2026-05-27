import { useState } from "react";
import type { MouseEvent as ReactMouseEvent } from "react";
import Editor from "@monaco-editor/react";
import { Play, Terminal } from "lucide-react";
import { runCode } from "../../api";
import { useTheme } from "../../theme";
import "./Practice.css";

const templates: Record<string, string> = {
  java: `import java.util.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("Hello World");
    }
}`,
  python: `print("Hello World")`,
};

export default function Practice() {
  const [language, setLanguage] = useState("java");
  const [code, setCode] = useState(templates.java);
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [leftWidth, setLeftWidth] = useState(63);
  const [topHeight, setTopHeight] = useState(42);

  const { isDark } = useTheme();

  // Swap both the editor language and starter template together.
  const handleLanguageChange = (nextLanguage: string) => {
    setLanguage(nextLanguage);
    setCode(templates[nextLanguage]);
  };

  // Runs the code with the custom input
  const handleRun = async () => {
    setOutput("Running...");

    try {
      const result = await runCode(code, input, language);
      setOutput(result.output);
    } catch {
      setOutput("Error running code");
    }
  };

  const handleHorizontalDrag = (event: ReactMouseEvent | MouseEvent) => {
    const newWidth = (event.clientX / window.innerWidth) * 100;

    if (newWidth > 25 && newWidth < 80) {
      setLeftWidth(newWidth);
    }
  };

  const handleVerticalDrag = (event: MouseEvent) => {
    const container = document.getElementById("practice-right-panel");

    if (!container) {
      return;
    }

    const rect = container.getBoundingClientRect();
    const newHeight = ((event.clientY - rect.top) / rect.height) * 100;

    if (newHeight > 18 && newHeight < 82) {
      setTopHeight(newHeight);
    }
  };

  return (
    <div className="practice-page">
      <section className="glass-panel practice-workspace">
        <div className="practice-workspace-layout">
          <div style={{ width: `${leftWidth}%` }} className="practice-editor-pane">
            <div className="practice-pane-header">
              <div>
                <p className="text-lg font-semibold">Editor</p>
                <p className="text-sm app-muted">Write, experiment, and refine.</p>
              </div>

              <select
                value={language}
                onChange={(e) => handleLanguageChange(e.target.value)}
                className="app-select practice-language-select"
              >
                <option value="java">Java</option>
                <option value="python">Python</option>
              </select>
            </div>

            <div className="practice-editor-body">
              <Editor
                height="100%"
                language={language}
                theme={isDark ? "vs-dark" : "vs-light"}
                value={code}
                onChange={(value) => setCode(value || "")}
                options={{
                  automaticLayout: true,
                  minimap: { enabled: false },
                  fontSize: 14,
                }}
              />
            </div>
          </div>

          <div
            className="gutter practice-divider-vertical"
            onMouseDown={() => {
              const move = (event: MouseEvent) => handleHorizontalDrag(event);
              const up = () => {
                window.removeEventListener("mousemove", move);
                window.removeEventListener("mouseup", up);
              };
              window.addEventListener("mousemove", move);
              window.addEventListener("mouseup", up);
            }}
          />

          <div
            id="practice-right-panel"
            style={{ width: `${100 - leftWidth}%` }}
            className="practice-side-pane"
          >
            <div className="practice-side-actions">
              <button onClick={handleRun} className="app-button app-button-success">
                <Play size={18} />
                Run Code
              </button>
            </div>

            <div
              style={{ height: `${topHeight}%` }}
              className="practice-side-top"
            >
              <div className="practice-side-header">
                <div className="practice-side-icon">
                  <Terminal size={18} />
                </div>
                <div>
                  <p className="font-semibold">Custom Input</p>
                  <p className="text-sm app-muted">Paste raw input exactly like the judge.</p>
                </div>
              </div>

              <textarea
                className="scroll-panel practice-textarea"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type custom input here..."
              />
            </div>

            <div
              className="gutter practice-divider-horizontal"
              onMouseDown={() => {
                const move = (event: MouseEvent) => handleVerticalDrag(event);
                const up = () => {
                  window.removeEventListener("mousemove", move);
                  window.removeEventListener("mouseup", up);
                };
                window.addEventListener("mousemove", move);
                window.addEventListener("mouseup", up);
              }}
            />

            <div
              style={{ height: `${100 - topHeight}%` }}
              className="practice-output-pane"
            >
              <div className="practice-output-header">
                <p className="font-semibold">Output</p>
                <p className="text-sm app-muted">Compiler messages and program output appear here.</p>
              </div>

              <pre className="scroll-panel practice-output-text">
                {output || "Run code to see the result."}
              </pre>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
