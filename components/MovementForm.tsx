
import React, { useState } from 'react';
import { Product, ProductMovement, MovementType } from '../types';

interface MovementFormProps {
  product: Product;
  onSubmit: (movementData: Omit<ProductMovement, 'id' | 'createdAt' | 'createdBy'>) => void;
  onClose: () => void;
}

export const MovementForm: React.FC<MovementFormProps> = ({ product, onSubmit, onClose }) => {
  const [movementType, setMovementType] = useState<MovementType>(MovementType.ENTRADA);
  const [quantity, setQuantity] = useState<number>(0);
  const [notes, setNotes] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(quantity <= 0) {
        alert("A quantidade deve ser maior que zero.");
        return;
    }
    onSubmit({
      productId: product.id,
      movementType,
      quantity,
      notes,
      costPerUnit: product.costPrice, // Assumes cost is stable, could be an input too
    });
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Tipo de Movimentação</label>
        <div className="mt-2 flex gap-4">
          <label className="flex items-center">
            <input
              type="radio"
              name="movementType"
              value={MovementType.ENTRADA}
              checked={movementType === MovementType.ENTRADA}
              onChange={() => setMovementType(MovementType.ENTRADA)}
              className="h-4 w-4 text-carbon-yellow focus:ring-carbon-yellow border-zinc-300 dark:border-carbon-gray"
            />
            <span className="ml-2 text-zinc-900 dark:text-carbon-white">Entrada (Compra)</span>
          </label>
          <label className="flex items-center">
            <input
              type="radio"
              name="movementType"
              value={MovementType.SAIDA}
              checked={movementType === MovementType.SAIDA}
              onChange={() => setMovementType(MovementType.SAIDA)}
              className="h-4 w-4 text-carbon-yellow focus:ring-carbon-yellow border-zinc-300 dark:border-carbon-gray"
            />
            <span className="ml-2 text-zinc-900 dark:text-carbon-white">Saída (Ajuste/Perda)</span>
          </label>
        </div>
      </div>
      
      <div>
        <label htmlFor="quantity" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">
          Quantidade ({product.unitType}) *
        </label>
        <input 
          type="number"
          min="0.1"
          step="0.1"
          id="quantity"
          value={quantity}
          onChange={e => setQuantity(parseFloat(e.target.value) || 0)}
          required
          className={inputStyle}
        />
      </div>

      <div>
        <label htmlFor="notes" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">
          Notas (Opcional)
        </label>
        <textarea
          id="notes"
          value={notes}
          onChange={e => setNotes(e.target.value)}
          rows={3}
          placeholder="Ex: Pedido do fornecedor X, ajuste de inventário."
          className={inputStyle}
        />
      </div>

      <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          Adicionar Movimentação
        </button>
      </div>
    </form>
  );
};
