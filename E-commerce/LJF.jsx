import React, { useState } from 'react';
import ProcessInput from '../Components/ProcessInput';
import GanttChart from '../Components/GanttChart';
import '../styles/main.css';

const LJF = () => {
  const [processes, setProcesses] = useState([
    { id: 1, arrivalTime: 0, burstTime: 6 },
    { id: 2, arrivalTime: 2, burstTime: 8 },
    { id: 3, arrivalTime: 4, burstTime: 7 },
    { id: 4, arrivalTime: 5, burstTime: 3 }
  ]);
  const [schedule, setSchedule] = useState([]);
  const [results, setResults] = useState([]);

  const calculateLJF = () => {
    let currentTime = 0;
    const newSchedule = [];
    const newResults = [];
    const remainingProcesses = [...processes].map(p => ({ ...p, remainingTime: p.burstTime }));
    const completedProcesses = [];
    
    while (remainingProcesses.length > 0 || completedProcesses.length < processes.length) {
      // Get arrived processes
      const arrivedProcesses = remainingProcesses.filter(p => p.arrivalTime <= currentTime);
      
      if (arrivedProcesses.length === 0) {
        currentTime++;
        continue;
      }
      
      // Find process with longest burst time
      arrivedProcesses.sort((a, b) => b.burstTime - a.burstTime);
      const nextProcess = arrivedProcesses[0];
      
      const startTime = currentTime;
      const endTime = startTime + nextProcess.burstTime;
      
      newSchedule.push({
        processId: nextProcess.id,
        start: startTime,
        end: endTime
      });
      
      const turnaroundTime = endTime - nextProcess.arrivalTime;
      const waitingTime = startTime - nextProcess.arrivalTime;
      
      newResults.push({
        id: nextProcess.id,
        arrivalTime: nextProcess.arrivalTime,
        burstTime: nextProcess.burstTime,
        finishTime: endTime,
        turnaroundTime,
        waitingTime
      });
      
      currentTime = endTime;
      
      // Remove the completed process
      const index = remainingProcesses.findIndex(p => p.id === nextProcess.id);
      remainingProcesses.splice(index, 1);
      completedProcesses.push(nextProcess);
    }
    
    setSchedule(newSchedule);
    setResults(newResults);
  };

  const calculateAverages = () => {
    if (results.length === 0) return null;
    
    const totalTurnaround = results.reduce((sum, process) => sum + process.turnaroundTime, 0);
    const totalWaiting = results.reduce((sum, process) => sum + process.waitingTime, 0);
    
    return {
      avgTurnaround: (totalTurnaround / results.length).toFixed(2),
      avgWaiting: (totalWaiting / results.length).toFixed(2)
    };
  };

  const averages = calculateAverages();

  return (
    <div className="algorithm-page">
      <h2>Longest Job First (LJF) Scheduling</h2>
      <div className="algorithm-content">
        <p>
          LJF selects the process with the longest execution time to run next (non-preemptive).
        </p>
        
        <ProcessInput processes={processes} setProcesses={setProcesses} />
        
        <button onClick={calculateLJF} className="calculate-button">Calculate Schedule</button>
        
        {schedule.length > 0 && <GanttChart schedule={schedule} />}
        
        {results.length > 0 && (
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
    </div>
  );
};

export default LJF;