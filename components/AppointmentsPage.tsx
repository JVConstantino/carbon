
import React, { useState } from 'react';
import { Appointment, Order, ServicePackage, Customer, Vehicle, AddonService } from '../types';
import { Icon, CalendarIcon, PlusIcon, ViewListIcon, CalendarTodayIcon } from './icons';
import { Modal } from './Modal';
import { AppointmentForm } from './AppointmentForm';
import { CalendarView } from './CalendarView';

interface AppointmentsPageProps {
  appointments: Appointment[];
  orders: Order[];
  customers: Customer[];
  vehicles: Vehicle[];
  servicePackages: ServicePackage[];
  addonServices: AddonService[];
  onCreateOrder: (appointmentId: string) => void;
  onAddAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt'>) => void;
  onAIScheduleSuggest: (serviceDuration: number) => Promise<string[]>;
}

type ViewType = 'list' | 'calendar';

const ListView: React.FC<Omit<AppointmentsPageProps, 'onAddAppointment' | 'addonServices' | 'onAIScheduleSuggest'>> = ({ appointments, orders, customers, vehicles, servicePackages, onCreateOrder }) => (
  <div className="space-y-4 mt-6">
    {appointments.map(appt => {
      const servicePackage = servicePackages.find(p => p.id === appt.servicePackageId);
      const customer = customers.find(c => c.id === appt.customerId);
      const vehicle = vehicles.find(v => v.id === appt.vehicleId);
      const hasOrder = orders.some(o => o.appointmentId === appt.id);
      const scheduledDate = new Date(appt.scheduledAt);

      return (
        <div key={appt.id} className="bg-white dark:bg-carbon-gray rounded-xl shadow-lg p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border border-zinc-200 dark:border-transparent">
          <div className="flex items-start gap-4">
            <div className="text-center flex-shrink-0 w-20">
               <p className="text-sm font-bold text-carbon-yellow uppercase">{scheduledDate.toLocaleString('pt-BR', { month: 'short' })}</p>
               <p className="text-4xl font-black text-zinc-900 dark:text-carbon-white">{scheduledDate.getDate()}</p>
               <p className="text-xs text-zinc-500 dark:text-carbon-white/60">{scheduledDate.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</p>
            </div>
            <div className="border-l border-zinc-200 dark:border-carbon-gray-light pl-4">
              <h2 className="text-lg font-bold text-zinc-900 dark:text-carbon-white">{servicePackage?.name || 'Serviço Desconhecido'}</h2>
              <p className="text-sm text-zinc-700 dark:text-carbon-white/80">{vehicle?.brand} {vehicle?.model} - {vehicle?.color} ({vehicle?.plate})</p>
              <p className="text-sm text-zinc-500 dark:text-carbon-white/60">Cliente: {customer?.name || 'Desconhecido'}</p>
              {appt.notes && <p className="text-xs mt-2 italic text-zinc-500 dark:text-carbon-white/50 bg-zinc-100 dark:bg-carbon-gray-dark p-2 rounded-md">Nota: {appt.notes}</p>}
            </div>
          </div>
          <div className="w-full md:w-auto flex justify-end">
             <button
                onClick={() => onCreateOrder(appt.id)}
                disabled={hasOrder}
                className={`flex items-center gap-2 px-4 py-2 font-bold rounded-lg transition-all duration-200 w-full md:w-auto justify-center ${
                  hasOrder
                    ? 'bg-green-600/50 text-white/80 cursor-not-allowed'
                    : 'bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transform hover:scale-105'
                }`}
              >
                <Icon className="w-5 h-5"><PlusIcon /></Icon>
                <span>{hasOrder ? 'Ordem Criada' : 'Criar Ordem'}</span>
              </button>
          </div>
        </div>
      );
    })}
  </div>
);

export const AppointmentsPage: React.FC<AppointmentsPageProps> = (props) => {
  const { appointments, onAddAppointment, customers, vehicles, servicePackages, addonServices, onAIScheduleSuggest } = props;
  const [view, setView] = useState<ViewType>('list');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAddSubmit = (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
    onAddAppointment(appointmentData);
    setIsModalOpen(false);
  };
  
  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Agendamentos</h1>
        <div className="flex items-center gap-2">
          <div className="flex items-center bg-zinc-200 dark:bg-carbon-gray rounded-lg p-1">
            <button onClick={() => setView('list')} className={`p-2 rounded-md transition-colors ${view === 'list' ? 'bg-white dark:bg-carbon-gray-dark shadow' : 'text-zinc-500 dark:text-carbon-white/60'}`}><Icon className="w-5 h-5"><ViewListIcon/></Icon></button>
            <button onClick={() => setView('calendar')} className={`p-2 rounded-md transition-colors ${view === 'calendar' ? 'bg-white dark:bg-carbon-gray-dark shadow' : 'text-zinc-500 dark:text-carbon-white/60'}`}><Icon className="w-5 h-5"><CalendarTodayIcon/></Icon></button>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200"
          >
            <Icon className="w-5 h-5"><PlusIcon /></Icon>
            <span>Novo Agendamento</span>
          </button>
        </div>
      </div>
      
      {appointments.length === 0 ? (
         <div className="text-center py-16 bg-white dark:bg-carbon-gray rounded-xl border border-zinc-200 dark:border-transparent">
           <Icon className="mx-auto h-12 w-12 text-zinc-400 dark:text-carbon-white/30"><CalendarIcon /></Icon>
           <h3 className="mt-4 text-xl font-bold text-zinc-900 dark:text-carbon-white">Nenhum Agendamento Futuro</h3>
           <p className="text-zinc-600 dark:text-carbon-white/60 mt-2">Clique em "Novo Agendamento" para adicionar o primeiro.</p>
         </div>
      ) : (
        <>
          {view === 'list' && <ListView {...props} />}
          {view === 'calendar' && <CalendarView appointments={props.appointments} servicePackages={props.servicePackages} customers={props.customers} vehicles={props.vehicles} />}
        </>
      )}

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Novo Agendamento Manual">
        <AppointmentForm
          customers={customers}
          vehicles={vehicles}
          servicePackages={servicePackages}
          addonServices={addonServices}
          onSubmit={handleAddSubmit}
          onClose={() => setIsModalOpen(false)}
          onAIScheduleSuggest={onAIScheduleSuggest}
        />
      </Modal>

    </div>
  );
};