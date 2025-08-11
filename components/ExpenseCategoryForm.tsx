
import React, { useState, useEffect } from 'react';
import { ExpenseCategory } from '../types';

interface ExpenseCategoryFormProps {
  categoryToEdit: ExpenseCategory | null;
  onSubmit: (data: Omit<ExpenseCategory, 'id'> | ExpenseCategory) => void;
  onClose: () => void;
}

const initialFormState: Omit<ExpenseCategory, 'id'> = {
  name: '',
};

export const ExpenseCategoryForm: React.FC<ExpenseCategoryFormProps> = ({ categoryToEdit, onSubmit, onClose }) => {
  const [category, setCategory] = useState(initialFormState);

  useEffect(() => {
    if (categoryToEdit) {
      setCategory(categoryToEdit);
    } else {
      setCategory(initialFormState);
    }
  }, [categoryToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setCategory({ ...category, name: e.target.value });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (category.name.trim() === '') {
      alert("O nome da categoria é obrigatório.");
      return;
    }
    onSubmit(category);
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Nome da Categoria *</label>
        <input type="text" name="name" id="name" value={category.name} onChange={handleChange} required className={inputStyle} />
      </div>
      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          {categoryToEdit ? 'Salvar Alterações' : 'Criar Categoria'}
        </button>
      </div>
    </form>
  );
};
