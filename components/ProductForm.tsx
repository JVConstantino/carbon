
import React, { useState, useEffect, useRef } from 'react';
import { Product } from '../types';
import { Icon, CameraIcon, UploadIcon, TrashIcon, StockIcon } from './icons';
import { Modal } from './Modal';
import { CameraModal } from './CameraModal';

interface ProductFormProps {
  productToEdit?: Product | null;
  onSubmit: (productData: Omit<Product, 'id' | 'createdAt'> | Product) => void;
  onClose: () => void;
}

const initialFormState: Omit<Product, 'id' | 'createdAt'> = {
  name: '',
  description: '',
  category: '',
  photoUrl: '',
  unitType: 'unit',
  costPrice: 0,
  currentStock: 0,
  minStock: 0,
};

export const ProductForm: React.FC<ProductFormProps> = ({ productToEdit, onSubmit, onClose }) => {
  const [product, setProduct] = useState(initialFormState);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (productToEdit) {
      setProduct(productToEdit);
    } else {
      setProduct(initialFormState);
    }
  }, [productToEdit]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    const isNumberField = ['costPrice', 'currentStock', 'minStock'].includes(name);
    setProduct(prev => ({ ...prev, [name]: isNumberField ? parseFloat(value) || 0 : value }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProduct(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handlePhotoCapture = (imageDataUrl: string) => {
    setProduct(prev => ({ ...prev, photoUrl: imageDataUrl }));
    setIsCameraOpen(false);
  };
  
  const removePhoto = () => {
    setProduct(prev => ({...prev, photoUrl: ''}));
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(product.name === '' || product.costPrice < 0 || product.currentStock < 0 || product.minStock < 0) {
        alert("Por favor, preencha os campos obrigatórios e verifique se os valores numéricos não são negativos.");
        return;
    }
    onSubmit(product);
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-1">
                <label className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80 mb-2">Foto do Produto</label>
                <div className="aspect-square bg-zinc-100 dark:bg-carbon-gray-light rounded-lg flex items-center justify-center relative group">
                    {product.photoUrl ? (
                        <>
                            <img src={product.photoUrl} alt="Pré-visualização" className="w-full h-full object-cover rounded-lg"/>
                            <button
                                type="button"
                                onClick={removePhoto}
                                className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                                <Icon className="w-4 h-4"><TrashIcon /></Icon>
                            </button>
                        </>
                    ) : (
                         <Icon className="w-16 h-16 text-zinc-400 dark:text-carbon-white/20"><StockIcon /></Icon>
                    )}
                </div>
                <div className="mt-2 grid grid-cols-2 gap-2">
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="text-sm w-full flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors">
                        <Icon className="w-4 h-4"><UploadIcon/></Icon> Enviar
                    </button>
                    <button type="button" onClick={() => setIsCameraOpen(true)} className="text-sm w-full flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors">
                        <Icon className="w-4 h-4"><CameraIcon/></Icon> Câmera
                    </button>
                </div>
            </div>
            <div className="md:col-span-2 space-y-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Nome do Produto *</label>
                  <input type="text" name="name" id="name" value={product.name} onChange={handleChange} required className={inputStyle} />
                </div>
                <div>
                  <label htmlFor="category" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Categoria</label>
                  <input type="text" name="category" id="category" value={product.category} onChange={handleChange} className={inputStyle} />
                </div>
                 <div>
                    <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Descrição</label>
                    <textarea name="description" id="description" value={product.description} onChange={handleChange} rows={4} className={inputStyle} />
                </div>
            </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div>
            <label htmlFor="unitType" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Unidade *</label>
             <select name="unitType" id="unitType" value={product.unitType} onChange={handleChange} required className={inputStyle}>
              <option value="unit">unidade</option>
              <option value="ml">ml</option>
              <option value="g">g</option>
              <option value="L">Litro</option>
              <option value="Kg">Kg</option>
            </select>
          </div>
           <div>
            <label htmlFor="costPrice" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Custo (R$) *</label>
            <input type="number" step="0.01" min="0" name="costPrice" id="costPrice" value={product.costPrice} onChange={handleChange} required className={inputStyle} />
          </div>
          <div>
            <label htmlFor="currentStock" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Estoque Atual *</label>
            <input type="number" min="0" name="currentStock" id="currentStock" value={product.currentStock} onChange={handleChange} required className={inputStyle} />
          </div>
          <div>
            <label htmlFor="minStock" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Estoque Mínimo *</label>
            <input type="number" min="0" name="minStock" id="minStock" value={product.minStock} onChange={handleChange} required className={inputStyle} />
          </div>
        </div>
        <div className="flex justify-end gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
          <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
          <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
            {productToEdit ? 'Salvar Alterações' : 'Criar Produto'}
          </button>
        </div>
      </form>

      <Modal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} title="Tirar Foto do Produto">
        <CameraModal onCapture={handlePhotoCapture} onClose={() => setIsCameraOpen(false)} />
      </Modal>
    </>
  );
};
