

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Vehicle, VehicleType } from '../types';
import { vehicleData } from '../data/vehicleData';
import { Icon, SearchIcon, CameraIcon, UploadIcon, TrashIcon, CarIcon } from './icons';
import { Modal } from './Modal';
import { CameraModal } from './CameraModal';

interface VehicleFormProps {
  vehicleToEdit: Vehicle | null;
  customerId: string;
  onSubmit: (vehicleData: Omit<Vehicle, 'id' | 'createdAt'> | Vehicle) => void;
  onClose: () => void;
}

const getInitialFormState = (customerId: string): Omit<Vehicle, 'id' | 'createdAt'> => ({
  customerId,
  plate: '',
  brand: '',
  model: '',
  type: VehicleType.SEDAN,
  color: '',
  photoUrl: '',
  notes: '',
});

const commonColors = [
  'Preto', 'Branco', 'Prata', 'Cinza', 'Vermelho', 'Azul', 'Verde',
  'Amarelo', 'Laranja', 'Marrom', 'Dourado', 'Bege', 'Vinho'
];

const StepIndicator: React.FC<{ currentStep: number }> = ({ currentStep }) => {
    const steps = ['Marca', 'Modelo', 'Detalhes'];
    return (
        <div className="flex items-center justify-center mb-6">
            {steps.map((label, index) => {
                const step = index + 1;
                const isCompleted = step < currentStep;
                const isActive = step === currentStep;

                return (
                    <React.Fragment key={step}>
                        <div className="flex flex-col items-center">
                            <div
                                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all duration-300 ${
                                    isActive ? 'bg-carbon-yellow text-carbon-black ring-2 ring-carbon-yellow' : 
                                    isCompleted ? 'bg-green-500 text-white' : 
                                    'bg-zinc-200 dark:bg-carbon-gray-light text-zinc-500 dark:text-carbon-white/50'
                                }`}
                            >
                                {isCompleted ? '✓' : step}
                            </div>
                            <span className={`mt-2 text-xs font-semibold ${isActive ? 'text-carbon-yellow' : 'text-zinc-500 dark:text-carbon-white/60'}`}>{label}</span>
                        </div>
                        {step < steps.length && <div className={`flex-1 h-0.5 mx-2 ${isCompleted || isActive ? 'bg-carbon-yellow' : 'bg-zinc-200 dark:bg-carbon-gray-light'}`}></div>}
                    </React.Fragment>
                );
            })}
        </div>
    );
};


export const VehicleForm: React.FC<VehicleFormProps> = ({ vehicleToEdit, customerId, onSubmit, onClose }) => {
  const [vehicle, setVehicle] = useState(getInitialFormState(customerId));
  const [models, setModels] = useState<string[]>([]);
  const [step, setStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState('');
  const [isCustomColor, setIsCustomColor] = useState(false);

  // State for camera, upload and image search
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isImageSearchModalOpen, setIsImageSearchModalOpen] = useState(false);
  const [imageSearchResults, setImageSearchResults] = useState<string[]>([]);
  const [isSearchingImages, setIsSearchingImages] = useState(false);


  useEffect(() => {
    if (vehicleToEdit) {
      setVehicle(vehicleToEdit);
      const brandData = vehicleData.find(b => b.brand === vehicleToEdit.brand);
      setModels(brandData ? brandData.models : []);
      setStep(3); // Start at the final step for editing
       if (vehicleToEdit.color && !commonColors.includes(vehicleToEdit.color)) {
        setIsCustomColor(true);
      } else {
        setIsCustomColor(false);
      }
    } else {
      setVehicle(getInitialFormState(customerId));
      setModels([]);
      setStep(1);
      setIsCustomColor(false);
    }
  }, [vehicleToEdit, customerId]);
  
  const prevStep = () => setStep(s => Math.max(s - 1, 1));

  const handleBrandSelect = (brandName: string) => {
    const brandData = vehicleData.find(b => b.brand === brandName);
    setModels(brandData ? brandData.models : []);
    setVehicle(prev => ({ ...prev, brand: brandName, model: '' }));
    setSearchTerm('');
    setStep(2);
  };
  
  const handleModelSelect = (modelName: string) => {
    setVehicle(prev => ({ ...prev, model: modelName }));
    setSearchTerm('');
    setStep(3);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setVehicle(prev => ({ ...prev, [name]: value }));
  };
  
  const handleColorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === 'CUSTOM') {
      setIsCustomColor(true);
      setVehicle(prev => ({ ...prev, color: '' })); // Clear color, so user needs to type it
    } else {
      setIsCustomColor(false);
      setVehicle(prev => ({ ...prev, color: value }));
    }
  };

  // --- Photo Handlers ---
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setVehicle(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };
  
  const handlePhotoCapture = (imageDataUrl: string) => {
    setVehicle(prev => ({ ...prev, photoUrl: imageDataUrl }));
    setIsCameraOpen(false);
  };
  
  const removePhoto = () => {
    setVehicle(prev => ({...prev, photoUrl: ''}));
    if(fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleImageSearch = async () => {
    if (!vehicle.brand || !vehicle.model) {
        alert('Por favor, selecione a marca e o modelo primeiro.');
        return;
    }
    setIsSearchingImages(true);
    setImageSearchResults([]);
    
    const apiKey = 'AIzaSyC8iTtYoxmJueIVcFwvVp0bqQ1xKaX7hm0'; // Provided by user
    const cx = '017576771583725684277:s92xte4f8vu'; // A generic public CSE ID for images
    const query = encodeURIComponent(`carro ${vehicle.brand} ${vehicle.model}`);
    const url = `https://www.googleapis.com/customsearch/v1?key=${apiKey}&cx=${cx}&q=${query}&searchType=image&num=10`;

    try {
        const response = await fetch(url);
        const data = await response.json();
        if (data.items && data.items.length > 0) {
            const imageUrls = data.items.map((item: any) => item.link);
            setImageSearchResults(imageUrls);
            setIsImageSearchModalOpen(true);
        } else {
            alert('Nenhuma imagem foi encontrada para este modelo.');
        }
    } catch (error) {
        console.error('Erro ao buscar imagens:', error);
        alert('Ocorreu um erro ao buscar as imagens. Tente novamente mais tarde.');
    } finally {
        setIsSearchingImages(false);
    }
  };

  const handleImageSelect = (imageUrl: string) => {
    setVehicle(prev => ({ ...prev, photoUrl: imageUrl }));
    setIsImageSearchModalOpen(false);
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if(vehicle.plate === '' || vehicle.brand === '' || vehicle.model === '') {
        alert("Placa, Marca e Modelo são obrigatórios.");
        return;
    }
    onSubmit(vehicle);
  };
  
  const filteredBrands = useMemo(() => 
    vehicleData.filter(b => b.brand.toLowerCase().includes(searchTerm.toLowerCase())),
    [searchTerm]
  );
  
  const filteredModels = useMemo(() => 
    models.filter(m => m.toLowerCase().includes(searchTerm.toLowerCase())),
    [models, searchTerm]
  );

  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";
  const searchInput = (
    <div className="relative mb-4">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400"><SearchIcon /></Icon>
        <input
          type="text"
          placeholder="Buscar..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-dark border border-zinc-200 dark:border-carbon-gray rounded-lg focus:border-carbon-yellow focus:ring-1 focus:ring-carbon-yellow transition-colors"
        />
    </div>
  );
  
  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <StepIndicator currentStep={step} />

      {step === 1 && (
        <div className="animate-fade-in">
            <h3 className="font-bold text-lg text-zinc-800 dark:text-carbon-white mb-2">1. Selecione a Marca</h3>
            {searchInput}
            <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                {filteredBrands.map(b => (
                    <button key={b.brand} type="button" onClick={() => handleBrandSelect(b.brand)} className="w-full text-left p-3 rounded-lg font-semibold bg-zinc-100 dark:bg-carbon-gray-light hover:bg-carbon-yellow hover:text-carbon-black transition-colors">
                        {b.brand}
                    </button>
                ))}
            </div>
        </div>
      )}

      {step === 2 && (
         <div className="animate-fade-in">
            <h3 className="font-bold text-lg text-zinc-800 dark:text-carbon-white mb-2">2. Selecione o Modelo de <span className="text-carbon-yellow">{vehicle.brand}</span></h3>
            {searchInput}
            <div className="max-h-64 overflow-y-auto space-y-2 pr-2">
                {filteredModels.map(m => (
                     <button key={m} type="button" onClick={() => handleModelSelect(m)} className="w-full text-left p-3 rounded-lg font-semibold bg-zinc-100 dark:bg-carbon-gray-light hover:bg-carbon-yellow hover:text-carbon-black transition-colors">
                        {m}
                    </button>
                ))}
            </div>
        </div>
      )}
      
      {step === 3 && (
        <div className="space-y-6 animate-fade-in">
            <div>
              <h3 className="font-bold text-lg text-zinc-800 dark:text-carbon-white">3. Detalhes Finais</h3>
              <p className="text-sm text-zinc-600 dark:text-carbon-white/70">{vehicle.brand} {vehicle.model}</p>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                <div className="space-y-4">
                    <div>
                      <label htmlFor="plate" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Placa *</label>
                      <input type="text" name="plate" id="plate" value={vehicle.plate} onChange={handleChange} required placeholder="ABC-1234" className={inputStyle} />
                    </div>
                     <div>
                        <label htmlFor="color-select" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Cor</label>
                        <select
                          id="color-select"
                          name="color-select"
                          value={isCustomColor ? 'CUSTOM' : vehicle.color}
                          onChange={handleColorChange}
                          className={inputStyle}
                        >
                          <option value="">-- Selecione --</option>
                          {commonColors.map(c => <option key={c} value={c}>{c}</option>)}
                          <option value="CUSTOM">Outra...</option>
                        </select>

                        {isCustomColor && (
                          <input
                            type="text"
                            name="color"
                            id="custom-color"
                            value={vehicle.color}
                            onChange={handleChange}
                            placeholder="Digite a cor personalizada"
                            className={`${inputStyle} mt-2 animate-fade-in`}
                            aria-label="Cor personalizada"
                            autoFocus
                          />
                        )}
                      </div>
                    <div>
                      <label htmlFor="type" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Tipo *</label>
                      <select name="type" id="type" value={vehicle.type} onChange={handleChange} required className={inputStyle}>
                        {Object.values(VehicleType).map(t => <option key={t} value={t}>{t}</option>)}
                      </select>
                    </div>
                </div>
                 <div>
                    <label className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80 mb-2">Foto do Veículo</label>
                    <div className="aspect-video bg-zinc-100 dark:bg-carbon-gray-light rounded-lg flex items-center justify-center relative group">
                        {vehicle.photoUrl ? (
                            <>
                                <img src={vehicle.photoUrl} alt="Pré-visualização do veículo" className="w-full h-full object-cover rounded-lg"/>
                                <button
                                    type="button"
                                    onClick={removePhoto}
                                    className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Icon className="w-4 h-4"><TrashIcon /></Icon>
                                </button>
                            </>
                        ) : (
                             <Icon className="w-16 h-16 text-zinc-400 dark:text-carbon-white/20"><CarIcon /></Icon>
                        )}
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-2">
                        <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        <button type="button" onClick={() => fileInputRef.current?.click()} className="text-sm w-full flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors">
                            <Icon className="w-4 h-4"><UploadIcon/></Icon> Enviar
                        </button>
                        <button type="button" onClick={() => setIsCameraOpen(true)} className="text-sm w-full flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors">
                            <Icon className="w-4 h-4"><CameraIcon/></Icon> Câmera
                        </button>
                        <button type="button" onClick={handleImageSearch} disabled={isSearchingImages} className="text-sm w-full flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors disabled:opacity-50">
                            <Icon className={`w-4 h-4 ${isSearchingImages ? 'animate-spin' : ''}`}><SearchIcon/></Icon> 
                            {isSearchingImages ? 'Buscando' : 'Pesquisar'}
                        </button>
                    </div>
                </div>
                <div className="md:col-span-2">
                    <label htmlFor="notes" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Notas (Opcional)</label>
                    <textarea name="notes" id="notes" value={vehicle.notes} onChange={handleChange} rows={2} placeholder="Ex: Pequeno arranhão na porta direita." className={inputStyle} />
                </div>
            </div>
        </div>
      )}


      <div className="flex justify-between items-center gap-3 pt-4 border-t border-zinc-200 dark:border-carbon-gray">
        <div>
            {step > 1 && !vehicleToEdit && (
                <button type="button" onClick={prevStep} className="px-4 py-2 rounded-md text-sm font-semibold bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-light transition-colors">
                    Voltar
                </button>
            )}
        </div>
        <div className="flex items-center gap-3">
             <button type="button" onClick={onClose} className="px-4 py-2 rounded-md text-sm font-semibold text-zinc-600 hover:bg-zinc-100 dark:text-carbon-white/70 dark:hover:bg-carbon-gray-light transition-colors">Cancelar</button>
            {step === 3 && (
                <button type="submit" className="px-6 py-2 rounded-md text-sm font-semibold bg-carbon-yellow text-carbon-black hover:bg-yellow-300 transition-colors">
                    {vehicleToEdit ? 'Salvar Alterações' : 'Adicionar Veículo'}
                </button>
            )}
        </div>
      </div>

      <Modal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} title="Tirar Foto do Veículo">
        <CameraModal onCapture={handlePhotoCapture} onClose={() => setIsCameraOpen(false)} />
      </Modal>

        <Modal isOpen={isImageSearchModalOpen} onClose={() => setIsImageSearchModalOpen(false)} title={`Resultados para ${vehicle.brand} ${vehicle.model}`}>
            {isSearchingImages ? (
                <div className="flex justify-center items-center h-48">
                    <div className="w-8 h-8 border-4 border-carbon-yellow border-t-transparent rounded-full animate-spin"></div>
                </div>
            ) : (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-h-[70vh] overflow-y-auto">
                    {imageSearchResults.map((url, index) => (
                        <button key={index} onClick={() => handleImageSelect(url)} className="aspect-square bg-zinc-100 dark:bg-carbon-gray-light rounded-lg overflow-hidden hover:ring-2 hover:ring-carbon-yellow transition-all group">
                            <img 
                                src={url} 
                                alt={`Resultado ${index + 1}`} 
                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300" 
                                onError={(e) => { e.currentTarget.style.display = 'none'; }} 
                            />
                        </button>
                    ))}
                    {imageSearchResults.length === 0 && <p className="col-span-full text-center py-8">Nenhuma imagem encontrada.</p>}
                </div>
            )}
        </Modal>
    </form>
  );
};