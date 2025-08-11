
import React, { useState } from 'react';
import { ServicePackage, Product, PackageProduct } from '../types';
import { Modal } from './Modal';
import { ServicePackageForm } from './ServicePackageForm';
import { Icon, PlusIcon, EditIcon, TrashIcon } from './icons';
import { DollarSign, Clock, Wrench } from 'lucide-react';

interface ServicePackagesPageProps {
  packages: ServicePackage[];
  products: Product[];
  onAddPackage: (pkg: Omit<ServicePackage, 'id' | 'createdAt' | 'costPrice'>) => void;
  onUpdatePackage: (pkg: ServicePackage) => void;
  onDeletePackage: (pkgId: string) => void;
  calculateCostPrice: (pkgProducts: PackageProduct[]) => number;
}

const InfoPill: React.FC<{icon: React.ElementType, text: string}> = ({ icon: Icon, text }) => (
    <div className="flex items-center gap-1.5 bg-zinc-100 dark:bg-carbon-gray-dark px-2.5 py-1.5 rounded-full text-xs font-semibold">
        <Icon className="w-4 h-4 text-carbon-yellow" />
        <span className="text-zinc-800 dark:text-carbon-white">{text}</span>
    </div>
);


export const ServicePackagesPage: React.FC<ServicePackagesPageProps> = ({ packages, products, onAddPackage, onUpdatePackage, onDeletePackage, calculateCostPrice }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<ServicePackage | null>(null);

  const openModalForNew = () => {
    setSelectedPackage(null);
    setIsModalOpen(true);
  };

  const openModalForEdit = (pkg: ServicePackage) => {
    setSelectedPackage(pkg);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPackage(null);
  };

  const handleSubmit = (pkgData: Omit<ServicePackage, 'id' | 'createdAt' | 'costPrice'> | ServicePackage) => {
    if ('id' in pkgData) {
      onUpdatePackage(pkgData);
    } else {
      onAddPackage(pkgData);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Pacotes de Serviço</h1>
        <button
          onClick={openModalForNew}
          className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200"
        >
          <Icon className="w-5 h-5"><PlusIcon /></Icon>
          <span>Novo Pacote</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {packages.map(pkg => (
          <div key={pkg.id} className="bg-white dark:bg-carbon-gray rounded-xl overflow-hidden flex flex-col justify-between shadow-lg border border-zinc-200 dark:border-transparent hover:shadow-carbon-yellow/10 hover:-translate-y-1 transition-all duration-300 group">
            <div>
              <div className="aspect-video bg-zinc-200 dark:bg-carbon-gray-dark overflow-hidden">
                <img 
                    src={pkg.gallery[0] || `https://picsum.photos/seed/${pkg.id}/600/400`} 
                    alt={pkg.name} 
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-4">
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-carbon-white truncate">{pkg.name}</h2>
                  <p className="text-sm text-zinc-600 dark:text-carbon-white/70 mt-1 h-10 overflow-hidden">{pkg.description}</p>
                  
                  <div className="flex flex-wrap gap-2 mt-3">
                      <InfoPill icon={DollarSign} text={`R$ ${pkg.basePrice.toFixed(2)}`} />
                      <InfoPill icon={Clock} text={`${pkg.durationMinutes} min`} />
                      <InfoPill icon={Wrench} text={`Custo: R$ ${pkg.costPrice.toFixed(2)}`} />
                  </div>
              </div>
            </div>
            <div className="flex items-center justify-end gap-1 p-3 border-t border-zinc-100 dark:border-carbon-gray-dark">
              <button onClick={() => openModalForEdit(pkg)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors" aria-label={`Editar ${pkg.name}`}><Icon className="w-5 h-5"><EditIcon/></Icon></button>
              <button onClick={() => onDeletePackage(pkg.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors" aria-label={`Deletar ${pkg.name}`}><Icon className="w-5 h-5"><TrashIcon/></Icon></button>
            </div>
          </div>
        ))}
         {packages.length === 0 && (
          <div className="col-span-full text-center py-16 bg-white dark:bg-carbon-gray rounded-xl border border-zinc-200 dark:border-transparent">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Nenhum Pacote de Serviço Encontrado</h3>
            <p className="text-zinc-600 dark:text-carbon-white/60 mt-2">Clique em "Novo Pacote" para começar.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={selectedPackage ? 'Editar Pacote de Serviço' : 'Criar Novo Pacote de Serviço'}>
        <ServicePackageForm
          packageToEdit={selectedPackage}
          products={products}
          onClose={closeModal}
          onSubmit={handleSubmit}
          calculateCostPrice={calculateCostPrice}
        />
      </Modal>
    </div>
  );
};
