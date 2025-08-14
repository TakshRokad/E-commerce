import React, { useState } from 'react';
import ProcessInput from '../Components/ProcessInput';
import GanttChart from '../Components/GanttChart';
import '../styles/main.css';

const SRTF = () => {
  const [processes, setProcesses] = useState([
    { id: 1, arrivalTime: 0, burstTime: 8 },
    { id: 2, arrivalTime: 1, burstTime: 4 },
    { id: 3, arrivalTime: 2, burstTime: 9 },
    { id: 4, arrivalTime: 3, burstTime: 5 }
  ]);
  const [schedule, setSchedule] = useState([]);
  const [results, setResults] = useState([]);

  const calculateSRTF = () => {
    let currentTime = 0;
    const newSchedule = [];
    const newResults = [];
    const remainingProcesses = [...processes].map(p => ({ 
      ...p, 
      remainingTime: p.burstTime,
      startTime: null,
      waitingTime: 0
    }));
    
    while (remainingProcesses.some(p => p.remainingTime > 0)) {
      // Get arrived processes with remaining time
      const arrivedProcesses = remainingProcesses.filter(p => 
        p.arrivalTime <= currentTime && p.remainingTime > 0
      );
      
      if (arrivedProcesses.length === 0) {
        currentTime++;
        continue;
      }
      
      // Find process with shortest remaining time
      arrivedProcesses.sort((a, b) => a.remainingTime - b.remainingTime);
      const currentProcess = arrivedProcesses[0];
      
      // Record start time if not already set
      if (currentProcess.startTime === null) {
        currentProcess.startTime = currentTime;
      }
      
      // Execute for 1 unit of time
      const startTime = currentTime;
      currentTime++;
      currentProcess.remainingTime--;
      
      // Add to schedule if different from last process in schedule
      if (newSchedule.length === 0 || newSchedule[newSchedule.length - 1].processId !== currentProcess.id) {
        newSchedule.push({
          processId: currentProcess.id,
          start: startTime,
          end: currentTime
        });
      } else {
        // Extend the last schedule entry
        newSchedule[newSchedule.length - 1].end = currentTime;
      }
      
      // Update waiting times for other arrived processes
      arrivedProcesses.forEach(p => {
        if (p.id !== currentProcess.id) {
          p.waitingTime++;
        }
      });
    }
    
    // Calculate results
    remainingProcesses.forEach(process => {
      const finishTime = process.startTime + process.burstTime + process.waitingTime;
      const turnaroundTime = finishTime - process.arrivalTime;
      
      newResults.push({
        id: process.id,
        arrivalTime: process.arrivalTime,
        burstTime: process.burstTime,
        finishTime,
        turnaroundTime,
        waitingTime: process.waitingTime
      });
    });
    
    setSchedule(newSchedule);
    setResults(newResults);
  };

  // ... (rest of the component is similar, with calculateSRTF instead)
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
      <h2>Shortest Remaining Time First (SRTF) Scheduling</h2>
      <div className="algorithm-content">
        <p>
          SRTF is a preemptive version of SJF where the currently running process can be interrupted
          if a new process arrives with a shorter remaining burst time.
        </p>
        
        <ProcessInput processes={processes} setProcesses={setProcesses} />
        
        <button onClick={calculateSRTF} className="calculate-button">Calculate Schedule</button>
        
        {schedule.length > 0 && <GanttChart schedule={schedule} />}
        
        {/* Results table same as FCFS */}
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
      </div>
    </div>
  );
};

export default SRTF;