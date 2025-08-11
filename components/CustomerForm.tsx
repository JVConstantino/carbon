import React, { useState, useEffect, useMemo } from 'react';
import { Customer, Vehicle } from '../types';
import { Icon, CarIcon } from './icons';

interface CustomerFormProps {
  customerToEdit: Customer | null;
  vehicles: Vehicle[];
  onSubmit: (customerData: Omit<Customer, 'id' | 'createdAt'> | Customer) => void;
  onClose: () => void;
}

const initialFormState: Omit<Customer, 'id' | 'createdAt'> = {
  name: '',
  cpf: '',
  email: '',
  phone: '',
  cep: '',
  street: '',
  number: '',
  neighborhood: '',
  city: '',
  state: '',
  needsPickupAndDelivery: false,
  chargePickupAndDeliveryFee: false,
  pickupAndDeliveryFee: 0,
};

const StepIndicator: React.FC<{ currentStep: number; setStep: (step: number) => void; maxStep: number }> = ({ currentStep, setStep, maxStep }) => {
    const steps = ['Dados Pessoais', 'Endereço e Entrega', 'Garagem'];
    return (
        <div className="flex items-center justify-center mb-6">
            {steps.map((label, index) => {
                const step = index + 1;
                const isCompleted = step < currentStep;
                const isActive = step === currentStep;

                return (
                    <React.Fragment key={step}>
                        <div className="flex flex-col items-center">
                            <button
                                onClick={() => step < currentStep && setStep(step)}
                                disabled={step > currentStep}
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                                    isActive ? 'bg-carbon-yellow text-carbon-black ring-2 ring-carbon-yellow' : 
                                    isCompleted ? 'bg-green-500 text-white' : 
                                    'bg-zinc-200 dark:bg-carbon-gray-light text-zinc-500 dark:text-carbon-white/50'
                                }`}
                            >
                                {isCompleted ? '✓' : step}
                            </button>
                            <span className={`mt-2 text-xs font-semibold ${isActive ? 'text-carbon-yellow' : 'text-zinc-500 dark:text-carbon-white/60'}`}>{label}</span>
                        </div>
                        {step < steps.length && <div className={`flex-1 h-0.5 mx-2 ${isCompleted ? 'bg-green-500' : 'bg-zinc-200 dark:bg-carbon-gray-light'}`}></div>}
                    </React.Fragment>
                );
            })}
        </div>
    );
};

export const CustomerForm: React.FC<CustomerFormProps> = ({ customerToEdit, vehicles, onSubmit, onClose }) => {
  const [step, setStep] = useState(1);
  const [customer, setCustomer] = useState(initialFormState);
  const [isLoadingCep, setIsLoadingCep] = useState(false);
  
  const customerVehicles = useMemo(() => {
    if (!customerToEdit) return [];
    return vehicles.filter(v => v.customerId === customerToEdit.id);
  }, [customerToEdit, vehicles]);

  useEffect(() => {
    if (customerToEdit) {
      setCustomer({
        ...initialFormState,
        ...customerToEdit,
      });
    } else {
      setCustomer(initialFormState);
    }
  }, [customerToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setCustomer(prev => ({ ...prev, [name]: checked, ... (name === 'needsPickupAndDelivery' && !checked && { chargePickupAndDeliveryFee: false, pickupAndDeliveryFee: 0 }) }));
    } else {
        setCustomer(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleCepBlur = async (e: React.FocusEvent<HTMLInputElement>) => {
    const cep = e.target.value.replace(/\D/g, '');
    if (cep.length !== 8) return;

    setIsLoadingCep(true);
    try {
        const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        if (!response.ok) throw new Error('CEP não encontrado');
        const data = await response.json();
        if (data.erro) throw new Error('CEP inválido');
        
        setCustomer(prev => ({
            ...prev,
            street: data.logradouro,
            neighborhood: data.bairro,
            city: data.localidade,
            state: data.uf
        }));
    } catch (error) {
        console.error("Erro ao buscar CEP:", error);
        alert('Não foi possível encontrar o CEP informado. Por favor, verifique e tente novamente.');
    } finally {
        setIsLoadingCep(false);
    }
  };

  const nextStep = () => setStep(s => Math.min(s + 1, 3));
  const prevStep = () => setStep(s => Math.max(s - 1, 1));
  
  const validateStep1 = () => {
      return customer.name.trim() !== '' && customer.email.trim() !== '';
  }

  const handleNext = () => {
    if (step === 1 && !validateStep1()) {
        alert("Nome e E-mail são obrigatórios.");
        return;
    }
    nextStep();
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(customer);
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <StepIndicator currentStep={step} setStep={setStep} maxStep={3}/>
      
      {step === 1 && (
        <div className="space-y-4 animate-fade-in">
          <h3 className="font-bold text-lg text-zinc-800 dark:text-carbon-white">Dados Pessoais</h3>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Nome Completo *</label>
            <input type="text" name="name" id="name" value={customer.name} onChange={handleChange} required className={inputStyle} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label htmlFor="cpf" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">CPF</label>
                <input type="text" name="cpf" id="cpf" value={customer.cpf || ''} onChange={handleChange} placeholder="000.000.000-00" className={inputStyle} />
            </div>
            <div>
                <label htmlFor="phone" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Telefone</label>
                <input type="tel" name="phone" id="phone" value={customer.phone} onChange={handleChange} placeholder="(XX) XXXXX-XXXX" className={inputStyle} />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">E-mail *</label>
            <input type="email" name="email" id="email" value={customer.email} onChange={handleChange} required className={inputStyle} />
          </div>
        </div>
      )}

      {step === 2 && (
         <div className="space-y-4 animate-fade-in">
          <h3 className="font-bold text-lg text-zinc-800 dark:text-carbon-white">Endereço e Serviço de Entrega</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div className="md:col-span-1 relative">
                    <label htmlFor="cep" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">CEP</label>
                    <input type="text" name="cep" id="cep" value={customer.cep || ''} onChange={handleChange} onBlur={handleCepBlur} placeholder="00000-000" className={inputStyle} />
                    {isLoadingCep && <div className="absolute right-3 top-9 w-5 h-5 border-2 border-carbon-yellow border-t-transparent rounded-full animate-spin"></div>}
               </div>
               <div className="md:col-span-2">
                    <label htmlFor="street" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Endereço</label>
                    <input type="text" name="street" id="street" value={customer.street || ''} onChange={handleChange} className={inputStyle} />
               </div>
           </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
               <div>
                    <label htmlFor="number" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Número</label>
                    <input type="text" name="number" id="number" value={customer.number || ''} onChange={handleChange} className={inputStyle} />
               </div>
               <div className="md:col-span-2">
                    <label htmlFor="neighborhood" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Bairro</label>
                    <input type="text" name="neighborhood" id="neighborhood" value={customer.neighborhood || ''} onChange={handleChange} className={inputStyle} />
               </div>
           </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <div className="md:col-span-1">
                    <label htmlFor="city" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Cidade</label>
                    <input type="text" name="city" id="city" value={customer.city || ''} onChange={handleChange} className={inputStyle} />
               </div>
               <div>
                    <label htmlFor="state" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Estado</label>
                    <input type="text" name="state" id="state" value={customer.state || ''} onChange={handleChange} className={inputStyle} />
               </div>
           </div>
           <div className="pt-4 border-t border-zinc-200 dark:border-carbon-gray">
               <label className="flex items-center gap-3 cursor-pointer">
                 <input type="checkbox" name="needsPickupAndDelivery" checked={customer.needsPickupAndDelivery} onChange={handleChange} className="h-5 w-5 rounded border-zinc-300 text-carbon-yellow focus:ring-carbon-yellow"/>
                 <span className="font-semibold text-zinc-700 dark:text-carbon-white/80">Necessita buscar e devolver?</span>
               </label>

               {customer.needsPickupAndDelivery && (
                <div className="mt-4 pl-8 space-y-2 animate-fade-in">
                    <p className="text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Cobrar adicional por isso?</p>
                    <div className="flex items-center gap-6">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="chargePickupAndDeliveryFee" value="yes" checked={customer.chargePickupAndDeliveryFee === true} onChange={() => setCustomer(p=>({...p, chargePickupAndDeliveryFee: true}))} className="h-4 w-4 text-carbon-yellow focus:ring-carbon-yellow"/>
                            <span>Sim</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input type="radio" name="chargePickupAndDeliveryFee" value="no" checked={customer.chargePickupAndDeliveryFee === false} onChange={() => setCustomer(p=>({...p, chargePickupAndDeliveryFee: false, pickupAndDeliveryFee: 0}))} className="h-4 w-4 text-carbon-yellow focus:ring-carbon-yellow"/>
                            <span>Não</span>
                        </label>
                    </div>
                    {customer.chargePickupAndDeliveryFee && (
                         <div className="pt-2 animate-fade-in">
                            <label htmlFor="pickupAndDeliveryFee" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Valor da Taxa (R$)</label>
                            <input type="number" step="0.01" name="pickupAndDeliveryFee" id="pickupAndDeliveryFee" value={customer.pickupAndDeliveryFee || 0} onChange={(e) => setCustomer(p=>({...p, pickupAndDeliveryFee: parseFloat(e.target.value) || 0}))} className={`${inputStyle} w-40`} />
                        </div>
                    )}
                </div>
               )}
           </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4 animate-fade-in">
            <h3 className="font-bold text-lg text-zinc-800 dark:text-carbon-white">Garagem</h3>
            {customerToEdit ? (
                customerVehicles.length > 0 ? (
                    <div className="space-y-2">
                        {customerVehicles.map(vehicle => (
                            <div key={vehicle.id} className="flex items-center gap-4 p-3 rounded-lg bg-zinc-100 dark:bg-carbon-gray-dark">
                               <Icon className="w-8 h-8 text-zinc-500 dark:text-carbon-white/60 flex-shrink-0"><CarIcon/></Icon>
                               <div>
                                 <p className="font-semibold text-zinc-900 dark:text-carbon-white">{vehicle.brand} {vehicle.model}</p>
                                 <p className="text-sm text-zinc-600 dark:text-carbon-white/70">{vehicle.plate} &bull; {vehicle.color}</p>
                               </div>
                           </div>
                        ))}
                    </div>
                ) : (
                    <p className="text-center text-zinc-500 dark:text-carbon-white/70 py-6">Nenhum veículo cadastrado para este cliente. Gerencie os veículos na página de detalhes do cliente.</p>
                )
            ) : (
                <p className="text-center text-zinc-500 dark:text-carbon-white/70 py-6">Conclua o cadastro do cliente para poder adicionar veículos em sua garagem.</p>
            )}
        </div>
      )}
      
      <div className="flex justify-between items-center gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <div>
            {step > 1 && (
                <button type="button" onClick={prevStep} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">
                    Voltar
                </button>
            )}
        </div>
        <div className="flex items-center gap-3">
             <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-carbon-white/70 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
            {step < 3 && (
                <button type="button" onClick={handleNext} className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
                    Próximo
                </button>
            )}
            {step === 3 && (
                <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
                    {customerToEdit ? 'Salvar Alterações' : 'Criar Cliente'}
                </button>
            )}
        </div>
      </div>
    </form>
  );
};