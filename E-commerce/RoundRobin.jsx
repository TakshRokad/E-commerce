import React, { useState } from 'react';
import ProcessInput from '../Components/ProcessInput';
import GanttChart from '../Components/GanttChart';
import '../styles/main.css';

const RoundRobin = () => {
  const [processes, setProcesses] = useState([
    { id: 1, arrivalTime: 0, burstTime: 5 },
    { id: 2, arrivalTime: 1, burstTime: 3 },
    { id: 3, arrivalTime: 2, burstTime: 8 },
    { id: 4, arrivalTime: 3, burstTime: 6 }
  ]);
  const [timeQuantum, setTimeQuantum] = useState(2);
  const [schedule, setSchedule] = useState([]);
  const [results, setResults] = useState([]);

  const calculateRoundRobin = () => {
    let currentTime = 0;
    const newSchedule = [];
    const newResults = [];
    const queue = [];
    const remainingProcesses = [...processes].map(p => ({ 
      ...p, 
      remainingTime: p.burstTime,
      startTime: null,
      waitingTime: 0
    }));
    
    // Initialize queue with processes that have arrived at time 0
    remainingProcesses
      .filter(p => p.arrivalTime <= currentTime)
      .forEach(p => queue.push(p));
    
    while (queue.length > 0 || remainingProcesses.some(p => p.remainingTime > 0)) {
      if (queue.length === 0) {
        currentTime++;
        // Check if any new processes arrived at this time
        remainingProcesses
          .filter(p => p.arrivalTime === currentTime && p.remainingTime > 0)
          .forEach(p => queue.push(p));
        continue;
      }
      
      const currentProcess = queue.shift();
      
      // Record start time if not already set
      if (currentProcess.startTime === null) {
        currentProcess.startTime = currentTime;
      }
      
      // Determine execution time (minimum of time quantum or remaining time)
      const executionTime = Math.min(timeQuantum, currentProcess.remainingTime);
      const startTime = currentTime;
      currentTime += executionTime;
      currentProcess.remainingTime -= executionTime;
      
      // Add to schedule
      newSchedule.push({
        processId: currentProcess.id,
        start: startTime,
        end: currentTime
      });
      
      // Update waiting times for other processes in queue
      queue.forEach(p => p.waitingTime += executionTime);
      
      // Check for new arrivals during this execution
      const newArrivals = remainingProcesses.filter(p => 
        p.arrivalTime > startTime && 
        p.arrivalTime <= currentTime && 
        p.remainingTime > 0
      );
      
      // Add new arrivals to queue
      newArrivals.forEach(p => queue.push(p));
      
      // If process still has remaining time, add it back to queue
      if (currentProcess.remainingTime > 0) {
        queue.push(currentProcess);
      }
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
      <h2>Round Robin Scheduling</h2>
      <div className="algorithm-content">
        <p>
          Round Robin assigns a fixed time unit per process, and cycles through them.
        </p>
        
        <ProcessInput processes={processes} setProcesses={setProcesses} />
        
        <div className="time-quantum">
          <label>Time Quantum:</label>
          <input
            type="number"
            min="1"
            value={timeQuantum}
            onChange={(e) => setTimeQuantum(parseInt(e.target.value) || 1)}
          />
        </div>
        
        <button onClick={calculateRoundRobin} className="calculate-button">Calculate Schedule</button>
        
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

export default RoundRobin;