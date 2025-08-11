
import React, { useMemo, useState, useEffect } from 'react';
import { Order, Expense, ExpenseCategory, PaymentMethod, Product, ServicePackage } from '../types';
import { Icon, FinanceIcon, PlusIcon, ChevronLeftIcon, ChevronRightIcon } from './icons';
import { Modal } from './Modal';
import { ExpenseForm } from './ExpenseForm';
import { PricingCalculatorPage } from './PricingCalculatorPage';
import { FinanceSubView } from '../App';

interface EnrichedOrder extends Order {
    customerName: string;
    serviceName: string;
}

interface FinancePageProps {
  orders: EnrichedOrder[];
  expenses: Expense[];
  onAddExpense: (expenseData: Omit<Expense, 'id' | 'createdAt'>) => void;
  expenseCategories: ExpenseCategory[];
  paymentMethods: PaymentMethod[];
  financeSubView: FinanceSubView;
  servicePackages: ServicePackage[];
  products: Product[];
}

const OverviewPage: React.FC<Omit<FinancePageProps, 'financeSubView' | 'servicePackages' | 'products'>> = ({ orders, expenses, onAddExpense, expenseCategories, paymentMethods }) => {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    const prevMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    const nextMonth = () => setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    
    const filteredData = useMemo(() => {
        const year = currentDate.getFullYear();
        const month = currentDate.getMonth();
        
        const filteredOrders = orders.filter(o => {
            const orderDate = new Date(o.updatedAt);
            return orderDate.getFullYear() === year && orderDate.getMonth() === month;
        });
        
        const filteredExpenses = expenses.filter(e => {
            const expenseDate = new Date(e.date);
            return expenseDate.getFullYear() === year && expenseDate.getMonth() === month;
        });
        
        return { orders: filteredOrders, expenses: filteredExpenses };
    }, [orders, expenses, currentDate]);

    const financialSummary = useMemo(() => {
        const totalRevenue = filteredData.orders.reduce((sum, order) => sum + order.totalAmount, 0);
        const totalOrderCosts = filteredData.orders.reduce((sum, order) => sum + order.costAmount, 0);
        const totalExpenses = filteredData.expenses.reduce((sum, expense) => sum + expense.amount, 0);
        const netProfit = totalRevenue - totalOrderCosts - totalExpenses;
        
        return { totalRevenue, totalOrderCosts, totalExpenses, netProfit };
    }, [filteredData]);
    
    const handleSubmitExpense = (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
        onAddExpense(expenseData);
        setIsModalOpen(false);
    }
    
    const hasData = filteredData.orders.length > 0 || filteredData.expenses.length > 0;

  return (
    <>
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="flex items-center gap-4">
                <button onClick={prevMonth} className="p-1 rounded-full hover:bg-zinc-200 dark:hover:bg-carbon-gray-light">
                  <Icon className="w-5 h-5"><ChevronLeftIcon /></Icon>
                </button>
                <h2 className="text-lg font-bold text-zinc-700 dark:text-carbon-white/90 text-center w-48">
                  {currentDate.toLocaleString('pt-BR', { month: 'long', year: 'numeric' })}
                </h2>
                <button onClick={nextMonth} className="p-1 rounded-full hover:bg-zinc-200 dark:hover:bg-carbon-gray-light">
                  <Icon className="w-5 h-5"><ChevronRightIcon /></Icon>
                </button>
            </div>
            <button onClick={() => setIsModalOpen(true)} className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200">
                <Icon className="w-5 h-5"><PlusIcon /></Icon>
                <span>Novo Gasto</span>
            </button>
        </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className={`text-left bg-white dark:bg-carbon-gray rounded-lg p-5 border border-zinc-200 dark:border-transparent`}>
            <h3 className="font-bold text-zinc-900 dark:text-carbon-white text-lg">Faturamento</h3>
            <p className="text-4xl font-black text-blue-500 mt-2">R${financialSummary.totalRevenue.toFixed(2)}</p>
            <p className="text-sm text-zinc-600 dark:text-carbon-white/60">{filteredData.orders.length} serviços concluídos</p>
        </div>
        <div className={`text-left bg-white dark:bg-carbon-gray rounded-lg p-5 border border-zinc-200 dark:border-transparent`}>
            <h3 className="font-bold text-zinc-900 dark:text-carbon-white text-lg">Custo Produtos</h3>
            <p className="text-4xl font-black text-orange-500 mt-2">R${financialSummary.totalOrderCosts.toFixed(2)}</p>
            <p className="text-sm text-zinc-600 dark:text-carbon-white/60">Custo dos serviços</p>
        </div>
        <div className={`text-left bg-white dark:bg-carbon-gray rounded-lg p-5 border border-zinc-200 dark:border-transparent`}>
            <h3 className="font-bold text-zinc-900 dark:text-carbon-white text-lg">Gastos</h3>
            <p className="text-4xl font-black text-red-500 mt-2">R${financialSummary.totalExpenses.toFixed(2)}</p>
            <p className="text-sm text-zinc-600 dark:text-carbon-white/60">{filteredData.expenses.length} gastos registrados</p>
        </div>
        <div className="bg-white dark:bg-carbon-gray rounded-lg p-5 border border-transparent">
            <h3 className="font-bold text-zinc-900 dark:text-carbon-white text-lg">Lucro Líquido</h3>
            <p className={`text-4xl font-black mt-2 ${financialSummary.netProfit >= 0 ? 'text-green-500' : 'text-red-500'}`}>R${financialSummary.netProfit.toFixed(2)}</p>
            <p className="text-sm text-zinc-600 dark:text-carbon-white/60">Receita - Custos - Gastos</p>
        </div>
      </div>

      <div className="mt-8 bg-white dark:bg-carbon-gray rounded-lg p-6 border border-zinc-200 dark:border-transparent">
        <h3 className="text-xl font-bold mb-4">Detalhes do Mês</h3>
        <div className="overflow-x-auto">
          {hasData ? (
             <table className="w-full text-left">
              <thead className="border-b border-zinc-200 dark:border-carbon-gray-light">
                <tr>
                  <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70">Data</th>
                  <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70">Descrição</th>
                  <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70 text-right">Valor</th>
                </tr>
              </thead>
              <tbody>
                {filteredData.orders.map(order => (
                  <tr key={`rev-${order.id}`} className="border-b border-zinc-100 dark:border-carbon-gray-dark hover:bg-zinc-50 dark:hover:bg-carbon-gray-light transition-colors">
                    <td className="p-3 font-medium">{new Date(order.updatedAt).toLocaleDateString('pt-BR')}</td>
                    <td className="p-3">Receita: {order.serviceName} ({order.customerName})</td>
                    <td className="p-3 text-green-600 dark:text-green-400 font-bold text-right">+ R${order.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
                 {filteredData.expenses.map(expense => (
                  <tr key={`exp-${expense.id}`} className="border-b border-zinc-100 dark:border-carbon-gray-dark hover:bg-zinc-50 dark:hover:bg-carbon-gray-light transition-colors">
                    <td className="p-3 font-medium">{new Date(new Date(expense.date).getTime() + new Date().getTimezoneOffset() * 60000).toLocaleDateString('pt-BR')}</td>
                    <td className="p-3">Gasto: {expense.description}</td>
                    <td className="p-3 text-red-600 dark:text-red-400 font-bold text-right">- R${expense.amount.toFixed(2)}</td>
                  </tr>
                 ))}
              </tbody>
            </table>
          ) : (
            <div className="text-center py-16">
              <Icon className="mx-auto h-12 w-12 text-zinc-400 dark:text-carbon-white/30"><FinanceIcon /></Icon>
              <h3 className="mt-4 text-xl font-bold text-zinc-900 dark:text-carbon-white">Nenhum dado encontrado</h3>
              <p className="text-zinc-600 dark:text-carbon-white/60 mt-2">Não há serviços finalizados ou gastos para o mês selecionado.</p>
            </div>
          )}
        </div>
      </div>
      
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Adicionar Novo Gasto">
          <ExpenseForm 
            onSubmit={handleSubmitExpense} 
            onClose={() => setIsModalOpen(false)}
            expenseCategories={expenseCategories}
            paymentMethods={paymentMethods}
          />
      </Modal>
    </>
  );
};


export const FinancePage: React.FC<FinancePageProps> = (props) => {
    const { financeSubView } = props;
    const [activeTab, setActiveTab] = useState(financeSubView);

    useEffect(() => {
        setActiveTab(financeSubView);
    }, [financeSubView]);

    const renderContent = () => {
        switch (activeTab) {
            case 'overview':
                return <OverviewPage {...props} />;
            case 'pricing':
                return <PricingCalculatorPage {...props} />;
            default:
                return <OverviewPage {...props} />;
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white mb-2">Financeiro</h1>
            
            <div className="border-b border-zinc-200 dark:border-carbon-gray-light mb-6">
                <nav className="-mb-px flex space-x-6" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('overview')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                            ${activeTab === 'overview' ? 'border-carbon-yellow text-carbon-yellow' : 'border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 dark:text-carbon-white/60 dark:hover:text-carbon-white dark:hover:border-carbon-gray'}`}
                    >
                        Visão Geral
                    </button>
                    <button
                        onClick={() => setActiveTab('pricing')}
                        className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors
                             ${activeTab === 'pricing' ? 'border-carbon-yellow text-carbon-yellow' : 'border-transparent text-zinc-500 hover:text-zinc-700 hover:border-zinc-300 dark:text-carbon-white/60 dark:hover:text-carbon-white dark:hover:border-carbon-gray'}`}
                    >
                        Precificação
                    </button>
                </nav>
            </div>

            {renderContent()}
        </div>
    );
};
