
import React, { useState } from 'react';
import { Customer, Vehicle, Appointment, Order, ServicePackage, AddonService, SubscriptionPlan, CustomerSubscription, AIQuoteResponse } from '../types';
import { Theme } from '../App';
import { ClientDashboard } from './ClientDashboard';
import { ClientAppointmentsPage } from './ClientAppointmentsPage';
import { ClientVehiclesPage } from './ClientVehiclesPage';
import { ClientSubscriptionPage } from './ClientSubscriptionPage';
import { SmartQuotePage } from './SmartQuotePage';
import { Header } from './Header';
import { ModernClientSidebar } from './ui/modern-client-sidebar';

export type ClientView = 'dashboard' | 'appointments' | 'vehicles' | 'subscriptions' | 'ai-quote';

interface ClientPortalProps {
  theme: Theme;
  toggleTheme: () => void;
  customer: Customer;
  vehicles: Vehicle[];
  appointments: Appointment[];
  orders: Order[];
  servicePackages: ServicePackage[];
  addonServices: AddonService[];
  subscriptionPlans: SubscriptionPlan[];
  customerSubscription?: CustomerSubscription;
  onAddAppointment: (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'customerId'>) => void;
  onAddVehicle: (vehicleData: Omit<Vehicle, 'id' | 'createdAt' | 'customerId'>) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (vehicleId: string) => void;
  onPayForOrder: (orderId: string) => void;
  onLogout: () => void;
  onSubscribe: (customerId: string, planId: string) => void;
  onUnsubscribe: (customerId: string) => void;
  onAIQuoteRequest: (imageBase64: string, userPrompt: string) => Promise<AIQuoteResponse>;
  onAIScheduleSuggest: (serviceDuration: number) => Promise<string[]>;
}

export const ClientPortal: React.FC<ClientPortalProps> = (props) => {
  const [currentView, setCurrentView] = useState<ClientView>('dashboard');
  const [bookingStep, setBookingStep] = useState<'list' | 'select_package'>('list');
  const [serviceToBookFromAI, setServiceToBookFromAI] = useState<string | null>(null);

  const handleQuoteBook = (packageId: string) => {
    setServiceToBookFromAI(packageId);
    setCurrentView('appointments');
  };

  const handleBookingFlowEnd = () => {
    setServiceToBookFromAI(null);
    setBookingStep('list');
  };

  const handleSetView = (view: ClientView) => {
    if (view !== 'appointments') {
      setBookingStep('list');
    }
    setCurrentView(view);
  };
  
  const handleStartBooking = () => {
    setBookingStep('select_package');
    setCurrentView('appointments');
  };

  const renderView = () => {
    switch(currentView) {
      case 'dashboard':
        return <ClientDashboard 
                  customer={props.customer} 
                  appointments={props.appointments} 
                  servicePackages={props.servicePackages}
                  setCurrentView={handleSetView}
                  onStartBooking={handleStartBooking}
                />;
      case 'appointments':
        return <ClientAppointmentsPage 
                  appointments={props.appointments}
                  orders={props.orders}
                  vehicles={props.vehicles}
                  servicePackages={props.servicePackages}
                  addonServices={props.addonServices}
                  onAddAppointment={props.onAddAppointment}
                  onPayForOrder={props.onPayForOrder}
                  customerId={props.customer.id}
                  customerSubscription={props.customerSubscription}
                  subscriptionPlans={props.subscriptionPlans}
                  onAIScheduleSuggest={props.onAIScheduleSuggest}
                  serviceToBookFromAI={serviceToBookFromAI}
                  onBookingComplete={handleBookingFlowEnd}
                  bookingStep={bookingStep}
                  setBookingStep={setBookingStep}
                />;
      case 'vehicles':
        return <ClientVehiclesPage 
                  vehicles={props.vehicles}
                  onAddVehicle={props.onAddVehicle}
                  onUpdateVehicle={props.onUpdateVehicle}
                  onDeleteVehicle={props.onDeleteVehicle}
                  customerId={props.customer.id}
               />;
      case 'subscriptions':
        return <ClientSubscriptionPage 
                  plans={props.subscriptionPlans}
                  customerSubscription={props.customerSubscription}
                  onSubscribe={(planId) => props.onSubscribe(props.customer.id, planId)}
                  onUnsubscribe={() => props.onUnsubscribe(props.customer.id)}
                  servicePackages={props.servicePackages}
               />;
       case 'ai-quote':
        return <SmartQuotePage 
                  onAIQuoteRequest={props.onAIQuoteRequest}
                  servicePackages={props.servicePackages}
                  onBookService={handleQuoteBook}
               />;
      default:
        return <div>Página não encontrada</div>;
    }
  }

  return (
    <div className="flex h-screen bg-zinc-50 dark:bg-carbon-black font-sans">
        <ModernClientSidebar 
            customer={props.customer}
            currentView={currentView}
            setCurrentView={handleSetView}
            onLogout={props.onLogout}
        />
        <div className="flex-1 flex flex-col overflow-hidden">
            <Header theme={props.theme} toggleTheme={props.toggleTheme} />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white dark:bg-carbon-gray-dark p-6 md:p-8">
                {renderView()}
            </main>
        </div>
     </div>
  );
};
