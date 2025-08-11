
import React, { useState } from 'react';
import { Appointment, ServicePackage, Customer, Vehicle } from '../types';
import { Icon, ChevronLeftIcon, ChevronRightIcon } from './icons';

interface CalendarViewProps {
  appointments: Appointment[];
  servicePackages: ServicePackage[];
  customers: Customer[];
  vehicles: Vehicle[];
}

const daysOfWeek = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const CalendarView: React.FC<CalendarViewProps> = ({ appointments, servicePackages, customers, vehicles }) => {
  const [currentDate, setCurrentDate] = useState(new Date());

  const firstDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const lastDayOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);

  const startingDay = firstDayOfMonth.getDay();
  const totalDays = lastDayOfMonth.getDate();

  const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));

  const today = new Date();

  const getAppointmentsForDay = (day: number) => {
    return appointments.filter(app => {
        const appDate = new Date(app.scheduledAt);
        return appDate.getDate() === day &&
               appDate.getMonth() === currentDate.getMonth() &&
               appDate.getFullYear() === currentDate.getFullYear();
    }).sort((a,b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime());
  };

  return (
    <div className="bg-white dark:bg-carbon-gray p-6 rounded-xl border border-zinc-200 dark:border-transparent">
      <div className="flex justify-between items-center mb-4">
        <button onClick={prevMonth} className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-carbon-gray-light">
          <Icon className="w-6 h-6"><ChevronLeftIcon /></Icon>
        </button>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">
          {currentDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
        </h2>
        <button onClick={nextMonth} className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-carbon-gray-light">
          <Icon className="w-6 h-6"><ChevronRightIcon /></Icon>
        </button>
      </div>

      <div className="grid grid-cols-7 gap-px">
        {daysOfWeek.map(day => (
          <div key={day} className="text-center font-semibold text-sm text-zinc-600 dark:text-carbon-white/70 py-2">
            {day}
          </div>
        ))}
        
        {Array.from({ length: startingDay }).map((_, i) => (
          <div key={`empty-start-${i}`} className="border-t border-zinc-200 dark:border-carbon-gray-light bg-zinc-50 dark:bg-carbon-gray-dark min-h-[120px]"></div>
        ))}
        
        {Array.from({ length: totalDays }).map((_, i) => {
          const day = i + 1;
          const isToday = day === today.getDate() && currentDate.getMonth() === today.getMonth() && currentDate.getFullYear() === today.getFullYear();
          const dayAppointments = getAppointmentsForDay(day);

          return (
            <div key={day} className="border-t border-l border-zinc-200 dark:border-carbon-gray-light p-2 min-h-[120px] flex flex-col">
              <span className={`font-semibold text-sm ${isToday ? 'bg-carbon-yellow text-carbon-black rounded-full w-7 h-7 flex items-center justify-center' : ''}`}>
                {day}
              </span>
              <div className="mt-1 space-y-1 overflow-y-auto text-xs">
                {dayAppointments.map(app => {
                    const pkg = servicePackages.find(p => p.id === app.servicePackageId);
                    const customer = customers.find(c => c.id === app.customerId);
                    const vehicle = vehicles.find(v => v.id === app.vehicleId);
                    return (
                        <div key={app.id} className="bg-carbon-yellow/80 text-carbon-black p-1.5 rounded-md leading-tight">
                            <p className="font-bold truncate">{new Date(app.scheduledAt).toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})} - {customer?.name}</p>
                            <p className="truncate">{vehicle?.brand} {vehicle?.model}</p>
                        </div>
                    );
                })}
              </div>
            </div>
          );
        })}

        {Array.from({ length: 42 - totalDays - startingDay }).map((_, i) => (
             <div key={`empty-end-${i}`} className="border-t border-l border-zinc-200 dark:border-carbon-gray-light bg-zinc-50 dark:bg-carbon-gray-dark min-h-[120px]"></div>
        ))}

      </div>
    </div>
  );
};
