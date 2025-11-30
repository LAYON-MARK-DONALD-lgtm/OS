"use client";

import React, { useState } from "react";
// Link is not used but kept in imports list for completeness if future navigation is added
// import Link from "next/link"; 

const MAX_TIME_UNIT = 500;

// --- THEME CONFIGURATION (Updated for Dark Neon Purple/Pink/Cyan) ---
const BACKGROUND_COLOR = "bg-[#0A0A0A]"; // Deep Black/Dark Gray (Main Background)
const CARD_BG_COLOR = "bg-[#161616]";   // Slightly Lighter Dark Gray (Card/Section Background)
const INPUT_BG_COLOR = "bg-[#0A0A0A]"; // Deep Black/Dark Gray for inputs

// Primary Accent: Neon Purple (Matching portfolio's main highlight color)
const PRIMARY_PURPLE_CLASS = "text-[#9732FF]"; 
const PRIMARY_BG_PURPLE = "bg-[#9732FF]";
const PRIMARY_HOVER_PURPLE_BG = "hover:bg-[#7a26cc]";

// Secondary Accent 1: Neon Pink (Used for Turnaround metrics)
const SECONDARY_PINK_CLASS = "text-[#FF33CC]"; 
const SECONDARY_BG_PINK = "bg-[#FF33CC]";
const SECONDARY_HOVER_PINK_BG = "hover:bg-[#cc29a3]";

// Secondary Accent 2: Neon Cyan (Used for Waiting Time metrics)
const TERTIARY_CYAN_CLASS = "text-[#33FFFF]"; 

const BORDER_COLOR = "border-[#9732FF]/30"; // Softened purple border

// Interfaces remain the same for type safety
interface Process {
  pid: string;
  arrival: number | "";
  burst: number | "";
}

interface ProcessResult extends Omit<Process, "arrival" | "burst"> {
  arrival: number;
  burst: number;
  completion: number;
  waiting: number;
  turnaround: number;
  remaining?: number;
}

interface GanttBlock {
  process: string | "IDLE";
  start: number;
  end: number;
}
interface GanttData {
    ganttBlocks: GanttBlock[];
    timeMarkers: number[];
    totalTime: number;
}


const DEFAULT_PROCESS_DATA: Omit<Process, "pid"> = { arrival: "", burst: "" };

const getInitialProcesses = () => [
  { pid: "P1", ...DEFAULT_PROCESS_DATA },
  { pid: "P2", ...DEFAULT_PROCESS_DATA },
  { pid: "P3", ...DEFAULT_PROCESS_DATA },
  { pid: "P4", ...DEFAULT_PROCESS_DATA },
  { pid: "P5", ...DEFAULT_PROCESS_DATA },
];

// --- FCFS Logic (MODIFIED to return structured Gantt data) ---
function fcfs(processes: { pid: string; arrival: number; burst: number }[]) {
  const procs = processes
    .map((p) => ({ ...p }))
    .sort((a, b) => a.arrival - b.arrival || a.pid.localeCompare(b.pid));

  const done: ProcessResult[] = [];
  let time = 0;
  const uncompressedTimeline: (string | "IDLE")[] = [];

  for (const current of procs) {
    let startTime = time;

    // 1. Check for IDLE time
    if (current.arrival > time) {
      const idleDuration = current.arrival - time;
      for (let i = 0; i < idleDuration; i++) {
        uncompressedTimeline.push("IDLE");
      }
      startTime = current.arrival;
    }

    // 2. Process Execution
    const completionTime = startTime + current.burst;
    for (let i = 0; i < current.burst; i++) {
      uncompressedTimeline.push(current.pid);
    }

    // 3. Update time and record results
    time = completionTime;

    done.push({
      ...current,
      completion: completionTime,
      turnaround: completionTime - current.arrival,
      waiting: completionTime - current.arrival - current.burst,
    });
  }

  // Generate structured Gantt Blocks from the uncompressed timeline
  const ganttBlocks: GanttBlock[] = [];
  let blockStart = 0;
  for (let t = 0; t < uncompressedTimeline.length; t++) {
      const currentProcess = uncompressedTimeline[t];

      if (t === uncompressedTimeline.length - 1 || uncompressedTimeline[t + 1] !== currentProcess) {
          ganttBlocks.push({
              process: currentProcess,
              start: blockStart,
              end: t + 1,
          });
          blockStart = t + 1;
      }
  }
  
  // Generate time markers
  const timeMarkers = Array.from(new Set(ganttBlocks.map(b => b.start).concat(ganttBlocks.map(b => b.end)))).sort((a, b) => a - b);
  const totalTime = timeMarkers[timeMarkers.length - 1] || 0;

  return { 
      ganttBlocks, 
      timeMarkers,
      totalTime,
      results: done 
  };
}

export default function FCFSSimulator() {
  const [processes, setProcesses] = useState<Process[]>(getInitialProcesses());
  const [results, setResults] = useState<ProcessResult[] | null>(null);
  const [ganttData, setGanttData] = useState<GanttData | null>(null); // State for structured Gantt data
  const [error, setError] = useState("");

  const updateField = (i: number, field: keyof Process, value: string) => {
    const updated = [...processes];
    setError("");

    if (field === "pid") {
      updated[i].pid = value;
    } else {
      // Ensure only non-negative integers are entered
      if (!/^\d*$/.test(value)) return;
      updated[i][field] = value === "" ? "" : parseInt(value);
    }

    setProcesses(updated);
  };

  const addProcess = () => {
    setProcesses([
      ...processes,
      { pid: `P${processes.length + 1}`, arrival: "", burst: "" },
    ]);
    setResults(null);
    setGanttData(null);
  };

  const removeProcess = (i: number) => {
    const copy = [...processes];
    copy.splice(i, 1);

    const renumbered = copy.map((p, index) => ({ ...p, pid: `P${index + 1}` }));
    setProcesses(renumbered);
    setResults(null);
    setGanttData(null);
    setError("");
  };

  const resetProcesses = () => {
    setProcesses(getInitialProcesses());
    setResults(null);
    setGanttData(null);
    setError("");
  };

  const handleKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    i: number,
    field: "arrival" | "burst"
  ) => {
    if (e.key === "Enter") {
      e.preventDefault();

      // Find the next input field to focus on
      let nextElement: HTMLElement | null = null;
      if (field === 'arrival') {
        nextElement = document.getElementById(`burst-${processes[i].pid}`);
      } else if (field === 'burst') {
        const nextProcess = processes[i + 1];
        if (nextProcess) {
          nextElement = document.getElementById(`arrival-${nextProcess.pid}`);
        }
      }

      if (nextElement) {
        nextElement.focus();
      } else if (i === processes.length - 1) {
        document.getElementById("simulate-button")?.focus();
      }
    }
  };

  const simulate = () => {
    setError("");
    setResults(null);
    setGanttData(null);

    const validProcesses: { pid: string; arrival: number; burst: number }[] =
      [];

    for (const p of processes) {
      if (!p.pid.trim()) {
        return setError("PID cannot be empty for any process.");
      }

      if (p.arrival === "" && p.burst === "") {
        continue;
      }

      if (p.arrival === "" || p.burst === "") {
        return setError(
          `Process ${p.pid}: Arrival Time and Burst Time must both be filled.`
        );
      }

      const arrival = Number(p.arrival);
      const burst = Number(p.burst);

      if (isNaN(arrival) || isNaN(burst)) {
        return setError(
          `Process ${p.pid}: Arrival Time and Burst Time must be valid numbers.`
        );
      }

      if (arrival < 0 || burst <= 0) {
        return setError(
          `Process ${p.pid}: Arrival Time must be ≥ 0 and Burst Time must be ≥ 1.`
        );
      }
      if (arrival > MAX_TIME_UNIT || burst > MAX_TIME_UNIT) {
        return setError(
          `Process ${p.pid}: Value too large. Times must be ≤ ${MAX_TIME_UNIT}.`
        );
      }

      validProcesses.push({ pid: p.pid, arrival, burst });
    }

    if (validProcesses.length === 0) {
      return setError("Please define at least one process.");
    }

    const out = fcfs(validProcesses);

    setResults(out.results.sort((a, b) => a.pid.localeCompare(b.pid)));
    setGanttData({
        ganttBlocks: out.ganttBlocks,
        timeMarkers: out.timeMarkers,
        totalTime: out.totalTime,
    });
  };

  let avgW = 0,
    avgT = 0;

  if (results && results.length > 0) {
    avgW = results.reduce((a, b) => a + b.waiting, 0) / results.length;
    avgT = results.reduce((a, b) => a + b.turnaround, 0) / results.length;
  }

  return (
    <main className={`min-h-screen text-white font-sans p-4 md:p-8 ${BACKGROUND_COLOR}`}>
      
      {/* Header/Title Section */}
      <div className="flex items-center border-b border-gray-700 pb-4 mb-10 max-w-4xl mx-auto">
        <h1 className={`text-4xl font-extrabold text-center md:text-left ${PRIMARY_PURPLE_CLASS} drop-shadow-lg`}>
          FCFS Scheduling Simulator
        </h1>
      </div>

      <section className="max-w-4xl mx-auto">
        
        {/* Input Parameters Section */}
        <div className={`mb-10 p-6 md:p-8 ${BORDER_COLOR} border ${CARD_BG_COLOR} shadow-2xl rounded-2xl`}>
          <h2 className="text-2xl font-bold mb-5 flex items-center">
             <span className={`${PRIMARY_PURPLE_CLASS} mr-3 text-3xl`}>⚙️</span> Input Parameters
          </h2>

          <div className="mb-6 pb-4 border-b border-gray-700">
            <p className={`text-base font-semibold ${PRIMARY_PURPLE_CLASS}`}>
              Algorithm: First Come, First Served (FCFS)
            </p>
            <p className="text-sm text-gray-400 mt-1">
              Max Time Unit: {MAX_TIME_UNIT}. FCFS is inherently non-preemptive.
            </p>
          </div>

          {error && (
            <div className="border border-red-500 bg-red-900/50 p-4 mb-4 rounded-xl">
              <p className="text-red-400 font-bold">🚨 {error}</p>
            </div>
          )}

          {/* Process Input Table */}
          <div className="overflow-x-auto rounded-xl">
            <table className="min-w-full border-collapse rounded-xl overflow-hidden">
              <thead>
                <tr className="bg-gray-700/50">
                  <th className="p-4 border border-gray-600 w-[20%] min-w-[70px] text-left">
                    PID
                  </th>
                  <th className="p-4 border border-gray-600 w-[30%]">
                    Arrival Time (ms)
                  </th>
                  <th className="p-4 border border-gray-600 w-[30%]">
                    Burst Time (ms)
                  </th>
                  <th className="p-4 border border-gray-600 w-[20%]">Action</th>
                </tr>
              </thead>

              <tbody>
                {processes.map((p, i) => (
                  <tr key={i} className={`bg-transparent border-t border-gray-700 hover:${CARD_BG_COLOR}/70 transition-colors`}>
                    {/* PID */}
                    <td className="p-3 border-r border-gray-700 text-left min-w-[70px]">
                      <span className={`px-3 py-1 inline-block font-mono font-bold ${PRIMARY_PURPLE_CLASS} ${INPUT_BG_COLOR.replace('bg-', 'bg-')}/70 rounded-lg`}>
                        {p.pid}
                      </span>
                    </td>

                    {/* Arrival Time */}
                    <td className="p-3 border-r border-gray-700 text-center">
                      <input
                        type="text"
                        id={`arrival-${p.pid}`}
                        value={p.arrival}
                        onChange={(e) =>
                          updateField(i, "arrival", e.target.value)
                        }
                        onKeyDown={(e) => handleKeyDown(e, i, "arrival")}
                        // Focus border changed to Neon Pink
                        className={`w-full text-center border border-gray-600 p-2 font-mono focus:border-[#FF33CC] ${INPUT_BG_COLOR} text-white rounded-lg outline-none transition-colors`}
                        placeholder="e.g., 0"
                        maxLength={MAX_TIME_UNIT.toString().length}
                      />
                    </td>

                    {/* Burst Time */}
                    <td className="p-3 border-r border-gray-700 text-center">
                      <input
                        type="text"
                        id={`burst-${p.pid}`}
                        value={p.burst}
                        onChange={(e) => updateField(i, "burst", e.target.value)}
                        onKeyDown={(e) => handleKeyDown(e, i, "burst")}
                        // Focus border changed to Neon Pink
                        className={`w-full text-center border border-gray-600 p-2 font-mono focus:border-[#FF33CC] ${INPUT_BG_COLOR} text-white rounded-lg outline-none transition-colors`}
                        placeholder="e.g., 5"
                        maxLength={MAX_TIME_UNIT.toString().length}
                      />
                    </td>

                    {/* Action */}
                    <td className="p-3 text-center">
                      <button
                        onClick={() => removeProcess(i)}
                        className={`bg-red-700 hover:bg-red-800 text-white text-sm py-2 px-4 rounded-lg transition duration-150 shadow-md ${processes.length <= 1 ? "opacity-50 cursor-not-allowed" : ""}`}
                        disabled={processes.length <= 1}
                      >
                        Remove
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row justify-between items-center space-y-4 sm:space-y-0">
            <button
              onClick={simulate}
              id="simulate-button"
              // Main button changed to Neon Purple
              className={`${PRIMARY_BG_PURPLE} ${PRIMARY_HOVER_PURPLE_BG} text-white font-extrabold w-full sm:w-auto py-3 px-8 rounded-full shadow-2xl transition duration-150 transform hover:scale-[1.02] active:scale-[0.98]`}
            >
              🚀 RUN SIMULATION
            </button>

            <div className="flex space-x-4 w-full sm:w-auto justify-end">
              <button
                id="add-process-button"
                onClick={addProcess}
                // Add process button changed to border Neon Purple
                className={`border border-[#9732FF] text-[#9732FF] hover:bg-[#9732FF]/10 py-2 px-4 rounded-lg shadow-md transition duration-150 ${CARD_BG_COLOR} font-semibold`}
              >
                + Add Process
              </button>
              <button
                onClick={resetProcesses}
                className="bg-gray-700 hover:bg-gray-600 text-white py-2 px-4 rounded-lg shadow-md transition duration-150 font-semibold"
              >
                Reset
              </button>
            </div>
          </div>
        </div>

        {results && ganttData && (
          <div className="mt-10">
            <SimulationOutput
              results={results}
              ganttData={ganttData}
              avgW={avgW}
              avgT={avgT}
            />
          </div>
        )}
      </section>
      
      {/* Footer - Name Updated */}
      <footer className="border-t border-gray-800 pt-6 mt-16 text-center text-sm text-gray-500">
        <p>
          &copy; {new Date().getFullYear()} **MARK DONALD LAYON**. All rights
          reserved.
        </p>
        <p className="mt-1">A First-Come, First-Served (FCFS) CPU Scheduling Simulator.</p>
      </footer>
    </main>
  );
}

// Separate component for Simulation Output to keep the main component cleaner
interface OutputProps {
  results: ProcessResult[];
  ganttData: GanttData;
  avgW: number;
  avgT: number;
}

function getProcessColor(pid: string | "IDLE"): string {
    if (pid === "IDLE") return "bg-gray-800 text-gray-400";
    
    // Consistent color mapping based on PID index
    const index = parseInt(pid.replace('P', '')) % 6;
    switch (index) {
        case 1: return "bg-blue-600 text-white";
        case 2: return "bg-green-600 text-white";
        case 3: return "bg-purple-600 text-white";
        case 4: return "bg-yellow-500 text-gray-900"; // Slightly brighter yellow for better contrast
        case 5: return "bg-pink-600 text-white";
        default: return "bg-teal-600 text-white";
    }
}

function SimulationOutput({ results, ganttData, avgW, avgT }: OutputProps) {
    const { ganttBlocks, timeMarkers, totalTime } = ganttData;

    // Use the same consistent card styling and new accent strategy
    const BACKGROUND_COLOR = "bg-[#0A0A0A]";
    const CARD_BG_COLOR = "bg-[#161616]";
    const PRIMARY_PURPLE_CLASS = "text-[#9732FF]"; 
    const SECONDARY_PINK_CLASS = "text-[#FF33CC]"; 
    const TERTIARY_CYAN_CLASS = "text-[#33FFFF]"; 
    const PRIMARY_BG_PURPLE = "bg-[#9732FF]";
    const SECONDARY_BG_PINK = "bg-[#FF33CC]";
    const BORDER_COLOR = "border-[#9732FF]/30"; 

    return (
      <section className={`p-6 md:p-8 ${BORDER_COLOR} border ${CARD_BG_COLOR} shadow-2xl rounded-2xl`}>
        <div className="flex items-center border-b border-gray-700 pb-4 mb-6">
          <h2 className={`text-2xl font-bold ${PRIMARY_PURPLE_CLASS} flex items-center`}>
             <span className="mr-3 text-3xl">📊</span> Simulation Output
          </h2>
        </div>

        {/* Gantt Chart/Timeline */}
        {ganttBlocks.length > 0 && (
          <>
            <h3 className="text-xl font-semibold mb-4 text-white flex items-center">
                <span className={`text-2xl mr-3 ${PRIMARY_PURPLE_CLASS}`}>⏱️</span> Gantt Chart (CPU Timeline)
            </h3>
            
            {/* The Gantt Chart Container */}
            <div className={`p-4 mb-8 border border-gray-700 rounded-xl ${BACKGROUND_COLOR} overflow-x-auto shadow-inner`}>
                <div className="relative" style={{ minWidth: `${Math.max(400, totalTime * 40)}px` }}>
                    <div 
                        className="flex w-full rounded-lg overflow-hidden border border-gray-700" 
                        style={{ height: '60px' }}
                    >
                        {ganttBlocks.map((block, index) => {
                            const duration = block.end - block.start;
                            // Width calculation based on fixed unit size for better consistency in overflow mode
                            const widthPx = duration * 40; 
                            const blockColorClass = getProcessColor(block.process);

                            return (
                                <div 
                                    key={index} 
                                    className={`h-full flex items-center justify-center border-r border-gray-800 transition-all duration-300 ${blockColorClass} shadow-inner`}
                                    style={{ width: `${widthPx}px` }}
                                    title={`${block.process} (${duration}ms)`}
                                >
                                    <span className="text-sm font-extrabold p-1 select-none whitespace-nowrap">
                                        {block.process}
                                    </span>
                                </div>
                            );
                        })}
                    </div>
                    
                    {/* Time Markers */}
                    <div className="relative w-full h-4 mt-2">
                        {timeMarkers.map((time, index) => {
                            // Calculate position based on fixed pixel width
                            const positionPx = time * 40; 
                            return (
                                <div 
                                    key={index} 
                                    className="absolute top-0 text-xs text-gray-400 transform -translate-x-1/2" 
                                    style={{ left: `${positionPx}px` }}
                                >
                                    {/* Marker line uses Primary Purple */}
                                    <span className={`h-2 w-px inline-block ${PRIMARY_PURPLE_CLASS} absolute bottom-full left-1/2 -translate-x-1/2`}></span>
                                    {time}
                                </div>
                            );
                        })}
                    </div>
                </div>

                <p className="mt-8 text-gray-500 italic text-sm">
                    Execution Order (by FCFS rule: Arrival Time, then PID): {results.map(r => r.pid).join(" → ")}
                </p>
                
            </div>
          </>
        )}
        <hr className="border-gray-800 my-8" />

        {/* Process Metrics Table */}
        <h3 className="text-xl font-semibold mb-4 text-white flex items-center">
            <span className={`text-2xl mr-3 ${PRIMARY_PURPLE_CLASS}`}>📋</span> Process Metrics
        </h3>

        <div className="overflow-x-auto rounded-xl">
          <table className="min-w-full border-collapse border border-gray-700 rounded-xl overflow-hidden">
            <thead>
              <tr className="bg-gray-700/50">
                <th className="p-4 border border-gray-600">P</th>
                <th className="p-4 border border-gray-600">Arrival</th>
                <th className="p-4 border border-gray-600">Burst</th>
                <th className="p-4 border border-gray-600">Completion</th>
                
                {/* Turnaround column header: Secondary Pink */}
                <th className={`p-4 border border-gray-600 ${SECONDARY_BG_PINK} text-gray-900`}>
                  Turnaround
                </th>
                
                {/* Waiting column header: Primary Purple */}
                <th className={`p-4 border border-gray-600 ${PRIMARY_BG_PURPLE} text-gray-900`}>
                  Waiting
                </th>
              </tr>
            </thead>

            <tbody>
              {results.map((p) => (
                <tr key={p.pid} className={`${CARD_BG_COLOR} border-t border-gray-700 hover:bg-gray-700/70 transition-colors`}>
                  <td className="p-3 border border-gray-700 text-center font-bold text-lg">
                    {p.pid}
                  </td>
                  <td className="p-3 border border-gray-700 text-center text-gray-300 font-mono">
                    {p.arrival}
                  </td>
                  <td className="p-3 border border-gray-700 text-center text-gray-300 font-mono">
                    {p.burst}
                  </td>
                  <td className="p-3 border border-gray-700 text-center text-gray-300 font-mono">
                    {p.completion}
                  </td>
                  
                  {/* Turnaround data: Secondary Pink highlight */}
                  <td className="p-3 border border-gray-700 text-center bg-[#FF33CC]/30 text-[#FF66D9] font-extrabold">
                    {avgT === 0 ? p.turnaround : p.turnaround.toFixed(2)}
                  </td>
                  
                  {/* Waiting data: Primary Purple highlight */}
                  <td className="p-3 border border-gray-700 text-center bg-[#9732FF]/30 text-[#B87AFF] font-extrabold">
                    {avgW === 0 ? p.waiting : p.waiting.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Average Metrics Summary */}
        <div className="mt-10 p-5 border ${BORDER_COLOR} bg-gray-900/40 rounded-xl flex flex-col sm:flex-row justify-around text-lg font-bold space-y-3 sm:space-y-0 shadow-lg">
          <p className="text-gray-300">
            Avg Waiting Time:{" "}
            {/* Avg Waiting Time uses Neon Cyan for contrast */}
            <span className={`${TERTIARY_CYAN_CLASS} font-extrabold text-xl`}>{avgW.toFixed(2)} ms</span>
          </p>
          <p className="text-gray-300">
            Avg Turnaround Time:{" "}
            {/* Avg Turnaround Time uses Neon Pink */}
            <span className={`${SECONDARY_PINK_CLASS} font-extrabold text-xl`}>{avgT.toFixed(2)} ms</span>
          </p>
        </div>
      </section>
    );
}