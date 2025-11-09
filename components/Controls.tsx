
import React, { useState } from 'react';
import { KOREAN_AIRPORTS } from '../constants';
import type { Airport } from '../types';

interface ControlsProps {
  onVisualize: (airport: Airport, startDate: string, endDate: string) => void;
  isLoading: boolean;
}

export const Controls: React.FC<ControlsProps> = ({ onVisualize, isLoading }) => {
  const [airportCode, setAirportCode] = useState<string>(KOREAN_AIRPORTS[0].code);
  
  // Set default dates to the last 30 days
  const today = new Date();
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(today.getDate() - 30);
  
  const formatDate = (date: Date) => date.toISOString().split('T')[0];

  const [startDate, setStartDate] = useState<string>(formatDate(thirtyDaysAgo));
  const [endDate, setEndDate] = useState<string>(formatDate(today));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedAirport = KOREAN_AIRPORTS.find(ap => ap.code === airportCode);
    if (selectedAirport) {
      onVisualize(selectedAirport, startDate, endDate);
    }
  };

  return (
    <div className="bg-gray-800/60 backdrop-blur-sm rounded-xl p-4 md:p-6 border border-gray-700 shadow-md">
      <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 items-end">
        <div className="flex flex-col">
          <label htmlFor="airport" className="mb-2 text-sm font-medium text-gray-400">Arrival Airport</label>
          <select
            id="airport"
            value={airportCode}
            onChange={(e) => setAirportCode(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
          >
            {KOREAN_AIRPORTS.map(airport => (
              <option key={airport.code} value={airport.code}>{airport.name} ({airport.code})</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col">
          <label htmlFor="start-date" className="mb-2 text-sm font-medium text-gray-400">Start Date</label>
          <input
            type="date"
            id="start-date"
            value={startDate}
            onChange={(e) => setStartDate(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="end-date" className="mb-2 text-sm font-medium text-gray-400">End Date</label>
          <input
            type="date"
            id="end-date"
            value={endDate}
            onChange={(e) => setEndDate(e.target.value)}
            className="bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition"
          />
        </div>
        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:bg-gray-600 disabled:cursor-not-allowed text-white font-bold py-2 px-4 rounded-md transition duration-300 flex items-center justify-center h-10"
        >
          {isLoading ? 'Loading...' : 'Visualize'}
        </button>
      </form>
    </div>
  );
};
