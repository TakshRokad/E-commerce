import { useState } from 'react';
import ProcessInput from '../Components/ProcessInput';
import GanttChart from '../Components/GanttChart';
import '../styles/main.css';

const LRTF = () => {
  const [processes, setProcesses] = useState([
    { id: 1, arrivalTime: 0, burstTime: 8 },
    { id: 2, arrivalTime: 1, burstTime: 4 },
    { id: 3, arrivalTime: 2, burstTime: 9 },
    { id: 4, arrivalTime: 3, burstTime: 5 }
  ]);
  const [schedule, setSchedule] = useState([]);
  const [results, setResults] = useState([]);
  const [error, setError] = useState('');

  const calculateLRTF = () => {
    try {
      setError('');
      if (processes.length === 0) {
        throw new Error('Please add at least one process');
      }

      let currentTime = 0;
      const newSchedule = [];
      const newResults = [];
      const processMap = new Map();

      // Initialize processes
      const remainingProcesses = processes.map(p => {
        const process = { 
          ...p, 
          remainingTime: p.burstTime,
          startTime: null,
          waitingTime: 0
        };
        processMap.set(p.id, process);
        return process;
      });

      while (remainingProcesses.some(p => p.remainingTime > 0)) {
        // Get available processes
        const available = remainingProcesses.filter(
          p => p.arrivalTime <= currentTime && p.remainingTime > 0
        );

        if (available.length === 0) {
          currentTime++;
          continue;
        }

        // Sort by longest remaining time
        available.sort((a, b) => b.remainingTime - a.remainingTime);
        const currentProcess = available[0];

        // Track start time
        if (currentProcess.startTime === null) {
          currentProcess.startTime = currentTime;
        }

        // Execute for 1 time unit
        const startTime = currentTime;
        currentTime++;
        currentProcess.remainingTime--;

        // Update Gantt chart
        if (newSchedule.length > 0 && newSchedule[newSchedule.length-1].processId === currentProcess.id) {
          newSchedule[newSchedule.length-1].end = currentTime;
        } else {
          newSchedule.push({
            processId: currentProcess.id,
            start: startTime,
            end: currentTime
          });
        }

        // Update waiting times
        remainingProcesses.forEach(p => {
          if (p.id !== currentProcess.id && p.arrivalTime <= currentTime && p.remainingTime > 0) {
            p.waitingTime++;
          }
        });
      }

      // Calculate results
      const computedResults = remainingProcesses.map(p => ({
        id: p.id,
        arrivalTime: p.arrivalTime,
        burstTime: p.burstTime,
        finishTime: (p.startTime || 0) + p.burstTime + p.waitingTime,
        turnaroundTime: ((p.startTime || 0) + p.burstTime + p.waitingTime) - p.arrivalTime,
        waitingTime: p.waitingTime
      }));

      setSchedule(newSchedule);
      setResults(computedResults);
    } catch (err) {
      setError(err.message);
    }
  };

  // Calculate averages
  const averages = results.length > 0 ? {
    avgTurnaround: (results.reduce((sum, p) => sum + p.turnaroundTime, 0) / results.length).toFixed(2),
    avgWaiting: (results.reduce((sum, p) => sum + p.waitingTime, 0) / results.length).toFixed(2)
  } : null;

  return (
    <div className="algorithm-page">
      <h2>Longest Remaining Time First (LRTF)</h2>
      
      {error && <div className="error">{error}</div>}

      <ProcessInput processes={processes} setProcesses={setProcesses} />
      
      <button onClick={calculateLRTF} className="calculate-btn">
        Calculate Schedule
      </button>

      {schedule.length > 0 && (
        <div className="results">
        <h3>Results</h3>
        <table className="results-table">
          <thead>
            <tr>
              <th>Process</th>
              <th>Arrival Time</th>
              <th>Burst Time</th>
              <th>Finish Time</th>
              <th>Turnaround Time</th>
              <th>Waiting Time</th>
            </tr>
          </thead>
          <tbody>
            {results.map((process, index) => (
              <tr key={index}>
                <td>P{process.id}</td>
                <td>{process.arrivalTime}</td>
                <td>{process.burstTime}</td>
                <td>{process.finishTime}</td>
                <td>{process.turnaroundTime}</td>
                <td>{process.waitingTime}</td>
              </tr>
            ))}
            {averages && (
              <tr className="average-row">
                <td colSpan="4">Average</td>
                <td>{averages.avgTurnaround}</td>
                <td>{averages.avgWaiting}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      )}
    </div>
  );
};

export default LRTF;