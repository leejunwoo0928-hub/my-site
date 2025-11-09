
import React, { useState, useCallback } from 'react';
import { Header } from './components/Header';
import { Controls } from './components/Controls';
import { MapVisualization } from './components/MapVisualization';
import { DataTable } from './components/DataTable';
import { Spinner } from './components/Spinner';
import { generateFlightData } from './services/geminiService';
import { KOREAN_AIRPORTS } from './constants';
import type { FlightData, Airport } from './types';

const App: React.FC = () => {
  const [flightData, setFlightData] = useState<FlightData[]>([]);
  const [selectedAirport, setSelectedAirport] = useState<Airport>(KOREAN_AIRPORTS[0]);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isInitialState, setIsInitialState] = useState<boolean>(true);

  const handleVisualize = useCallback(async (airport: Airport, startDate: string, endDate: string) => {
    setIsLoading(true);
    setError(null);
    setIsInitialState(false);
    try {
      const data = await generateFlightData(airport, startDate, endDate);
      setFlightData(data);
      setSelectedAirport(airport);
    } catch (err) {
      console.error(err);
      setError('Failed to generate flight data. Please try again.');
      setFlightData([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <div className="min-h-screen bg-gray-900 text-gray-100 font-sans flex flex-col">
      <Header />
      <main className="flex-grow container mx-auto p-4 md:p-6 lg:p-8 flex flex-col">
        <Controls onVisualize={handleVisualize} isLoading={isLoading} />
        
        <div className="flex-grow bg-gray-800 rounded-xl shadow-2xl mt-6 p-4 md:p-6 flex flex-col min-h-0">
          {isLoading ? (
            <div className="flex-grow flex flex-col items-center justify-center">
              <Spinner />
              <p className="mt-4 text-lg text-gray-400">Analyzing flight data with Gemini...</p>
              <p className="text-sm text-gray-500">This may take a moment.</p>
            </div>
          ) : error ? (
            <div className="flex-grow flex items-center justify-center text-center text-red-400">
              <div className="bg-red-900/20 p-6 rounded-lg">
                <h3 className="text-xl font-semibold mb-2">An Error Occurred</h3>
                <p>{error}</p>
              </div>
            </div>
          ) : isInitialState ? (
             <div className="flex-grow flex items-center justify-center text-center text-gray-400">
              <div className="max-w-md">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-20 w-20 mx-auto mb-4 text-gray-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
                <h2 className="text-2xl font-bold mb-2 text-white">Welcome to the Flight Analyzer</h2>
                <p>Select an arrival airport and a date range, then click "Visualize" to see inbound flight data.</p>
              </div>
            </div>
          ) : flightData.length > 0 ? (
            <div className="flex flex-col lg:flex-row gap-6 flex-grow min-h-0">
              <div className="lg:w-2/3 h-96 lg:h-auto rounded-lg overflow-hidden border border-gray-700">
                <MapVisualization flightData={flightData} targetAirport={selectedAirport} />
              </div>
              <div className="lg:w-1/3 flex-shrink-0">
                <DataTable data={flightData} />
              </div>
            </div>
          ) : (
            <div className="flex-grow flex items-center justify-center text-center text-gray-500">
              <p>No flight data found for the selected criteria.</p>
            </div>
          )}
        </div>
      </main>
      <footer className="text-center p-4 text-xs text-gray-500">
        Powered by Google Gemini and D3.js
      </footer>
    </div>
  );
};

export default App;
