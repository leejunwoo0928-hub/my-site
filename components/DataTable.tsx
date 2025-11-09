
import React, { useState, useMemo } from 'react';
import type { FlightData } from '../types';

interface DataTableProps {
  data: FlightData[];
}

type SortKey = keyof FlightData;
type SortOrder = 'asc' | 'desc';

export const DataTable: React.FC<DataTableProps> = ({ data }) => {
  const [sortKey, setSortKey] = useState<SortKey>('flight_count');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');

  const sortedData = useMemo(() => {
    const sorted = [...data].sort((a, b) => {
      const valA = a[sortKey];
      const valB = b[sortKey];
      
      if (valA < valB) {
        return sortOrder === 'asc' ? -1 : 1;
      }
      if (valA > valB) {
        return sortOrder === 'asc' ? 1 : -1;
      }
      return 0;
    });
    return sorted;
  }, [data, sortKey, sortOrder]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortOrder('desc');
    }
  };

  const SortIcon: React.FC<{ columnKey: SortKey }> = ({ columnKey }) => {
    if (sortKey !== columnKey) return null;
    return sortOrder === 'desc' ? <span>↓</span> : <span>↑</span>;
  };
  
  const headers: { key: SortKey; label: string }[] = [
    { key: 'departure_city', label: 'City' },
    { key: 'departure_country', label: 'Country' },
    { key: 'flight_count', label: 'Flights' },
  ];

  return (
    <div className="bg-gray-900/50 rounded-lg border border-gray-700 h-full flex flex-col">
      <h3 className="text-lg font-semibold p-4 border-b border-gray-700 text-white">Flight Origins</h3>
      <div className="overflow-y-auto flex-grow">
        <table className="w-full text-sm text-left text-gray-400">
          <thead className="text-xs text-gray-300 uppercase bg-gray-700/50 sticky top-0">
            <tr>
              {headers.map(({ key, label }) => (
                <th key={key} scope="col" className="px-4 py-3 cursor-pointer" onClick={() => handleSort(key)}>
                  <div className="flex items-center gap-1">
                    {label} <SortIcon columnKey={key} />
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, index) => (
              <tr key={index} className="border-b border-gray-700 hover:bg-gray-800/50">
                <td className="px-4 py-3 font-medium text-gray-200 whitespace-nowrap">{row.departure_city}</td>
                <td className="px-4 py-3">{row.departure_country}</td>
                <td className="px-4 py-3 text-cyan-400 font-bold">{row.flight_count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
