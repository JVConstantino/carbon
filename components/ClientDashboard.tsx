
import React from 'react';
import { Customer, Appointment, ServicePackage } from '../types';
import { ClientView } from './ClientPortal';
import { Calendar, Car, Wrench, Crown, Wand2, ArrowRight } from 'lucide-react';

interface ClientDashboardProps {
  customer: Customer;
  appointments: Appointment[];
  servicePackages: ServicePackage[];
  setCurrentView: (view: ClientView) => void;
  onStartBooking: () => void;
}

const ActionButton: React.FC<{
    icon: React.ElementType, 
    title: string, 
    description: string,
    onClick: () => void
}> = ({ icon: Icon, title, description, onClick }) => (
    <button onClick={onClick} className="bg-white dark:bg-carbon-gray text-left p-6 rounded-2xl border border-zinc-200 dark:border-transparent shadow-lg hover:shadow-carbon-yellow/20 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between">
        <div>
            <div className="bg-carbon-yellow/20 text-carbon-yellow p-3 rounded-lg inline-block mb-4">
                <Icon className="w-7 h-7" />
            </div>
            <h3 className="font-bold text-lg text-zinc-900 dark:text-carbon-white">{title}</h3>
            <p className="text-sm text-zinc-600 dark:text-carbon-white/70 mt-1">{description}</p>
        </div>
        <div className="mt-4 flex justify-end">
            <ArrowRight className="w-5 h-5 text-zinc-400 dark:text-carbon-white/50" />
        </div>
    </button>
);


export const ClientDashboard: React.FC<ClientDashboardProps> = ({ customer, appointments, servicePackages, setCurrentView, onStartBooking }) => {
    const nextAppointment = React.useMemo(() => 
        appointments
            .filter(a => new Date(a.scheduledAt) >= new Date())
            .sort((a,b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
            [0],
    [appointments]);

    const nextAppointmentService = nextAppointment ? servicePackages.find(s => s.id === nextAppointment.servicePackageId) : null;

    const actionItems = [
      {
        icon: Wrench,
        title: "Agendar um Serviço",
        description: "Escolha um dos nossos pacotes e marque um horário.",
        action: onStartBooking
      },
      {
        icon: Calendar,
        title: "Histórico de Serviços",
        description: "Veja todos os seus agendamentos passados e futuros.",
        action: () => setCurrentView('appointments')
      },
      {
        icon: Car,
        title: "Meus Veículos",
        description: "Gerencie os veículos cadastrados na sua conta.",
        action: () => setCurrentView('vehicles')
      },
      {
        icon: Wand2,
        title: "Orçamento com IA",
        description: "Envie uma foto e deixe nossa IA te ajudar a escolher.",
        action: () => setCurrentView('ai-quote')
      },
      {
        icon: Crown,
        title: "Clube de Assinatura",
        description: "Veja os benefícios do seu plano ou assine agora.",
        action: () => setCurrentView('subscriptions')
      }
    ];

    return (
        <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">
                Bem-vindo(a), <span className="text-carbon-yellow">{customer.name.split(' ')[0]}</span>!
            </h1>

            <div className="mt-8">
                {nextAppointment && nextAppointmentService ? (
                    <div className="bg-gradient-to-r from-yellow-400 to-yellow-500 dark:from-carbon-yellow dark:to-yellow-500 text-carbon-black p-6 rounded-2xl shadow-xl">
                        <h2 className="text-sm font-bold uppercase tracking-wider">Seu Próximo Agendamento</h2>
                        <p className="text-2xl font-black mt-1">{nextAppointmentService.name}</p>
                        <p className="font-semibold mt-1">
                            {new Date(nextAppointment.scheduledAt).toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
                            {' às '}
                            {new Date(nextAppointment.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                    </div>
                ) : (
                    <div className="bg-white dark:bg-carbon-gray p-6 rounded-2xl border border-zinc-200 dark:border-transparent text-center">
                        <h2 className="font-bold text-zinc-800 dark:text-carbon-white">Nenhum agendamento futuro.</h2>
                        <p className="text-zinc-600 dark:text-carbon-white/70">Que tal deixar seu carro brilhando?</p>
                        <button onClick={onStartBooking} className="mt-4 px-5 py-2.5 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-200">
                           Agendar um Serviço
                        </button>
                    </div>
                )}
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8">
                {actionItems.map(item => (
                  <ActionButton
                    key={item.title}
                    icon={item.icon}
                    title={item.title}
                    description={item.description}
                    onClick={item.action}
                  />
                ))}
            </div>
        </div>
    );
};
