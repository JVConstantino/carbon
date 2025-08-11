
import React, { useState } from 'react';
import { SubscriptionPlan, ServicePackage } from '../types';
import { Modal } from './Modal';
import { Icon, PlusIcon, EditIcon, TrashIcon } from './icons';
import { Crown } from 'lucide-react';
import { SubscriptionPlanForm } from './SubscriptionPlanForm';

interface SubscriptionPlansPageProps {
  plans: SubscriptionPlan[];
  servicePackages: ServicePackage[];
  onAddPlan: (data: Omit<SubscriptionPlan, 'id'>) => void;
  onUpdatePlan: (plan: SubscriptionPlan) => void;
  onDeletePlan: (planId: string) => void;
}

export const SubscriptionPlansPage: React.FC<SubscriptionPlansPageProps> = (props) => {
  const { plans, servicePackages, onAddPlan, onUpdatePlan, onDeletePlan } = props;
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [planToEdit, setPlanToEdit] = useState<SubscriptionPlan | null>(null);

  const openModalForNew = () => {
    setPlanToEdit(null);
    setIsModalOpen(true);
  };

  const openModalForEdit = (plan: SubscriptionPlan) => {
    setPlanToEdit(plan);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setPlanToEdit(null);
  };

  const handleSubmit = (data: Omit<SubscriptionPlan, 'id'> | SubscriptionPlan) => {
    if ('id' in data) {
      onUpdatePlan(data);
    } else {
      onAddPlan(data);
    }
    closeModal();
  };

  const handleDelete = (planId: string) => {
    if (window.confirm("Tem certeza que deseja excluir este plano? Clientes inscritos terão a assinatura cancelada.")) {
        onDeletePlan(planId);
    }
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Planos de Assinatura</h1>
        <button
          onClick={openModalForNew}
          className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200"
        >
          <Icon className="w-5 h-5"><PlusIcon /></Icon>
          <span>Novo Plano</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {plans.map(plan => {
          const mainService = servicePackages.find(s => s.id === plan.mainServicePackageId);
          return (
          <div key={plan.id} className="bg-white dark:bg-carbon-gray rounded-xl p-6 flex flex-col justify-between shadow-lg border border-zinc-200 dark:border-transparent hover:shadow-carbon-yellow/10 hover:-translate-y-1 transition-all duration-300">
            <div>
              <div className="flex items-center gap-3">
                <Crown className="w-6 h-6 text-carbon-yellow" />
                <h2 className="text-xl font-bold text-carbon-yellow">{plan.name}</h2>
              </div>
              <p className="text-sm text-zinc-600 dark:text-carbon-white/70 mt-2 h-12 overflow-hidden">{plan.description}</p>
              
              <div className="my-4">
                  <span className="text-4xl font-black text-zinc-900 dark:text-carbon-white">R${plan.price.toFixed(2)}</span>
                  <span className="text-sm font-semibold text-zinc-500 dark:text-carbon-white/60">/mês</span>
              </div>

              <div className="mt-4 border-t border-zinc-200 dark:border-carbon-gray-light pt-4 space-y-2 text-sm">
                <p className="font-semibold text-zinc-800 dark:text-carbon-white">Benefícios:</p>
                <ul className="list-disc list-inside space-y-1 text-zinc-600 dark:text-carbon-white/80">
                    <li>{plan.servicesPerMonth}x {mainService?.name || 'Serviço Principal'}</li>
                    <li>{plan.discountPercentage}% de desconto em outros serviços</li>
                    {plan.features.slice(2).map((feat, i) => <li key={i}>{feat}</li>)}
                </ul>
              </div>
            </div>
            <div className="flex items-center justify-end gap-2 mt-4 pt-4 border-t border-zinc-200 dark:border-carbon-gray-light">
              <button onClick={() => openModalForEdit(plan)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors"><Icon className="w-5 h-5"><EditIcon/></Icon></button>
              <button onClick={() => handleDelete(plan.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors"><Icon className="w-5 h-5"><TrashIcon/></Icon></button>
            </div>
          </div>
        )})}
         {plans.length === 0 && (
          <div className="col-span-full text-center py-16 bg-white dark:bg-carbon-gray rounded-xl border border-zinc-200 dark:border-transparent">
            <Crown className="mx-auto h-12 w-12 text-zinc-400 dark:text-carbon-white/30"/>
            <h3 className="text-xl font-bold text-zinc-900 dark:text-carbon-white mt-4">Nenhum Plano de Assinatura Criado</h3>
            <p className="text-zinc-600 dark:text-carbon-white/60 mt-2">Clique em "Novo Plano" para começar a gerar receita recorrente.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={planToEdit ? 'Editar Plano de Assinatura' : 'Criar Novo Plano'}>
        <SubscriptionPlanForm
            planToEdit={planToEdit}
            servicePackages={servicePackages}
            onSubmit={handleSubmit}
            onClose={closeModal}
        />
      </Modal>
    </div>
  );
};
