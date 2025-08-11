

import React, { useState, useMemo, useEffect } from 'react';
import { Appointment, Order, OrderStatus, Vehicle, ServicePackage, AddonService, CustomerSubscription, SubscriptionPlan } from '../types';
import { Icon, PlusIcon, CalendarIcon, CreditCardIcon, XIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';
import { Modal } from './Modal';
import { AppointmentForm } from './AppointmentForm';
import { Clock, Wrench, Check, Image as ImageIcon, XCircle } from 'lucide-react';

interface ClientAppointmentsPageProps {
  appointments: Appointment[];
  orders: Order[];
  vehicles: Vehicle[];
  servicePackages: ServicePackage[];
  addonServices: AddonService[];
  onAddAppointment: (appointment: Omit<Appointment, 'id' | 'createdAt' | 'customerId'>) => void;
  onPayForOrder: (orderId: string) => void;
  customerId: string;
  customerSubscription?: CustomerSubscription;
  subscriptionPlans: SubscriptionPlan[];
  onAIScheduleSuggest: (serviceDuration: number) => Promise<string[]>;
  serviceToBookFromAI?: string | null;
  onBookingComplete: () => void;
  bookingStep: 'list' | 'select_package';
  setBookingStep: (step: 'list' | 'select_package') => void;
}

const ServiceTimeline: React.FC<{ status: OrderStatus | 'Agendado' }> = ({ status }) => {
    const steps = [
        { name: 'Aguardando Início', status: OrderStatus.AGUARDANDO, icon: Clock },
        { name: 'Em Andamento', status: OrderStatus.EM_ANDAMENTO, icon: Wrench },
        { name: 'Finalizado', status: OrderStatus.FINALIZADO, icon: Check },
    ];

    let currentStepIndex: number;
    switch (status) {
        case 'Agendado':
            currentStepIndex = -1;
            break;
        case OrderStatus.AGUARDANDO:
            currentStepIndex = 0;
            break;
        case OrderStatus.EM_ANDAMENTO:
            currentStepIndex = 1;
            break;
        case OrderStatus.FINALIZADO:
            currentStepIndex = 2;
            break;
        case OrderStatus.CANCELADO:
            return (
                <div className="flex items-center gap-2 mt-4 text-red-500">
                    <XCircle className="w-5 h-5"/>
                    <p className="font-semibold text-sm">Serviço Cancelado</p>
                </div>
            );
        default:
            currentStepIndex = -1;
    }

    return (
        <div className="w-full mt-4">
            <div className="flex items-center">
                {steps.map((step, index) => {
                    const isCompleted = index < currentStepIndex;
                    const isActive = index === currentStepIndex;
                    return (
                        <React.Fragment key={step.status}>
                            <div className="flex flex-col items-center">
                                <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all duration-300 ${isCompleted ? 'bg-green-500 text-white' : isActive ? 'bg-carbon-yellow text-carbon-black ring-2 ring-carbon-yellow/50' : 'bg-zinc-200 dark:bg-carbon-gray-light text-zinc-500 dark:text-carbon-white/50'}`}>
                                    <step.icon className="w-4 h-4" />
                                </div>
                                <p className={`mt-2 text-xs text-center font-semibold ${isActive ? 'text-carbon-yellow' : 'text-zinc-500 dark:text-carbon-white/60'}`}>{step.name}</p>
                            </div>
                            {index < steps.length - 1 && (
                                <div className={`flex-1 h-1 mx-2 transition-colors duration-300 ${isCompleted ? 'bg-green-500' : 'bg-zinc-200 dark:bg-carbon-gray-light'}`} />
                            )}
                        </React.Fragment>
                    );
                })}
            </div>
        </div>
    );
};


const ImageGalleryModal: React.FC<{ images: string[]; title: string; onClose: () => void }> = ({ images, title, onClose }) => {
    const [currentIndex, setCurrentIndex] = useState(0);

    const nextImage = () => setCurrentIndex(prev => (prev + 1) % images.length);
    const prevImage = () => setCurrentIndex(prev => (prev - 1 + images.length) % images.length);

    if (images.length === 0) return null;

    return (
        <div className="relative">
            <img src={images[currentIndex]} alt={`${title} ${currentIndex + 1}`} className="w-full h-auto max-h-[70vh] object-contain rounded-lg" />
            {images.length > 1 && (
                <>
                    <button onClick={prevImage} className="absolute left-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"><Icon><ChevronLeftIcon/></Icon></button>
                    <button onClick={nextImage} className="absolute right-2 top-1/2 -translate-y-1/2 bg-black/50 text-white p-2 rounded-full hover:bg-black/70 transition-colors"><Icon><ChevronRightIcon/></Icon></button>
                </>
            )}
        </div>
    );
};


export const ClientAppointmentsPage: React.FC<ClientAppointmentsPageProps> = (props) => {
  const { appointments, orders, vehicles, servicePackages, addonServices, onAddAppointment, onPayForOrder, customerId, customerSubscription, subscriptionPlans, onAIScheduleSuggest, serviceToBookFromAI, onBookingComplete, bookingStep, setBookingStep } = props;
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);

  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [modalImages, setModalImages] = useState<string[]>([]);
  const [modalTitle, setModalTitle] = useState('');

  const handleSelectPackage = (pkgId: string) => {
    setSelectedPackageId(pkgId);
    setIsFormModalOpen(true);
  };

  useEffect(() => {
    if (serviceToBookFromAI) {
      handleSelectPackage(serviceToBookFromAI);
    }
  }, [serviceToBookFromAI]);

  const sortedAppointments = useMemo(() => 
    [...appointments].sort((a,b) => new Date(b.scheduledAt).getTime() - new Date(a.scheduledAt).getTime()),
    [appointments]
  );
  
  const handleAddSubmit = (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'customerId'>) => {
    onAddAppointment(appointmentData);
    setIsFormModalOpen(false);
    onBookingComplete();
  };
  
  const handleCloseFormModal = () => {
    setIsFormModalOpen(false);
    onBookingComplete();
  };

  const openImageModal = (images: string[], title: string) => {
    setModalImages(images);
    setModalTitle(title);
    setIsImageModalOpen(true);
  };

  const renderListView = () => (
    <div className="space-y-4">
        {sortedAppointments.length === 0 ? (
            <div className="text-center py-16 bg-white dark:bg-carbon-gray rounded-xl border border-zinc-200 dark:border-transparent">
                <Icon className="mx-auto h-12 w-12 text-zinc-400 dark:text-carbon-white/30"><CalendarIcon /></Icon>
                <h3 className="mt-4 text-xl font-bold text-zinc-900 dark:text-carbon-white">Nenhum Agendamento Encontrado</h3>
                <p className="text-zinc-600 dark:text-carbon-white/60 mt-2">Clique em "Novo Agendamento" para agendar seu primeiro serviço.</p>
            </div>
        ) : (
            sortedAppointments.map(appt => {
                const order = orders.find(o => o.appointmentId === appt.id);
                const vehicle = vehicles.find(v => v.id === appt.vehicleId);
                const servicePackage = servicePackages.find(p => p.id === appt.servicePackageId);
                const scheduledDate = new Date(appt.scheduledAt);
                const status = order ? order.status : 'Agendado';

                return (
                    <div key={appt.id} className="bg-white dark:bg-carbon-gray rounded-xl shadow-lg p-5 flex flex-col md:flex-row items-start justify-between gap-4 border border-zinc-200 dark:border-transparent">
                    <div className="flex items-start gap-4 flex-1">
                        <div className="text-center flex-shrink-0 w-20">
                           <p className="text-sm font-bold text-carbon-yellow uppercase">{scheduledDate.toLocaleString('pt-BR', { month: 'short' })}</p>
                           <p className="text-4xl font-black text-zinc-900 dark:text-carbon-white">{scheduledDate.getDate()}</p>
                           <p className="text-xs text-zinc-500 dark:text-carbon-white/60">{scheduledDate.toLocaleTimeString('pt-BR', {hour: '2-digit', minute:'2-digit'})}</p>
                        </div>
                        <div className="border-l border-zinc-200 dark:border-carbon-gray-light pl-4 flex-1">
                            <h2 className="text-lg font-bold text-zinc-900 dark:text-carbon-white">{servicePackage?.name || 'Serviço Desconhecido'}</h2>
                            <p className="text-sm text-zinc-700 dark:text-carbon-white/80">{vehicle?.brand} {vehicle?.model} - {vehicle?.plate}</p>
                            
                            <ServiceTimeline status={status} />

                            <div className="mt-4 flex flex-col sm:flex-row items-start sm:items-center gap-3">
                                {order?.gallery && order.gallery.length > 0 && (
                                     <button
                                        onClick={() => openImageModal(order.gallery!, `Fotos: ${servicePackage?.name}`)}
                                        className="flex items-center gap-2 px-3 py-1.5 text-sm font-bold rounded-lg transition-all duration-200 bg-blue-500 text-white hover:bg-blue-600"
                                    >
                                        <ImageIcon className="w-4 h-4"/>
                                        <span>Ver Fotos do Serviço</span>
                                    </button>
                                )}
                                {order && order.status === OrderStatus.FINALIZADO && order.paymentStatus === 'Pendente' && (
                                    <button
                                        onClick={() => onPayForOrder(order.id)}
                                        className="flex items-center gap-2 px-4 py-2 font-bold rounded-lg transition-all duration-200 w-full sm:w-auto justify-center bg-green-500 text-white hover:bg-green-600 transform hover:scale-105"
                                    >
                                        <Icon className="w-5 h-5"><CreditCardIcon/></Icon>
                                        <span>Pagar Agora R${order.totalAmount.toFixed(2)}</span>
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                    </div>
                );
            })
        )}
    </div>
  );

  const renderPackageSelection = () => (
     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {servicePackages.map(pkg => (
          <div key={pkg.id} className="bg-white dark:bg-carbon-gray rounded-xl p-6 flex flex-col justify-between shadow-lg border border-zinc-200 dark:border-transparent hover:shadow-carbon-yellow/10 hover:-translate-y-1 transition-all duration-300">
            <div>
              <h2 className="text-xl font-bold text-carbon-yellow">{pkg.name}</h2>
              <p className="text-sm text-zinc-600 dark:text-carbon-white/70 mt-2 h-16 overflow-hidden">{pkg.description}</p>
              <div className="mt-4 border-t border-zinc-200 dark:border-carbon-gray-light pt-4 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-carbon-white/60">A partir de</span>
                  <span className="font-semibold text-lg">R${pkg.basePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-500 dark:text-carbon-white/60">Duração</span>
                  <span className="font-semibold">{pkg.durationMinutes} min</span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 mt-4 pt-4 border-t border-zinc-200 dark:border-carbon-gray-light">
                {pkg.gallery?.length > 0 ?
                    <button onClick={() => openImageModal(pkg.gallery, `Galeria: ${pkg.name}`)} className="px-4 py-2 text-sm font-semibold rounded-md bg-zinc-200 dark:bg-carbon-gray-light hover:bg-zinc-300 dark:hover:bg-carbon-gray transition-colors">
                        Ver Galeria
                    </button>
                    : <div/>
                }
              <button onClick={() => handleSelectPackage(pkg.id)} className="flex-1 text-center px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200">
                Selecionar
              </button>
            </div>
          </div>
        ))}
     </div>
  );

  return (
    <div>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">
            {bookingStep === 'list' ? 'Meus Agendamentos' : 'Escolha um Serviço'}
        </h1>
        {bookingStep === 'list' ? (
            <button
                onClick={() => setBookingStep('select_package')}
                className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200"
            >
                <Icon className="w-5 h-5"><PlusIcon /></Icon>
                <span>Novo Agendamento</span>
            </button>
        ) : (
             <button
                onClick={() => setBookingStep('list')}
                className="flex items-center gap-2 px-4 py-2 bg-zinc-200 dark:bg-carbon-gray text-zinc-800 dark:text-carbon-white font-bold rounded-lg hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors"
            >
                <Icon className="w-5 h-5"><XIcon /></Icon>
                <span>Cancelar</span>
            </button>
        )}
      </div>
      
      {bookingStep === 'list' ? renderListView() : renderPackageSelection()}
      
      {selectedPackageId && (
        <Modal isOpen={isFormModalOpen} onClose={handleCloseFormModal} title="Finalizar Agendamento">
            <AppointmentForm
              isClientView={true}
              customerId={customerId}
              customers={[]}
              vehicles={vehicles}
              servicePackages={servicePackages}
              addonServices={addonServices}
              selectedPackageId={selectedPackageId}
              onSubmit={handleAddSubmit}
              onClose={handleCloseFormModal}
              customerSubscription={customerSubscription}
              subscriptionPlans={subscriptionPlans}
              onAIScheduleSuggest={onAIScheduleSuggest}
            />
        </Modal>
      )}

      {isImageModalOpen && (
        <Modal isOpen={isImageModalOpen} onClose={() => setIsImageModalOpen(false)} title={modalTitle}>
            <ImageGalleryModal images={modalImages} title={modalTitle} onClose={() => setIsImageModalOpen(false)} />
        </Modal>
      )}

    </div>
  );
};
