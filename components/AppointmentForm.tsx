
import React, { useState, useMemo, useEffect } from 'react';
import { Appointment, ServicePackage, Customer, Vehicle, AddonService, CustomerSubscription, SubscriptionPlan } from '../types';
import { BrainCircuit } from 'lucide-react';

interface AppointmentFormProps {
  customers: Customer[];
  vehicles: Vehicle[];
  servicePackages: ServicePackage[];
  addonServices: AddonService[];
  onSubmit: (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  isClientView?: boolean;
  customerId?: string;
  selectedPackageId?: string;
  customerSubscription?: CustomerSubscription;
  subscriptionPlans?: SubscriptionPlan[];
  onAIScheduleSuggest?: (serviceDuration: number) => Promise<string[]>;
}

const getInitialFormState = (customerId: string = '', selectedPackageId: string = ''): Omit<Appointment, 'id' | 'createdAt'> => ({
  customerId: customerId,
  vehicleId: '',
  servicePackageId: selectedPackageId,
  scheduledAt: '',
  notes: '',
  addonIds: [],
});

export const AppointmentForm: React.FC<AppointmentFormProps> = (props) => {
  const { 
    customers, vehicles, servicePackages, addonServices, onSubmit, onClose, 
    isClientView = false, customerId = '', selectedPackageId = '',
    customerSubscription, subscriptionPlans, onAIScheduleSuggest
  } = props;
  
  const [appointment, setAppointment] = useState(getInitialFormState(customerId, selectedPackageId));
  const [isSuggesting, setIsSuggesting] = useState(false);
  const [suggestedSlots, setSuggestedSlots] = useState<string[]>([]);

  useEffect(() => {
    setAppointment(getInitialFormState(customerId, selectedPackageId))
  }, [customerId, selectedPackageId]);

  const availableVehicles = useMemo(() => {
    const currentCustomerId = isClientView ? customerId : appointment.customerId;
    if (!currentCustomerId) return [];
    return vehicles.filter(v => v.customerId === currentCustomerId);
  }, [isClientView, customerId, appointment.customerId, vehicles]);
  
  const selectedPackage = useMemo(() => {
      return servicePackages.find(p => p.id === appointment.servicePackageId);
  }, [appointment.servicePackageId, servicePackages]);
  
  const subscriptionBenefit = useMemo(() => {
    if (!isClientView || !customerSubscription || !subscriptionPlans || !selectedPackage) return null;
    
    const plan = subscriptionPlans.find(p => p.id === customerSubscription.planId);
    if (!plan || plan.mainServicePackageId !== selectedPackage.id) return null;

    const benefitUsedThisMonth = customerSubscription.lastBenefitUsedDate && new Date(customerSubscription.lastBenefitUsedDate).getMonth() === new Date().getMonth();

    if (!benefitUsedThisMonth) {
      return { free: true, discount: 0 };
    }
    return { free: false, discount: plan.discountPercentage };
  }, [customerSubscription, subscriptionPlans, selectedPackage, isClientView]);


  const totalPrice = useMemo(() => {
    if (!selectedPackage) return 0;
    
    let basePrice = selectedPackage.basePrice;
    const addonsPrice = appointment.addonIds.reduce((total, id) => {
        const addon = addonServices.find(a => a.id === id);
        return total + (addon?.price || 0);
    }, 0);

    if(subscriptionBenefit?.free) {
        basePrice = 0;
    }

    return basePrice + addonsPrice;
  }, [appointment.addonIds, selectedPackage, addonServices, subscriptionBenefit]);

  const handleSuggestionClick = async () => {
    if (!onAIScheduleSuggest || !selectedPackage) return;
    setIsSuggesting(true);
    setSuggestedSlots([]);
    try {
        const slots = await onAIScheduleSuggest(selectedPackage.durationMinutes);
        setSuggestedSlots(slots);
    } catch(e) {
        alert(`Erro ao sugerir horários: ${e instanceof Error ? e.message : ''}`);
    } finally {
        setIsSuggesting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'customerId') {
      // Reset vehicle when customer changes
      setAppointment(prev => ({ ...prev, customerId: value, vehicleId: '' }));
    } else {
      setAppointment(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAddonToggle = (addonId: string) => {
    setAppointment(prev => {
        const hasAddon = prev.addonIds.includes(addonId);
        if (hasAddon) {
            return { ...prev, addonIds: prev.addonIds.filter(id => id !== addonId) };
        } else {
            return { ...prev, addonIds: [...prev.addonIds, addonId] };
        }
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if ((!isClientView && !appointment.customerId) || !appointment.vehicleId || !appointment.servicePackageId || !appointment.scheduledAt) {
      alert("Por favor, preencha todos os campos obrigatórios.");
      return;
    }
    onSubmit(appointment);
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {!isClientView && (
         <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="customerId" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Cliente *</label>
              <select name="customerId" id="customerId" value={appointment.customerId} onChange={handleChange} required className={inputStyle}>
                <option value="">-- Selecione um cliente --</option>
                {customers.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
                <label htmlFor="servicePackageId" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Pacote de Serviço *</label>
                 <select name="servicePackageId" id="servicePackageId" value={appointment.servicePackageId} onChange={handleChange} required className={inputStyle}>
                  <option value="">-- Selecione um pacote --</option>
                  {servicePackages.map(pkg => (
                      <option key={pkg.id} value={pkg.id}>{pkg.name}</option>
                  ))}
                </select>
              </div>
        </div>
      )}

      {isClientView && selectedPackage && (
          <div className="p-4 bg-zinc-100 dark:bg-carbon-gray-light rounded-lg">
              <h3 className="text-lg font-bold text-carbon-yellow">{selectedPackage.name}</h3>
              <p className="text-sm text-zinc-600 dark:text-carbon-white/70">{selectedPackage.description}</p>
              {subscriptionBenefit?.free && (
                  <p className="mt-2 text-sm font-bold text-green-500 bg-green-500/10 p-2 rounded-md">
                      ✓ Este serviço está incluso na sua assinatura este mês!
                  </p>
              )}
          </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="vehicleId" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Veículo *</label>
          <select name="vehicleId" id="vehicleId" value={appointment.vehicleId} onChange={handleChange} required disabled={isClientView ? false : !appointment.customerId} className={`${inputStyle} disabled:opacity-50`}>
            <option value="">-- Selecione um veículo --</option>
            {availableVehicles.map(v => (
              <option key={v.id} value={v.id}>{v.brand} {v.model} ({v.plate})</option>
            ))}
          </select>
        </div>
         <div>
          <label htmlFor="scheduledAt" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Data e Hora *</label>
          <input type="datetime-local" name="scheduledAt" id="scheduledAt" value={appointment.scheduledAt} onChange={handleChange} required className={inputStyle} />
        </div>
      </div>

      {onAIScheduleSuggest && (
        <div className="p-4 bg-zinc-100 dark:bg-carbon-gray-dark rounded-lg">
            <button type="button" onClick={handleSuggestionClick} disabled={isSuggesting || !selectedPackage} className="flex items-center gap-2 text-sm font-semibold text-blue-500 hover:text-blue-400 disabled:opacity-50 disabled:cursor-not-allowed">
                <BrainCircuit className={`w-4 h-4 ${isSuggesting ? 'animate-spin' : ''}`} />
                {isSuggesting ? 'Buscando horários...' : 'Sugerir Horários com IA'}
            </button>
            {suggestedSlots.length > 0 && (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2 animate-fade-in">
                    {suggestedSlots.map(slot => (
                        <button 
                            key={slot} 
                            type="button" 
                            onClick={() => setAppointment(p => ({...p, scheduledAt: slot.slice(0,16)}))}
                            className="p-2 text-xs font-semibold bg-carbon-yellow/80 text-carbon-black rounded-md hover:bg-carbon-yellow transition-colors"
                        >
                            {new Date(slot).toLocaleString('pt-BR', {day: '2-digit', month:'2-digit', hour:'2-digit', minute:'2-digit'})}
                        </button>
                    ))}
                </div>
            )}
        </div>
      )}
      
      {isClientView && addonServices.length > 0 && (
          <div className="border-t border-b border-zinc-200 dark:border-carbon-gray py-6">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white">Adicionar Extras</h3>
            <p className="text-sm text-zinc-500 dark:text-carbon-white/60 mb-4">Turbine seu pacote com nossos serviços adicionais.</p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {addonServices.map(addon => (
                  <label key={addon.id} className="flex items-start p-3 bg-zinc-100 dark:bg-carbon-gray-light rounded-lg cursor-pointer hover:bg-zinc-200 dark:hover:bg-carbon-gray transition-colors">
                      <input 
                        type="checkbox"
                        checked={appointment.addonIds.includes(addon.id)}
                        onChange={() => handleAddonToggle(addon.id)}
                        className="h-5 w-5 rounded-sm border-gray-300 text-carbon-yellow focus:ring-carbon-yellow mt-1 flex-shrink-0"
                      />
                      <div className="ml-3">
                        <span className="font-semibold text-zinc-800 dark:text-carbon-white">{addon.name}</span>
                        <span className="text-green-600 dark:text-green-400 font-bold ml-2">+ R${addon.price.toFixed(2)}</span>
                        <p className="text-xs text-zinc-600 dark:text-carbon-white/70">{addon.description}</p>
                      </div>
                  </label>
              ))}
            </div>
          </div>
      )}

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Notas (Opcional)</label>
        <textarea name="notes" id="notes" value={appointment.notes} onChange={handleChange} rows={3} placeholder="Alguma observação para a equipe?" className={inputStyle} />
      </div>

      {isClientView && (
        <div className="bg-zinc-100 dark:bg-carbon-gray p-4 rounded-lg flex justify-between items-center">
            <span className="text-lg font-semibold text-zinc-600 dark:text-carbon-white/70">Preço Total Estimado:</span>
            <p className="font-black text-2xl text-carbon-yellow">R${totalPrice.toFixed(2)}</p>
        </div>
      )}

      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          Confirmar Agendamento
        </button>
      </div>
    </form>
  );
};