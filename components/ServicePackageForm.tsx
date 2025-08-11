
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { ServicePackage, Product, PackageProduct } from '../types';
import { Icon, PlusIcon, TrashIcon, CameraIcon, UploadIcon } from './icons';
import { Modal } from './Modal';
import { CameraModal } from './CameraModal';

interface ServicePackageFormProps {
  packageToEdit?: ServicePackage | null;
  products: Product[];
  onClose: () => void;
  onSubmit: (pkg: Omit<ServicePackage, 'id' | 'createdAt' | 'costPrice'> | ServicePackage) => void;
  calculateCostPrice: (pkgProducts: PackageProduct[]) => number;
}

const initialFormState: Omit<ServicePackage, 'id' | 'createdAt' | 'costPrice'> = {
  name: '',
  description: '',
  durationMinutes: 60,
  basePrice: 0,
  products: [],
  gallery: [],
};

export const ServicePackageForm: React.FC<ServicePackageFormProps> = ({ packageToEdit, products, onClose, onSubmit, calculateCostPrice }) => {
  const [pkg, setPkg] = useState(initialFormState);
  const [selectedProductId, setSelectedProductId] = useState<string>('');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (packageToEdit) {
      setPkg({ gallery: [], ...packageToEdit}); // Ensure gallery exists
    } else {
      setPkg(initialFormState);
    }
  }, [packageToEdit]);

  const currentCost = useMemo(() => calculateCostPrice(pkg.products), [pkg.products, calculateCostPrice]);
  
  const profitMargin = useMemo(() => {
    if (pkg.basePrice > 0 && currentCost > 0) {
      return ((pkg.basePrice - currentCost) / pkg.basePrice) * 100;
    }
    return 0;
  }, [pkg.basePrice, currentCost]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setPkg(prev => ({ ...prev, [name]: name === 'basePrice' || name === 'durationMinutes' ? parseFloat(value) || 0 : value }));
  };
  
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPkg(prev => ({ ...prev, gallery: [...prev.gallery, reader.result as string] }));
        };
        reader.readAsDataURL(file);
      });
    }
    // Reset file input to allow re-uploading the same file
    if(fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePhotoCapture = (imageDataUrl: string) => {
    setPkg(prev => ({ ...prev, gallery: [...prev.gallery, imageDataUrl] }));
    setIsCameraOpen(false);
  };

  const removeGalleryImage = (index: number) => {
    setPkg(prev => ({ ...prev, gallery: prev.gallery.filter((_, i) => i !== index) }));
  };

  const handleAddProduct = () => {
    if (!selectedProductId || pkg.products.some(p => p.productId === selectedProductId)) {
      return;
    }
    setPkg(prev => ({
      ...prev,
      products: [...prev.products, { productId: selectedProductId, quantityNeeded: 1 }],
    }));
    setSelectedProductId('');
  };

  const handleRemoveProduct = (productId: string) => {
    setPkg(prev => ({
      ...prev,
      products: prev.products.filter(p => p.productId !== productId),
    }));
  };

  const handleProductQtyChange = (productId: string, quantity: number) => {
    setPkg(prev => ({
      ...prev,
      products: prev.products.map(p => p.productId === productId ? { ...p, quantityNeeded: quantity } : p)
    }));
  };
  
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPkg = { ...pkg, gallery: pkg.gallery.filter(url => url.trim() !== '') };
    onSubmit(finalPkg);
    onClose();
  };
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";


  return (
    <>
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Nome do Pacote</label>
        <input type="text" name="name" id="name" value={pkg.name} onChange={handleChange} required className={inputStyle} />
      </div>
      <div>
        <label htmlFor="description" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Descrição</label>
        <textarea name="description" id="description" value={pkg.description} onChange={handleChange} rows={3} className={inputStyle} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="durationMinutes" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Duração (minutos)</label>
          <input type="number" name="durationMinutes" id="durationMinutes" value={pkg.durationMinutes} onChange={handleChange} required className={inputStyle} />
        </div>
        <div>
          <label htmlFor="basePrice" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Preço de Venda (R$)</label>
          <input type="number" step="0.01" name="basePrice" id="basePrice" value={pkg.basePrice} onChange={handleChange} required className={inputStyle} />
        </div>
      </div>
      
       <div className="border-t border-zinc-200 dark:border-carbon-gray py-6 space-y-4">
          <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white">Galeria de Fotos</h3>
          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-3">
            {pkg.gallery.map((url, index) => (
              <div key={index} className="relative aspect-square group">
                <img src={url} alt={`Preview ${index + 1}`} className="w-full h-full object-cover rounded-lg bg-zinc-200 dark:bg-carbon-gray-light" />
                <button type="button" onClick={() => removeGalleryImage(index)} className="absolute top-1 right-1 p-1.5 bg-black/60 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                  <Icon className="w-4 h-4"><TrashIcon/></Icon>
                </button>
              </div>
            ))}
            <div className="flex flex-col items-center justify-center aspect-square border-2 border-dashed border-zinc-300 dark:border-carbon-gray-light rounded-lg p-2">
                <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" multiple />
                <button type="button" title="Enviar Arquivo" onClick={() => fileInputRef.current?.click()} className="p-2 rounded-full bg-zinc-200 dark:bg-carbon-gray-light text-zinc-600 dark:text-carbon-white/80 hover:bg-carbon-yellow hover:text-carbon-black transition-colors">
                    <Icon className="w-5 h-5"><UploadIcon /></Icon>
                </button>
                <button type="button" title="Usar Câmera" onClick={() => setIsCameraOpen(true)} className="mt-2 p-2 rounded-full bg-zinc-200 dark:bg-carbon-gray-light text-zinc-600 dark:text-carbon-white/80 hover:bg-carbon-yellow hover:text-carbon-black transition-colors">
                    <Icon className="w-5 h-5"><CameraIcon /></Icon>
                </button>
            </div>
          </div>
        </div>

      <div className="border-t border-b border-zinc-200 dark:border-carbon-gray py-6 space-y-4">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white">Produtos no Pacote</h3>
        <div className="space-y-3">
          {pkg.products.map(p => {
            const productInfo = products.find(prod => prod.id === p.productId);
            return (
              <div key={p.productId} className="flex items-center justify-between bg-zinc-100 dark:bg-carbon-gray p-2 rounded-md">
                <span className="font-medium text-sm">{productInfo?.name}</span>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    step="0.1"
                    value={p.quantityNeeded}
                    onChange={(e) => handleProductQtyChange(p.productId, parseFloat(e.target.value) || 0)}
                    className="w-20 text-right px-2 py-1.5 bg-white dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors"
                  />
                  <span className="text-xs text-zinc-500 dark:text-carbon-white/60">{productInfo?.unitType}</span>
                  <button type="button" onClick={() => handleRemoveProduct(p.productId)} className="text-red-500 hover:text-red-400 p-1"><Icon className="w-5 h-5"><TrashIcon/></Icon></button>
                </div>
              </div>
            )
          })}
        </div>
        <div className="flex gap-2">
          <select value={selectedProductId} onChange={(e) => setSelectedProductId(e.target.value)} className={`flex-grow ${inputStyle}`}>
            <option value="">-- Selecione um produto para adicionar --</option>
            {products.filter(p => !pkg.products.some(pp => pp.productId === p.id)).map(p => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
          <button type="button" onClick={handleAddProduct} className="flex items-center gap-1 px-4 py-2 bg-zinc-200 dark:bg-carbon-gray-light text-zinc-800 dark:text-carbon-white/80 hover:bg-zinc-300 dark:hover:bg-carbon-gray rounded-md transition-colors self-end h-[46px]"><Icon className="w-5 h-5"><PlusIcon/></Icon> Add</button>
        </div>
      </div>

      <div className="bg-zinc-100 dark:bg-carbon-gray p-4 rounded-lg flex justify-between items-center">
        <div>
          <span className="text-sm text-zinc-600 dark:text-carbon-white/70">Custo Calculado:</span>
          <p className="font-bold text-lg text-zinc-900 dark:text-carbon-white">R${currentCost.toFixed(2)}</p>
        </div>
        <div>
          <span className="text-sm text-zinc-600 dark:text-carbon-white/70">Margem de Lucro:</span>
          <p className={`font-bold text-lg ${profitMargin < 20 ? 'text-red-500' : 'text-green-500'}`}>{profitMargin.toFixed(1)}%</p>
        </div>
      </div>

      <div className="flex justify-end gap-3 pt-4">
        <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
        <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
          {packageToEdit ? 'Salvar Alterações' : 'Criar Pacote'}
        </button>
      </div>
    </form>
    <Modal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} title="Tirar Foto para a Galeria">
        <CameraModal onCapture={handlePhotoCapture} onClose={() => setIsCameraOpen(false)} />
    </Modal>
    </>
  );
};
