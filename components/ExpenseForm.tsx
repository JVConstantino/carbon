
import React, { useState, useEffect } from 'react';
import { Expense, ExpenseCategory, PaymentMethod } from '../types';

interface ExpenseFormProps {
  onSubmit: (expenseData: Omit<Expense, 'id' | 'createdAt'>) => void;
  onClose: () => void;
  expenseCategories: ExpenseCategory[];
  paymentMethods: PaymentMethod[];
}

const getInitialFormState = (categories: ExpenseCategory[], paymentMethods: PaymentMethod[]): Omit<Expense, 'id' | 'createdAt'> => ({
  description: '',
  categoryId: categories[0]?.id || '',
  paymentMethodId: paymentMethods[0]?.id || '',
  amount: 0,
  date: new Date().toISOString(),
});

export const ExpenseForm: React.FC<ExpenseFormProps> = ({ onSubmit, onClose, expenseCategories, paymentMethods }) => {
  const [expense, setExpense] = useState(getInitialFormState(expenseCategories, paymentMethods));

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setExpense(prev => ({
      ...prev,
      [name]: name === 'amount' ? parseFloat(value) || 0 : value,
    }));
  };
  
  const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const date = new Date(value);
    const userTimezoneOffset = date.getTimezoneOffset() * 60000;
    const dateInLocalTime = new Date(date.getTime() + userTimezoneOffset);
    setExpense(prev => ({ ...prev, [name]: dateInLocalTime.toISOString() }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (expense.description.trim() === '' || expense.amount <= 0 || !expense.categoryId || !expense.paymentMethodId) {
      alert('Todos os campos marcados com * são obrigatórios e o valor deve ser maior que zero.');
      return;
    }
    onSubmit(expense);
    onClose();
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Descrição *</label>
        <input type="text" name="description" id="description" value={expense.description} onChange={handleChange} required className={inputStyle} />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="amount" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Valor (R$) *</label>
          <input type="number" step="0.01" min="0" name="amount" id="amount" value={expense.amount} onChange={handleChange} required className={inputStyle} />
        </div>
         <div>
          <label htmlFor="date" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Data do Gasto *</label>
          <input type="date" name="date" id="date" value={expense.date.slice(0, 10)} onChange={handleDateChange} required className={inputStyle} />
        </div>
      </div>
       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label htmlFor="categoryId" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Categoria *</label>
          <select name="categoryId" id="categoryId" value={expense.categoryId} onChange={handleChange} required className={inputStyle}>
            <option value="">-- Selecione uma categoria --</option>
            {expenseCategories.map(cat => (
              <option key={cat.id} value={cat.id}>{cat.name}</option>
            ))}
          </select>
        </div>
         <div>
          <label htmlFor="paymentMethodId" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Forma de Pagamento *</label>
          <select name="paymentMethodId" id="paymentMethodId" value={expense.paymentMethodId} onChange={handleChange} required className={inputStyle}>
            <option value="">-- Selecione um pagamento --</option>
            {paymentMethods.map(pm => (
              <option key={pm.id} value={pm.id}>{pm.name}</option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          Salvar Gasto
        </button>
      </div>
    </form>
  );
};
