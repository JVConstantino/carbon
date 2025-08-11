
import React, { useState, useMemo } from 'react';
import { ServicePackage, Product, Expense, ExpenseCategory } from '../types';

interface PricingCalculatorPageProps {
  servicePackages: ServicePackage[];
  products: Product[];
  expenses: Expense[];
}

export const PricingCalculatorPage: React.FC<PricingCalculatorPageProps> = ({ servicePackages, products, expenses }) => {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(servicePackages[0]?.id || '');
  const [productUsage, setProductUsage] = useState<Record<string, number>>({});
  const [utilityCosts, setUtilityCosts] = useState({ water: 0, electricity: 0 });
  const [laborInputs, setLaborInputs] = useState({ salary: 2600, hours: 160 });
  const [fixedCostInputs, setFixedCostInputs] = useState({ servicesPerMonth: 200 });
  const [finalPriceInputs, setFinalPriceInputs] = useState({ profitMargin: 30, paymentFee: 3 });

  const selectedService = useMemo(() => {
    return servicePackages.find(s => s.id === selectedServiceId);
  }, [selectedServiceId, servicePackages]);

  // --- Cost Calculations ---

  const productCost = useMemo(() => {
    if (!selectedService) return 0;
    return selectedService.products.reduce((total, pkgProduct) => {
      const product = products.find(p => p.id === pkgProduct.productId);
      const usedQty = productUsage[pkgProduct.productId] || 0;
      if (!product || usedQty <= 0) return total;
      return total + (product.costPrice * usedQty);
    }, 0);
  }, [selectedService, productUsage, products]);

  const utilityCost = useMemo(() => {
    return (utilityCosts.water || 0) + (utilityCosts.electricity || 0);
  }, [utilityCosts]);

  const laborCost = useMemo(() => {
    if (!selectedService || !laborInputs.hours || laborInputs.hours <= 0) return 0;
    const costPerHour = (laborInputs.salary || 0) / laborInputs.hours;
    const serviceDurationHours = selectedService.durationMinutes / 60;
    return costPerHour * serviceDurationHours;
  }, [selectedService, laborInputs]);

  const fixedCostPerService = useMemo(() => {
    const totalMonthlyFixedCosts = expenses.reduce((sum, exp) => sum + exp.amount, 0);
    if (!fixedCostInputs.servicesPerMonth || fixedCostInputs.servicesPerMonth <= 0) return 0;
    return totalMonthlyFixedCosts / fixedCostInputs.servicesPerMonth;
  }, [expenses, fixedCostInputs]);

  const totalCost = useMemo(() => {
    return productCost + utilityCost + laborCost + fixedCostPerService;
  }, [productCost, utilityCost, laborCost, fixedCostPerService]);

  const suggestedPrice = useMemo(() => {
    const priceWithProfit = totalCost * (1 + (finalPriceInputs.profitMargin / 100));
    if (finalPriceInputs.paymentFee >= 100) return priceWithProfit;
    const finalPrice = priceWithProfit / (1 - (finalPriceInputs.paymentFee / 100));
    return finalPrice;
  }, [totalCost, finalPriceInputs]);

  // --- Handlers ---

  const handleServiceChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedServiceId(e.target.value);
    setProductUsage({}); // Reset usage when service changes
  };

  const handleProductUsageChange = (productId: string, value: string) => {
    setProductUsage(prev => ({ ...prev, [productId]: parseFloat(value) || 0 }));
  };
  
  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<any>>, field: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    setter((prev: any) => ({ ...prev, [field]: parseFloat(e.target.value) || 0 }));
  }

  const inputStyle = "mt-1 block w-full px-3 py-2 bg-zinc-100 dark:bg-carbon-gray-dark border border-zinc-300 dark:border-carbon-gray rounded-md shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <div className="space-y-6">
      <div className="max-w-xl">
        <label htmlFor="service-select" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Selecione o Serviço para Precificar</label>
        <select id="service-select" value={selectedServiceId} onChange={handleServiceChange} className={inputStyle}>
          {servicePackages.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
        </select>
      </div>

      {selectedService && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            
            {/* 1. Custo de Produtos e Utilitários */}
            <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-carbon-white">1. Custo de Produtos e Utilitários</h3>
              <p className="text-sm text-zinc-500 dark:text-carbon-white/60 mb-4">Informe a quantidade média de cada produto usado para este serviço.</p>
              <div className="space-y-3">
                {selectedService.products.map(pkgProduct => {
                  const product = products.find(p => p.id === pkgProduct.productId);
                  if (!product) return null;
                  return (
                    <div key={product.id} className="grid grid-cols-5 items-center gap-2">
                      <label htmlFor={`usage-${product.id}`} className="col-span-2 text-sm font-medium text-zinc-700 dark:text-carbon-white/90">{product.name}</label>
                      <input id={`usage-${product.id}`} type="number" step="0.1" value={productUsage[product.id] || ''} onChange={e => handleProductUsageChange(product.id, e.target.value)} placeholder="0" className={`${inputStyle} col-span-1 text-right`} />
                      <span className="col-span-1 text-sm text-zinc-500 dark:text-carbon-white/60">x R${product.costPrice.toFixed(2)}/{product.unitType}</span>
                      <span className="col-span-1 text-sm font-semibold text-right">R$ {( (productUsage[product.id] || 0) * product.costPrice).toFixed(2)}</span>
                    </div>
                  );
                })}
                <div className="grid grid-cols-5 items-center gap-2 pt-2 border-t border-zinc-200 dark:border-carbon-gray-light">
                    <label htmlFor="water-cost" className="col-span-3 text-sm font-medium text-zinc-700 dark:text-carbon-white/90">Custo de Água (estimado)</label>
                    <input id="water-cost" type="number" step="0.01" value={utilityCosts.water} onChange={handleInputChange(setUtilityCosts, 'water')} className={`${inputStyle} col-span-2 text-right`} />
                </div>
                 <div className="grid grid-cols-5 items-center gap-2">
                    <label htmlFor="electricity-cost" className="col-span-3 text-sm font-medium text-zinc-700 dark:text-carbon-white/90">Custo de Luz (estimado)</label>
                    <input id="electricity-cost" type="number" step="0.01" value={utilityCosts.electricity} onChange={handleInputChange(setUtilityCosts, 'electricity')} className={`${inputStyle} col-span-2 text-right`} />
                </div>
                <div className="text-right pt-2 border-t border-zinc-200 dark:border-carbon-gray-light">
                    <span className="text-sm font-bold">Subtotal Produtos/Utilitários: R$ {(productCost + utilityCost).toFixed(2)}</span>
                </div>
              </div>
            </div>

            {/* 2. Mão de Obra */}
            <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-carbon-white">2. Custo da Mão de Obra</h3>
              <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                    <label htmlFor="salary" className="text-sm font-medium">Salário + Encargos (R$)</label>
                    <input id="salary" type="number" value={laborInputs.salary} onChange={handleInputChange(setLaborInputs, 'salary')} className={inputStyle} />
                </div>
                <div>
                    <label htmlFor="hours" className="text-sm font-medium">Horas Trabalhadas/Mês</label>
                    <input id="hours" type="number" value={laborInputs.hours} onChange={handleInputChange(setLaborInputs, 'hours')} className={inputStyle} />
                </div>
              </div>
              <div className="mt-4 p-3 bg-zinc-100 dark:bg-carbon-gray-dark rounded-md text-sm flex justify-between">
                <span>Custo Mão de Obra p/ Serviço ({selectedService.durationMinutes} min):</span>
                <span className="font-bold">R$ {laborCost.toFixed(2)}</span>
              </div>
            </div>

            {/* 3. Custos Fixos */}
            <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent">
              <h3 className="text-lg font-bold text-zinc-900 dark:text-carbon-white">3. Custos Fixos</h3>
               <div className="grid grid-cols-2 gap-4 mt-4">
                <div>
                    <label htmlFor="total-fixed" className="text-sm font-medium">Total Custos Fixos/Mês</label>
                    <input id="total-fixed" type="text" value={`R$ ${expenses.reduce((s,e) => s + e.amount, 0).toFixed(2)}`} disabled className={`${inputStyle} opacity-70`} />
                </div>
                <div>
                    <label htmlFor="services-month" className="text-sm font-medium">Meta de Serviços/Mês</label>
                    <input id="services-month" type="number" value={fixedCostInputs.servicesPerMonth} onChange={handleInputChange(setFixedCostInputs, 'servicesPerMonth')} className={inputStyle} />
                </div>
              </div>
               <div className="mt-4 p-3 bg-zinc-100 dark:bg-carbon-gray-dark rounded-md text-sm flex justify-between">
                <span>Custo Fixo por Serviço:</span>
                <span className="font-bold">R$ {fixedCostPerService.toFixed(2)}</span>
              </div>
            </div>
            
          </div>

          {/* 4 & 5. Resumo e Preço Final */}
          <div className="lg:col-span-1">
            <div className="sticky top-6 bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent space-y-4">
                <h3 className="text-lg font-bold text-zinc-900 dark:text-carbon-white">4. Custo Total do Serviço</h3>
                <div className="space-y-1 text-sm">
                    <div className="flex justify-between"><span>Produtos e Utilitários:</span> <span>R$ {(productCost + utilityCost).toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Mão de Obra:</span> <span>R$ {laborCost.toFixed(2)}</span></div>
                    <div className="flex justify-between"><span>Custo Fixo:</span> <span>R$ {fixedCostPerService.toFixed(2)}</span></div>
                </div>
                <div className="flex justify-between items-center bg-zinc-100 dark:bg-carbon-gray-dark p-3 rounded-md">
                    <span className="font-bold">CUSTO TOTAL</span>
                    <span className="font-bold text-lg">R$ {totalCost.toFixed(2)}</span>
                </div>

                <div className="pt-4 border-t border-zinc-200 dark:border-carbon-gray-light">
                     <h3 className="text-lg font-bold text-zinc-900 dark:text-carbon-white">5. Adicionar Lucro e Taxas</h3>
                     <div className="mt-4 grid grid-cols-2 gap-2">
                         <div>
                            <label htmlFor="profit" className="text-xs font-medium">Lucro (%)</label>
                            <input id="profit" type="number" value={finalPriceInputs.profitMargin} onChange={handleInputChange(setFinalPriceInputs, 'profitMargin')} className={inputStyle} />
                        </div>
                         <div>
                            <label htmlFor="fee" className="text-xs font-medium">Taxa Cartão (%)</label>
                            <input id="fee" type="number" value={finalPriceInputs.paymentFee} onChange={handleInputChange(setFinalPriceInputs, 'paymentFee')} className={inputStyle} />
                        </div>
                     </div>
                </div>
                
                 <div className="mt-4 text-center bg-carbon-yellow/20 dark:bg-carbon-yellow/10 border-2 border-dashed border-carbon-yellow/50 p-4 rounded-lg">
                    <p className="text-sm font-bold text-carbon-yellow">PREÇO FINAL SUGERIDO</p>
                    <p className="text-5xl font-black text-zinc-900 dark:text-carbon-white">R$ {suggestedPrice.toFixed(2)}</p>
                    <p className="text-xs text-zinc-500 dark:text-carbon-white/60">Margem de lucro final: {totalCost > 0 ? (((suggestedPrice * (1- (finalPriceInputs.paymentFee/100))) - totalCost) / totalCost * 100).toFixed(1) : 0}%</p>
                </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
