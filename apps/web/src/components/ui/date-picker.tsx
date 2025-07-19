import React from 'react';
import { cn } from '@/lib/utils';

export interface DatePickerWithRangeProps {
  date?: {
    from?: Date;
    to?: Date;
  };
  onDateChange?: (date: { from?: Date; to?: Date }) => void;
  className?: string;
}

export const DatePickerWithRange: React.FC<DatePickerWithRangeProps> = ({
  date,
  onDateChange,
  className,
}) => {
  const handleFromChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fromDate = e.target.value ? new Date(e.target.value) : undefined;
    onDateChange?.({ from: fromDate, to: date?.to });
  };

  const handleToChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const toDate = e.target.value ? new Date(e.target.value) : undefined;
    onDateChange?.({ from: date?.from, to: toDate });
  };

  return (
    <div className={cn('flex space-x-2', className)}>
      <input
        type="date"
        value={date?.from ? date.from.toISOString().split('T')[0] : ''}
        onChange={handleFromChange}
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      />
      <span className="flex items-center">-</span>
      <input
        type="date"
        value={date?.to ? date.to.toISOString().split('T')[0] : ''}
        onChange={handleToChange}
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
      />
    </div>
  );
};
