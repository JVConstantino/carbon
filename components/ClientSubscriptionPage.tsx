
import React from 'react';
import { SubscriptionPlan, CustomerSubscription, ServicePackage } from '../types';
import { Check, Crown, Star } from 'lucide-react';

interface ClientSubscriptionPageProps {
  plans: SubscriptionPlan[];
  customerSubscription?: CustomerSubscription;
  servicePackages: ServicePackage[];
  onSubscribe: (planId: string) => void;
  onUnsubscribe: () => void;
}

export const ClientSubscriptionPage: React.FC<ClientSubscriptionPageProps> = (props) => {
  const { plans, customerSubscription, servicePackages, onSubscribe, onUnsubscribe } = props;

  const handleSubscribe = (planId: string) => {
    if (window.confirm("Você confirma a assinatura deste plano? A cobrança será recorrente.")) {
        onSubscribe(planId);
    }
  };
  
  const handleUnsubscribe = () => {
    if (window.confirm("Tem certeza que deseja cancelar sua assinatura? Você perderá todos os benefícios no final do ciclo atual.")) {
        onUnsubscribe();
    }
  };

  const renderMemberView = () => {
    if (!customerSubscription) return null;
    const plan = plans.find(p => p.id === customerSubscription.planId);
    if (!plan) return <p>Erro: seu plano não foi encontrado.</p>;

    const nextRenewal = new Date(customerSubscription.nextRenewalDate).toLocaleDateString('pt-BR');
    const benefitUsed = customerSubscription.lastBenefitUsedDate && new Date(customerSubscription.lastBenefitUsedDate).getMonth() === new Date().getMonth();
    const mainService = servicePackages.find(s => s.id === plan.mainServicePackageId);

    return (
        <div className="bg-white dark:bg-carbon-gray p-8 rounded-xl border border-zinc-200 dark:border-transparent shadow-lg max-w-2xl mx-auto">
            <div className="flex items-center gap-3">
                <Crown className="w-8 h-8 text-carbon-yellow" />
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Seu Plano: {plan.name}</h1>
            </div>
            <p className="text-zinc-500 dark:text-carbon-white/70 mt-2">Obrigado por ser um membro valioso do nosso clube!</p>
            
            <div className="mt-6 border-t border-zinc-200 dark:border-carbon-gray-light pt-6 space-y-4">
                <div className="bg-zinc-100 dark:bg-carbon-gray-dark p-4 rounded-lg">
                    <p className="text-sm font-semibold text-zinc-600 dark:text-carbon-white/70">Status do benefício principal ({mainService?.name}):</p>
                    {benefitUsed ? (
                        <p className="text-lg font-bold text-orange-500">Benefício já utilizado este mês.</p>
                    ) : (
                        <p className="text-lg font-bold text-green-500">Disponível para uso!</p>
                    )}
                </div>
                 <div className="bg-zinc-100 dark:bg-carbon-gray-dark p-4 rounded-lg">
                    <p className="text-sm font-semibold text-zinc-600 dark:text-carbon-white/70">Próxima Renovação:</p>
                    <p className="text-lg font-bold text-zinc-900 dark:text-carbon-white">{nextRenewal}</p>
                </div>
            </div>

            <div className="mt-6 flex justify-end">
                <button 
                    onClick={handleUnsubscribe}
                    className="px-4 py-2 rounded-md text-sm font-semibold bg-red-500/10 text-red-500 hover:bg-red-500/20 transition-colors"
                >
                    Cancelar Assinatura
                </button>
            </div>
        </div>
    );
  };
  
  const renderGuestView = () => (
    <div>
        <div className="text-center max-w-2xl mx-auto mb-12">
            <h1 className="text-4xl font-black text-zinc-900 dark:text-carbon-white">Junte-se ao Clube Carbon</h1>
            <p className="text-lg text-zinc-600 dark:text-carbon-white/70 mt-4">Escolha o plano perfeito para você e seu carro. Tenha acesso a benefícios exclusivos, descontos e a conveniência de ter seu veículo sempre impecável.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {plans.map(plan => (
                 <div key={plan.id} className="bg-white dark:bg-carbon-gray rounded-xl p-8 flex flex-col shadow-2xl border border-zinc-200 dark:border-transparent hover:border-carbon-yellow transition-all duration-300">
                    <div className="flex-grow">
                        <div className="flex items-center gap-3">
                            <Star className="w-6 h-6 text-carbon-yellow" />
                            <h2 className="text-2xl font-bold text-zinc-900 dark:text-carbon-white">{plan.name}</h2>
                        </div>
                        <p className="text-zinc-500 dark:text-carbon-white/70 mt-3 h-16">{plan.description}</p>
                        
                        <div className="my-6">
                            <span className="text-5xl font-black text-zinc-900 dark:text-carbon-white">R${plan.price.toFixed(2)}</span>
                            <span className="text-lg font-semibold text-zinc-500 dark:text-carbon-white/60">/mês</span>
                        </div>

                        <ul className="space-y-3">
                            {plan.features.map((feature, index) => (
                                <li key={index} className="flex items-start gap-3">
                                    <Check className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0"/>
                                    <span className="text-zinc-700 dark:text-carbon-white/90">{feature}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                    <div className="mt-8">
                        <button
                            onClick={() => handleSubscribe(plan.id)} 
                            className="w-full py-3 px-4 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-200"
                        >
                            Assinar Agora
                        </button>
                    </div>
                 </div>
            ))}
        </div>
    </div>
  );

  return customerSubscription ? renderMemberView() : renderGuestView();
};
