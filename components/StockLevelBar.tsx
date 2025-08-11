import React from 'react';

interface StockLevelBarProps {
  currentStock: number;
  minStock: number;
}

export const StockLevelBar: React.FC<StockLevelBarProps> = ({ currentStock, minStock }) => {
  if (minStock <= 0) {
    // Cannot calculate percentage if minStock is 0 or less, render a full neutral bar
    return (
      <div className="w-full bg-zinc-200 dark:bg-carbon-gray-light rounded-full h-2">
        <div className="bg-zinc-400 h-2 rounded-full" style={{ width: '100%' }}></div>
      </div>
    );
  }
  
  // The 'target' is considered double the minimum stock.
  // When currentStock == minStock, the bar will be at 50%.
  const targetStock = minStock * 2;
  const percentage = Math.min((currentStock / targetStock) * 100, 100);

  let barColorClass = 'bg-green-500'; // Healthy
  if (currentStock <= minStock) {
    barColorClass = 'bg-red-500'; // Danger
  } else if (currentStock <= minStock * 1.5) {
    barColorClass = 'bg-yellow-500 dark:bg-carbon-yellow'; // Warning
  }

  return (
    <div className="w-full bg-zinc-200 dark:bg-carbon-gray-light rounded-full h-2 overflow-hidden">
      <div 
        className={`h-2 rounded-full transition-all duration-500 ${barColorClass}`} 
        style={{ width: `${percentage}%` }}
        role="progressbar"
        aria-valuenow={currentStock}
        aria-valuemin={0}
        aria-valuemax={targetStock}
        aria-label={`Nível de estoque: ${currentStock} de ${targetStock}`}
      ></div>
    </div>
  );
};
