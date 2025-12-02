"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import CodeEditor, { SessionStats } from "@/components/view/code-editor";
import { FlickeringGrid } from "@/components/ui/shadcn-io/flickering-grid/filcker-grid";
import { ChartContainer, ChartTooltip, ChartTooltipContent } from "@/components/ui/chart";
import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import DiagonalPattern from "@/components/pattern";

const ROUNDS = [1, 2, 3, 5, 8] as const;
const DIFFICULTIES = ["beginner", "intermediate", "advanced"] as const;
const LANGUAGES = [
  { id: "typescript", label: "TypeScript", icon: "TS" },
  { id: "javascript", label: "JavaScript", icon: "JS" },
  { id: "python", label: "Python", icon: "PY" },
  { id: "cpp", label: "C++", icon: "C++" },
] as const;

// Challenge pool
const CHALLENGES = [
  { id: "bfs", prompt: "// Implement BFS (Breadth-First Search) algorithm" },
  { id: "dfs", prompt: "// Implement DFS (Depth-First Search) algorithm" },
  { id: "binary-search", prompt: "// Implement Binary Search algorithm" },
  { id: "merge-sort", prompt: "// Implement Merge Sort algorithm" },
  { id: "quick-sort", prompt: "// Implement Quick Sort algorithm" },
  { id: "dijkstra", prompt: "// Implement Dijkstra's shortest path algorithm" },
  { id: "lru-cache", prompt: "// Implement LRU Cache data structure" },
  { id: "trie", prompt: "// Implement Trie (Prefix Tree) data structure" },
];

type Round = (typeof ROUNDS)[number];
type Difficulty = (typeof DIFFICULTIES)[number];
type LanguageId = (typeof LANGUAGES)[number]["id"];

type AppState = "menu" | "coding" | "complete";

export default function ViewPage() {
  const [appState, setAppState] = useState<AppState>("menu");
  const [selectedRounds, setSelectedRounds] = useState<Round>(3);
  const [selectedDifficulty, setSelectedDifficulty] = useState<Difficulty>("beginner");
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageId>("typescript");

  // Round management
  const [currentRoundIndex, setCurrentRoundIndex] = useState(0);
  const [selectedChallenges, setSelectedChallenges] = useState<typeof CHALLENGES>([]);
  const [allStats, setAllStats] = useState<SessionStats[]>([]);

  // Global session timer
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [hasStarted, setHasStarted] = useState(false);

  const handleStart = () => {
    // Randomly select challenges based on number of rounds
    const shuffled = [...CHALLENGES].sort(() => Math.random() - 0.5);
    const selected = shuffled.slice(0, selectedRounds);

    setSelectedChallenges(selected);
    setCurrentRoundIndex(0);
    setAllStats([]);
    setHasStarted(false);
    setSessionStartTime(null);
    setAppState("coding");
  };

  const handleSessionStart = () => {
    setSessionStartTime(performance.now());
    setHasStarted(true);
  };

  const handleRoundComplete = (stats: SessionStats) => {
    const newStats = [...allStats, stats];
    setAllStats(newStats);

    if (currentRoundIndex < selectedRounds - 1) {
      // Move to next round
      setCurrentRoundIndex(prev => prev + 1);
    } else {
      // All rounds complete - calculate total time
      const totalElapsedSec = sessionStartTime
        ? (performance.now() - sessionStartTime) / 1000
        : newStats.reduce((sum, s) => sum + s.elapsedSec, 0);

      setAppState("complete");
    }
  };

  const handleBackToMenu = () => {
    setAppState("menu");
    setCurrentRoundIndex(0);
    setAllStats([]);
    setSelectedChallenges([]);
    setHasStarted(false);
    setSessionStartTime(null);
  };

  // Menu state
  if (appState === "menu") {
    return (
      <div className="min-h-screen flex relative font-sans">
        <DiagonalPattern side="right" />
        <div>
          <FlickeringGrid
            className="absolute inset-0"
            squareSize={4}
            gridGap={6}
            flickerChance={0.3}
            color="rgb(176, 169, 169)"
            maxOpacity={0.2}
          />

        </div>

        <div className="flex-1 w-full flex items-center justify-center z-10">
          <div className="text-center space-y-4">
            <h1 className="text-5xl font-bold mb-2">Algo Muscle Memory</h1>
            <p className="text-slate-300">Configure your practice session below</p>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center absolute bottom-10 left-1/2 -translate-x-1/2 gap-2 px-[4px] bg-white border h-[50px] shadow-xl shadow-slate-200/50 z-10"
        >
          <Dropdown
            label="Rounds"
            value={selectedRounds}
            options={ROUNDS}
            onSelect={(r: any) => setSelectedRounds(r as Round)}
            renderOption={(r: any) => `${r} ${r === 1 ? "Round" : "Rounds"}`}
            renderValue={(v: any) => `${v} ${v === 1 ? "Round" : "Rounds"}`}
          />

          <div className="w-px h-10 bg-slate-100" />

          <Dropdown
            label="Difficulty"
            value={selectedDifficulty}
            options={DIFFICULTIES}
            onSelect={(d: any) => setSelectedDifficulty(d as Difficulty)}
            renderOption={(d: any) => d.charAt(0).toUpperCase() + d.slice(1)}
            renderValue={(v: any) => v.charAt(0).toUpperCase() + v.slice(1)}
          />

          <div className="w-px h-10 bg-slate-100" />

          <Dropdown
            label="Language"
            value={selectedLanguage}
            options={LANGUAGES}
            onSelect={(l: any) => setSelectedLanguage(l.id as LanguageId)}
            renderOption={(l: any) => (
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-600">
                  {l.icon}
                </span>
                <span>{l.label}</span>
              </div>
            )}
            renderValue={(id: any) => LANGUAGES.find((l) => l.id === id)?.label}
          />

          <div className="pl-2">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStart}
              className="bg-[#d4a796] hover:bg-[#c69584] text-white px-[8px] py-[4px] rounded-[8px] font-semibold transition-colors flex items-center gap-2 shadow-lg shadow-[#d4a796]/20"
            >
              <span>Start</span>
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // Coding state
  if (appState === "coding") {
    const currentChallenge = selectedChallenges[currentRoundIndex];

    return (
      <div className="min-h-screen  flex relative font-sans">
        <div className="flex-1 w-full flex justify-center">
          <CodeEditor
            key={currentRoundIndex} // Force re-mount on round change
            language={selectedLanguage}
            initialCode={currentChallenge.prompt}
            onComplete={handleRoundComplete}
            onStart={handleSessionStart}
            hasStarted={hasStarted}
            roundInfo={{
              current: currentRoundIndex + 1,
              total: selectedRounds,
            }}
          />
        </div>
      </div>
    );
  }

  // Complete state - Show analytics
  if (appState === "complete") {
    const avgWpm = allStats.reduce((sum, s) => sum + s.wpm, 0) / allStats.length;
    const avgAccuracy = allStats.reduce((sum, s) => sum + s.accuracy, 0) / allStats.length;
    const totalTime = sessionStartTime
      ? (performance.now() - sessionStartTime) / 1000
      : allStats.reduce((sum, s) => sum + s.elapsedSec, 0);

    const totalInsertions = allStats.reduce((sum, s) => sum + s.totalChars, 0);
    const totalDeletions = allStats.reduce((sum, s) => sum + s.deletedChars, 0);
    const totalStrokes = allStats.reduce((sum, s) => sum + s.totalKeystrokes, 0);

    // Prepare chart data
    const chartData = allStats.map((stat, idx) => ({
      round: `R${idx + 1}`,
      wpm: Math.round(stat.wpm),
      accuracy: Math.round(stat.accuracy),
    }));

    const chartConfig = {
      wpm: {
        label: "WPM",
        color: "var(--chart-1)",
      },
      accuracy: {
        label: "Accuracy",
        color: "var(--chart-2)",
      },
    };

    return (
      <div className="min-h-screen  flex items-center justify-center  ">

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-6xl"
        >
          {/* Main Stats Card */}
          <div className=" rounded-lg  mb-6 border border-zinc-200 ">

            <div className="  gap-6">
              {/* Left: Key Metrics */}
              <div className="border-b border-r w-fit border-zinc-200 py-8 flex gap-4 px-7">
                <span className="border-r border-zinc-200 pr-4 flex flex-col"  >

                  Average WPM: <strong className="text-zinc-600 text-2xl">{avgWpm.toFixed(2)}</strong>
                </span>
                <span className="text-sm flex flex-col">
                  Time: <strong className="text-zinc-600 text-2xl"> {totalTime.toFixed(2)} seconds </strong>
                </span>

              </div>

              {/* Right: Chart Area */}
              <div className="flex flex-col pt-8">
                {/* Chart */}
                <div className="flex-1 mb-6">
                  <ChartContainer config={chartConfig} className="h-48 w-full">
                    <LineChart
                      data={chartData}
                      margin={{ top: 5, right: 10, left: 10, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis
                        dataKey="round"
                        tickLine={false}
                        axisLine={false}
                        tick={{ fill: '#64748b', fontSize: 12 }}
                      />
                      <ChartTooltip
                        content={<ChartTooltipContent />}
                      />
                      <Line
                        type="monotone"
                        dataKey="wpm"
                        stroke="var(--color-wpm)"
                        strokeWidth={2}
                        dot={{ fill: "var(--color-wpm)", r: 4 }}
                      />
                    </LineChart>
                  </ChartContainer>
                </div>


              </div>
            </div>
          </div>

          {/* Round Breakdown */}
          <div className="border-2 border-slate-900 rounded-lg p-6 mb-6">
            <h3 className="text-lg font-bold text-slate-900 mb-4">Round Breakdown</h3>
            <div className="space-y-2">
              {allStats.map((stat, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-bold text-slate-900 w-20">Round {idx + 1}</span>
                    <span className="text-sm text-slate-600">{selectedChallenges[idx]?.id}</span>
                  </div>
                  <div className="flex gap-8 text-sm">
                    <div>
                      <span className="text-slate-500">WPM: </span>
                      <span className="font-mono font-semibold text-slate-900">{stat.wpm.toFixed(1)}</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Accuracy: </span>
                      <span className="font-mono font-semibold text-emerald-600">{stat.accuracy.toFixed(1)}%</span>
                    </div>
                    <div>
                      <span className="text-slate-500">Time: </span>
                      <span className="font-mono font-semibold text-slate-900">{stat.elapsedSec.toFixed(1)}s</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Back Button */}
          <button
            onClick={handleBackToMenu}
            className="w-full border-2 border-slate-900 bg-white hover:bg-slate-900 hover:text-white text-slate-900 py-4 rounded-lg font-bold transition-colors"
          >
            Back to Menu
          </button>
        </motion.div>
      </div>
    );
  }

  return null;
}

function Dropdown({
  label,
  value,
  options,
  onSelect,
  renderOption,
  renderValue,
}: {
  label: string;
  value: any;
  options: readonly any[];
  onSelect: (value: any) => void;
  renderOption?: (option: any) => React.ReactNode;
  renderValue?: (value: any) => React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={containerRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex flex-col items-start py-[2px] px-[8px] rounded-xl hover:bg-slate-50 transition-colors min-w-[160px] text-left outline-none focus:bg-slate-50"
      >

        <div className="flex items-center justify-between w-full gap-3">
          <span className=" text-slate-800 font-medium font-sans text-xs truncate">
            {renderValue
              ? renderValue(value)
              : typeof value === "string"
                ? value.charAt(0).toUpperCase() + value.slice(1)
                : value}
          </span>
          <motion.svg
            animate={{ rotate: isOpen ? 180 : 0 }}
            className="w-3 h-3 text-slate-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </motion.svg>
        </div>
      </button>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.95 }}
            transition={{ duration: 0.1 }}
            className="absolute bottom-full left-0 mt-2 w-full min-w-[150px] bg-white border border-slate-100 rounded-xl shadow-xl shadow-slate-200/50 overflow-hidden z-50 p-1.5"
          >
            {options.map((option: any) => {
              const optionValue = typeof option === "object" ? option.id : option;
              const isSelected = value === optionValue;
              return (
                <button
                  key={optionValue}
                  onClick={() => {
                    onSelect(optionValue);
                    setIsOpen(false);
                  }}
                  className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors flex items-center gap-2 ${isSelected
                    ? "bg-[#d4a796]/10 text-[#d4a796] font-semibold"
                    : "text-slate-600 hover:bg-slate-50"
                    }`}
                >
                  {renderOption ? renderOption(option) : option}
                  {isSelected && (
                    <motion.div layoutId="check" className="ml-auto">
                      <svg
                        className="w-4 h-4"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                    </motion.div>
                  )}
                </button>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}