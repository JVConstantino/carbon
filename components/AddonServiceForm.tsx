
import React, { useState, useEffect } from 'react';
import { AddonService } from '../types';

interface AddonServiceFormProps {
  addonToEdit: AddonService | null;
  onSubmit: (data: Omit<AddonService, 'id'> | AddonService) => void;
  onClose: () => void;
}

const initialFormState: Omit<AddonService, 'id'> = {
  name: '',
  description: '',
  price: 0,
  durationMinutes: 30,
};

export const AddonServiceForm: React.FC<AddonServiceFormProps> = ({ addonToEdit, onSubmit, onClose }) => {
  const [addon, setAddon] = useState(initialFormState);

  useEffect(() => {
    if (addonToEdit) {
      setAddon(addonToEdit);
    } else {
      setAddon(initialFormState);
    }
  }, [addonToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    const isNumberField = ['price', 'durationMinutes'].includes(name);
    setAddon(prev => ({ ...prev, [name]: isNumberField ? parseFloat(value) || 0 : value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (addon.name.trim() === '' || addon.price < 0) {
      alert("Nome e preço são obrigatórios. O preço não pode ser negativo.");
      return;
    }
    onSubmit(addon);
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Nome do Serviço Adicional *</label>
        <input type="text" name="name" id="name" value={addon.name} onChange={handleChange} required className={inputStyle} />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Descrição</label>
        <textarea name="description" id="description" value={addon.description} onChange={handleChange} rows={3} className={inputStyle} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="price" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Preço (R$) *</label>
          <input type="number" step="0.01" name="price" id="price" value={addon.price} onChange={handleChange} required className={inputStyle} />
        </div>
        <div>
          <label htmlFor="durationMinutes" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Duração Estimada (min)</label>
          <input type="number" name="durationMinutes" id="durationMinutes" value={addon.durationMinutes} onChange={handleChange} required className={inputStyle} />
        </div>
      </div>
      
      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          {addonToEdit ? 'Salvar Alterações' : 'Criar Adicional'}
        </button>
      </div>
    </form>
  );
};
