
import React, { useState, useEffect } from 'react';
import { SubscriptionPlan, ServicePackage } from '../types';
import { Icon, PlusIcon, TrashIcon } from './icons';

interface SubscriptionPlanFormProps {
  planToEdit?: SubscriptionPlan | null;
  servicePackages: ServicePackage[];
  onSubmit: (data: Omit<SubscriptionPlan, 'id'> | SubscriptionPlan) => void;
  onClose: () => void;
}

const initialFormState: Omit<SubscriptionPlan, 'id'> = {
  name: '',
  description: '',
  price: 0,
  mainServicePackageId: '',
  servicesPerMonth: 1,
  discountPercentage: 0,
  features: ['', ''],
};

export const SubscriptionPlanForm: React.FC<SubscriptionPlanFormProps> = ({ planToEdit, servicePackages, onSubmit, onClose }) => {
  const [plan, setPlan] = useState(initialFormState);

  useEffect(() => {
    if (planToEdit) {
      setPlan(planToEdit);
    } else {
      setPlan(initialFormState);
    }
  }, [planToEdit]);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumber = ['price', 'servicesPerMonth', 'discountPercentage'].includes(name);
    setPlan(prev => ({ ...prev, [name]: isNumber ? parseFloat(value) || 0 : value }));
  };

  const handleFeatureChange = (index: number, value: string) => {
    const newFeatures = [...plan.features];
    newFeatures[index] = value;
    setPlan(prev => ({ ...prev, features: newFeatures }));
  };

  const addFeature = () => {
    setPlan(prev => ({ ...prev, features: [...prev.features, ''] }));
  };

  const removeFeature = (index: number) => {
    if (plan.features.length <= 2) return;
    setPlan(prev => ({ ...prev, features: plan.features.filter((_, i) => i !== index) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!plan.name || !plan.mainServicePackageId || plan.price <= 0) {
        alert("Nome, Preço e Serviço Principal são obrigatórios.");
        return;
    }
    const finalPlan = { ...plan, features: plan.features.filter(f => f.trim() !== '') };
    onSubmit(finalPlan);
  };

  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Nome do Plano *</label>
        <input type="text" name="name" id="name" value={plan.name} onChange={handleChange} required className={inputStyle} />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Descrição</label>
        <textarea name="description" id="description" value={plan.description} onChange={handleChange} rows={3} className={inputStyle} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Preço Mensal (R$) *</label>
          <input type="number" step="0.01" name="price" id="price" value={plan.price} onChange={handleChange} required className={inputStyle} />
        </div>
        <div>
          <label htmlFor="mainServicePackageId" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Serviço Principal Incluso *</label>
          <select name="mainServicePackageId" id="mainServicePackageId" value={plan.mainServicePackageId} onChange={handleChange} required className={inputStyle}>
            <option value="">-- Selecione um serviço --</option>
            {servicePackages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="servicesPerMonth" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Quantidade Inclusa/mês</label>
          <input type="number" name="servicesPerMonth" id="servicesPerMonth" value={plan.servicesPerMonth} onChange={handleChange} required className={inputStyle} />
        </div>
        <div>
          <label htmlFor="discountPercentage" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Desconto em Outros Serviços (%)</label>
          <input type="number" name="discountPercentage" id="discountPercentage" value={plan.discountPercentage} onChange={handleChange} required className={inputStyle} />
        </div>
      </div>

       <div className="border-t border-zinc-200 dark:border-carbon-gray pt-6 space-y-4">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white">Itens de Destaque</h3>
         <p className="text-sm text-zinc-500 dark:text-carbon-white/60">Liste os principais benefícios para marketing. Os dois primeiros são preenchidos automaticamente.</p>
         <div className="space-y-2">
            <input type="text" value={`${plan.servicesPerMonth}x ${servicePackages.find(s=>s.id === plan.mainServicePackageId)?.name || 'Serviço Principal'}`} disabled className={`${inputStyle} opacity-70`}/>
            <input type="text" value={`${plan.discountPercentage}% de desconto em outros serviços`} disabled className={`${inputStyle} opacity-70`}/>
            {plan.features.slice(2).map((feature, index) => (
                <div key={index} className="flex items-center gap-2">
                    <input 
                      type="text"
                      placeholder="Ex: Agendamento prioritário"
                      value={feature}
                      onChange={(e) => handleFeatureChange(index + 2, e.target.value)}
                      className={`flex-grow ${inputStyle}`}
                    />
                    <button type="button" onClick={() => removeFeature(index + 2)} className="text-red-500 hover:text-red-400 p-1"><Icon className="w-5 h-5"><TrashIcon/></Icon></button>
                </div>
            ))}
         </div>
         <button type="button" onClick={addFeature} className="flex items-center gap-1 text-sm font-semibold px-3 py-1.5 bg-zinc-200 dark:bg-carbon-gray-light text-zinc-800 dark:text-carbon-white/80 hover:bg-zinc-300 dark:hover:bg-carbon-gray rounded-md transition-colors">
            <Icon className="w-4 h-4"><PlusIcon/></Icon> Adicionar item
         </button>
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          {planToEdit ? 'Salvar Alterações' : 'Criar Plano'}
        </button>
      </div>
    </form>
  );
};
