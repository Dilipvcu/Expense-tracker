import React from 'react';

const TimeFilter = ({ timeFilter, onTimeFilterChange }) => {
  const filters = [
    { value: 'all', label: 'All Time' },
    { value: 'today', label: 'Today' },
    { value: 'week', label: 'This Week' },
    { value: 'month', label: 'This Month' }
  ];

  return (
    <div className="time-filter-container">
      <h3>Filter by Time Period:</h3>
      <div className="time-filter-buttons">
        {filters.map((filter) => (
          <button
            key={filter.value}
            className={`time-filter-button ${timeFilter === filter.value ? 'active' : ''}`}
            onClick={() => onTimeFilterChange(filter.value)}
          >
            {filter.label}
          </button>
        ))}
      </div>
    </div>
  );
};

export default TimeFilter;
