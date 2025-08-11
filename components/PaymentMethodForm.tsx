
import React, { useState, useEffect } from 'react';
import { PaymentMethod, PaymentMethodType } from '../types';

interface PaymentMethodFormProps {
  methodToEdit: PaymentMethod | null;
  onSubmit: (data: Omit<PaymentMethod, 'id'> | PaymentMethod) => void;
  onClose: () => void;
}

const initialFormState: Omit<PaymentMethod, 'id'> = {
  name: '',
  type: PaymentMethodType.CASH,
  details: '',
};

export const PaymentMethodForm: React.FC<PaymentMethodFormProps> = ({ methodToEdit, onSubmit, onClose }) => {
  const [method, setMethod] = useState(initialFormState);

  useEffect(() => {
    if (methodToEdit) {
      setMethod(methodToEdit);
    } else {
      setMethod(initialFormState);
    }
  }, [methodToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setMethod(prev => ({...prev, [name]: value}));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (method.name.trim() === '') {
      alert("O nome da forma de pagamento é obrigatório.");
      return;
    }
    onSubmit(method);
  };

  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Nome de Identificação *</label>
            <input type="text" name="name" id="name" value={method.name} onChange={handleChange} required placeholder="Ex: Nubank Crédito, Caixa" className={inputStyle} />
          </div>
          <div>
            <label htmlFor="type" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Tipo *</label>
            <select name="type" id="type" value={method.type} onChange={handleChange} required className={inputStyle}>
                {Object.values(PaymentMethodType).map(t => (
                    <option key={t} value={t}>{t}</option>
                ))}
            </select>
          </div>
      </div>
       <div>
        <label htmlFor="details" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Detalhes (Opcional)</label>
        <input type="text" name="details" id="details" value={method.details} onChange={handleChange} placeholder="Ex: **** 1234, Chave PIX" className={inputStyle} />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          {methodToEdit ? 'Salvar Alterações' : 'Criar Forma de Pagamento'}
        </button>
      </div>
    </form>
  );
};
