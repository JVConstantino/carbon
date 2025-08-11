import React, { useState } from 'react';
import { Vehicle } from '../types';
import { Icon, CarIcon, PlusIcon, EditIcon, TrashIcon } from './icons';
import { Modal } from './Modal';
import { VehicleForm } from './VehicleForm';

interface ClientVehiclesPageProps {
  vehicles: Vehicle[];
  onAddVehicle: (vehicle: Omit<Vehicle, 'id' | 'createdAt' | 'customerId'>) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (vehicleId: string) => void;
  customerId: string;
}

export const ClientVehiclesPage: React.FC<ClientVehiclesPageProps> = (props) => {
  const { vehicles, onAddVehicle, onUpdateVehicle, onDeleteVehicle, customerId } = props;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);

  const openNewVehicleModal = () => {
    setVehicleToEdit(null);
    setIsModalOpen(true);
  };
  
  const openEditVehicleModal = (vehicle: Vehicle) => {
    setVehicleToEdit(vehicle);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setVehicleToEdit(null);
  };

  const handleDeleteVehicleClick = (vehicleId: string) => {
    if (window.confirm('Tem certeza de que deseja excluir este veículo?')) {
      onDeleteVehicle(vehicleId);
    }
  };
  
  const handleVehicleSubmit = (data: Omit<Vehicle, 'id' | 'createdAt'> | Vehicle) => {
    if('id' in data) {
      onUpdateVehicle(data as Vehicle);
    } else {
      // customerId is already in the form state, but to be sure:
      onAddVehicle(data as Omit<Vehicle, 'id' | 'createdAt'>);
    }
    closeModal();
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Meus Veículos</h1>
        <button
          onClick={openNewVehicleModal}
          className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200"
        >
          <Icon className="w-5 h-5"><PlusIcon /></Icon>
          <span>Adicionar Veículo</span>
        </button>
      </div>

      <div className="space-y-4">
        {vehicles.length > 0 ? (
          vehicles.map(vehicle => (
            <div key={vehicle.id} className="bg-white dark:bg-carbon-gray p-4 rounded-lg flex items-center justify-between border border-zinc-200 dark:border-transparent">
              <div className="flex items-center gap-4">
                {vehicle.photoUrl ? (
                  <img src={vehicle.photoUrl} alt={`${vehicle.brand} ${vehicle.model}`} className="w-24 h-16 rounded-md object-cover bg-zinc-200 dark:bg-carbon-gray-light" />
                ) : (
                  <div className="w-24 h-16 rounded-md bg-zinc-200 dark:bg-carbon-gray-light flex items-center justify-center">
                    <Icon className="w-10 h-10 text-zinc-400 dark:text-carbon-white/30"><CarIcon /></Icon>
                  </div>
                )}
                <div>
                  <p className="font-bold text-zinc-900 dark:text-carbon-white">{vehicle.brand} {vehicle.model}</p>
                  <p className="text-sm text-zinc-600 dark:text-carbon-white/70">{vehicle.plate} &bull; {vehicle.color} &bull; {vehicle.type}</p>
                  {vehicle.notes && <p className="text-xs italic text-zinc-500 dark:text-carbon-white/50 mt-1">Nota: {vehicle.notes}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => openEditVehicleModal(vehicle)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors" aria-label={`Editar ${vehicle.model}`}><Icon className="w-5 h-5"><EditIcon /></Icon></button>
                <button onClick={() => handleDeleteVehicleClick(vehicle.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors" aria-label={`Deletar ${vehicle.model}`}><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
              </div>
            </div>
          ))
        ) : (
          <div className="text-center py-16 bg-white dark:bg-carbon-gray rounded-xl border border-zinc-200 dark:border-transparent">
            <Icon className="mx-auto h-12 w-12 text-zinc-400 dark:text-carbon-white/30"><CarIcon /></Icon>
            <h3 className="mt-4 text-xl font-bold text-zinc-900 dark:text-carbon-white">Nenhum Veículo Cadastrado</h3>
            <p className="text-zinc-600 dark:text-carbon-white/60 mt-2">Clique em "Adicionar Veículo" para começar.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={closeModal} title={vehicleToEdit ? 'Editar Veículo' : 'Adicionar Novo Veículo'}>
        <VehicleForm
          vehicleToEdit={vehicleToEdit}
          customerId={customerId}
          onSubmit={handleVehicleSubmit}
          onClose={closeModal}
        />
      </Modal>
    </div>
  );
};
