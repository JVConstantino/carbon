import React, { useState, useMemo } from 'react';
import { Customer, Vehicle } from '../types';
import { Icon, UsersIcon, SearchIcon, PlusIcon, EditIcon, TrashIcon, CarIcon, ChevronLeftIcon } from './icons';
import { Modal } from './Modal';
import { CustomerForm } from './CustomerForm';
import { VehicleForm } from './VehicleForm';

interface CustomersPageProps {
  customers: Customer[];
  vehicles: Vehicle[];
  onAddCustomer: (customer: Omit<Customer, 'id' | 'createdAt'>) => void;
  onUpdateCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customerId: string) => void;
  onAddVehicle: (vehicle: Omit<Vehicle, 'id' | 'createdAt'>) => void;
  onUpdateVehicle: (vehicle: Vehicle) => void;
  onDeleteVehicle: (vehicleId: string) => void;
}

const CustomerListView: React.FC<{
  customers: Customer[];
  vehicles: Vehicle[];
  onViewCustomer: (customerId: string) => void;
  onEditCustomer: (customer: Customer) => void;
  onDeleteCustomer: (customerId: string) => void;
  onNewCustomer: () => void;
}> = ({ customers, vehicles, onViewCustomer, onEditCustomer, onDeleteCustomer, onNewCustomer }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredCustomers = useMemo(() =>
    customers.filter(c => 
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.email.toLowerCase().includes(searchTerm.toLowerCase())
    ),
    [customers, searchTerm]
  );
  
  const getVehicleCount = (customerId: string) => {
    return vehicles.filter(v => v.customerId === customerId).length;
  }

  return (
    <div className="bg-white dark:bg-carbon-gray p-6 rounded-xl border border-zinc-200 dark:border-transparent h-full flex flex-col">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Clientes</h1>
            <p className="text-zinc-600 dark:text-carbon-white/70 mt-1">Gerencie sua base de clientes e seus veículos.</p>
        </div>
        <button onClick={onNewCustomer} className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200">
          <Icon className="w-5 h-5"><PlusIcon /></Icon>
          <span>Novo Cliente</span>
        </button>
      </div>
      <div className="relative mb-4">
        <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400"><SearchIcon /></Icon>
        <input
          type="text"
          placeholder="Buscar por nome ou e-mail..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full pl-11 pr-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-dark border border-zinc-200 dark:border-carbon-gray rounded-lg focus:border-carbon-yellow focus:ring-1 focus:ring-carbon-yellow transition-colors"
        />
      </div>
      <div className="flex-grow overflow-x-auto">
        <table className="w-full text-left">
          <thead className="border-b border-zinc-200 dark:border-carbon-gray-light">
            <tr>
              <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70">Nome</th>
              <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70 hidden md:table-cell">E-mail</th>
              <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70 hidden lg:table-cell">Telefone</th>
              <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70 text-center">Veículos</th>
              <th className="p-3 text-sm font-semibold text-zinc-600 dark:text-carbon-white/70 text-right">Ações</th>
            </tr>
          </thead>
          <tbody>
            {filteredCustomers.map(customer => (
              <tr key={customer.id} className="border-b border-zinc-100 dark:border-carbon-gray-dark hover:bg-zinc-50 dark:hover:bg-carbon-gray-light transition-colors">
                <td className="p-3">
                  <button onClick={() => onViewCustomer(customer.id)} className="font-semibold text-carbon-yellow hover:underline">
                    {customer.name}
                  </button>
                </td>
                <td className="p-3 text-zinc-800 dark:text-carbon-white hidden md:table-cell">{customer.email}</td>
                <td className="p-3 text-zinc-800 dark:text-carbon-white hidden lg:table-cell">{customer.phone}</td>
                <td className="p-3 text-zinc-800 dark:text-carbon-white font-medium text-center">{getVehicleCount(customer.id)}</td>
                <td className="p-3 text-right">
                  <div className="inline-flex gap-2">
                    <button onClick={() => onEditCustomer(customer)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors" aria-label={`Editar ${customer.name}`}><Icon className="w-5 h-5"><EditIcon /></Icon></button>
                    <button onClick={() => onDeleteCustomer(customer.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors" aria-label={`Deletar ${customer.name}`}><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredCustomers.length === 0 && (
            <div className="text-center py-16">
                 <Icon className="mx-auto h-12 w-12 text-zinc-400 dark:text-carbon-white/30"><UsersIcon /></Icon>
                <p className="mt-4 font-semibold text-zinc-800 dark:text-carbon-white">Nenhum cliente encontrado</p>
                <p className="text-zinc-600 dark:text-carbon-white/60">Tente ajustar sua busca ou adicione um novo cliente.</p>
            </div>
        )}
      </div>
    </div>
  );
};

const CustomerDetailView: React.FC<
  Omit<CustomersPageProps, 'onAddCustomer'> & { onBack: () => void, customer: Customer }
> = (props) => {
  const { customer, vehicles, onUpdateCustomer, onDeleteCustomer, onAddVehicle, onUpdateVehicle, onDeleteVehicle, onBack } = props;
  const [isVehicleModalOpen, setIsVehicleModalOpen] = useState(false);
  const [vehicleToEdit, setVehicleToEdit] = useState<Vehicle | null>(null);

  const customerVehicles = useMemo(() =>
    vehicles.filter(v => v.customerId === customer.id),
    [vehicles, customer.id]
  );
  
  const openNewVehicleModal = () => {
    setVehicleToEdit(null);
    setIsVehicleModalOpen(true);
  };
  
  const openEditVehicleModal = (vehicle: Vehicle) => {
    setVehicleToEdit(vehicle);
    setIsVehicleModalOpen(true);
  };
  
  const closeVehicleModal = () => {
    setIsVehicleModalOpen(false);
    setVehicleToEdit(null);
  };

  const handleDeleteVehicleClick = (vehicleId: string) => {
    if (window.confirm('Tem certeza de que deseja excluir este veículo?')) {
      onDeleteVehicle(vehicleId);
    }
  };
  
  const handleDeleteCustomerClick = () => {
    if (window.confirm(`Tem certeza de que deseja excluir "${customer.name}" e todos os seus veículos?`)) {
      onDeleteCustomer(customer.id);
    }
  };

  const fullAddress = [customer.street, customer.number, customer.neighborhood, customer.city, customer.state, customer.cep].filter(Boolean).join(', ');
  
  return (
    <div className="bg-white dark:bg-carbon-gray p-6 rounded-xl border border-zinc-200 dark:border-transparent h-full flex flex-col">
       <header className="pb-4 border-b border-zinc-200 dark:border-carbon-gray-light flex items-start justify-between">
           <div className="flex items-center gap-4">
              <button onClick={onBack} className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-carbon-gray-light transition-colors">
                  <Icon className="w-6 h-6"><ChevronLeftIcon /></Icon>
              </button>
              <div>
                <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">{customer.name}</h1>
                <p className="text-zinc-600 dark:text-carbon-white/70">{customer.email} &bull; {customer.phone} {customer.cpf && `• CPF: ${customer.cpf}`}</p>
                {fullAddress && <p className="text-sm text-zinc-500 dark:text-carbon-white/60 mt-1">{fullAddress}</p>}
                {customer.needsPickupAndDelivery && 
                    <p className="text-sm font-semibold text-carbon-yellow mt-1">
                        Necessita buscar/devolver
                        {customer.chargePickupAndDeliveryFee && ` (Taxa: R$${customer.pickupAndDeliveryFee?.toFixed(2)})`}
                    </p>
                }
              </div>
           </div>
          <div className="flex items-center gap-2 flex-shrink-0">
             {/* Edit customer is handled from the list view for simplicity */}
            <button onClick={handleDeleteCustomerClick} className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/30 transition-colors"><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
          </div>
      </header>
       <div className="mt-6 flex-grow overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Veículos ({customerVehicles.length})</h3>
           <button onClick={openNewVehicleModal} className="flex items-center gap-2 px-4 py-2 bg-carbon-yellow text-carbon-black text-sm font-bold rounded-lg hover:bg-yellow-300 transition-colors">
              <Icon className="w-4 h-4"><PlusIcon /></Icon>
              <span>Adicionar Veículo</span>
           </button>
        </div>
        <div className="space-y-4">
          {customerVehicles.length > 0 ? customerVehicles.map(vehicle => (
            <div key={vehicle.id} className="flex items-center justify-between p-4 rounded-lg bg-zinc-100 dark:bg-carbon-gray-dark">
              <div className="flex items-center gap-4">
                {vehicle.photoUrl ? (
                    <img src={vehicle.photoUrl} alt={`${vehicle.brand} ${vehicle.model}`} className="w-24 h-16 rounded-md object-cover bg-zinc-200 dark:bg-carbon-gray-light" />
                ) : (
                    <div className="w-24 h-16 rounded-md bg-zinc-200 dark:bg-carbon-gray-light flex items-center justify-center">
                        <Icon className="w-10 h-10 text-zinc-400 dark:text-carbon-white/30"><CarIcon /></Icon>
                    </div>
                )}
                <div>
                  <p className="font-semibold text-zinc-900 dark:text-carbon-white">{vehicle.brand} {vehicle.model}</p>
                  <p className="text-sm text-zinc-600 dark:text-carbon-white/70">{vehicle.plate} &bull; {vehicle.color} &bull; {vehicle.type}</p>
                  {vehicle.notes && <p className="text-xs italic text-zinc-500 dark:text-carbon-white/50 mt-1">{vehicle.notes}</p>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => openEditVehicleModal(vehicle)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors"><Icon className="w-5 h-5"><EditIcon /></Icon></button>
                <button onClick={() => handleDeleteVehicleClick(vehicle.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors"><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
              </div>
            </div>
          )) : <p className="text-zinc-500 dark:text-carbon-white/60 text-center py-12">Nenhum veículo cadastrado para este cliente.</p>}
        </div>
      </div>
      
       <Modal isOpen={isVehicleModalOpen} onClose={closeVehicleModal} title={vehicleToEdit ? `Editar Veículo de ${customer.name}` : `Novo Veículo para ${customer.name}`}>
          <VehicleForm
            customerId={customer.id}
            vehicleToEdit={vehicleToEdit}
            onSubmit={(data) => {
              if('id' in data) { onUpdateVehicle(data) } else { onAddVehicle(data) }
              closeVehicleModal();
            }}
            onClose={closeVehicleModal}
          />
        </Modal>
    </div>
  );
}


export const CustomersPage: React.FC<CustomersPageProps> = (props) => {
  const { customers, onAddCustomer, onUpdateCustomer, onDeleteCustomer, vehicles } = props;
  
  const [viewMode, setViewMode] = useState<'list' | 'detail'>('list');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  // Modal states for Customer form
  const [isCustomerModalOpen, setIsCustomerModalOpen] = useState(false);
  const [customerToEdit, setCustomerToEdit] = useState<Customer | null>(null);

  const selectedCustomer = useMemo(() =>
    customers.find(c => c.id === selectedCustomerId),
    [customers, selectedCustomerId]
  );
  
  const handleViewCustomer = (customerId: string) => {
    setSelectedCustomerId(customerId);
    setViewMode('detail');
  };

  const handleBackToList = () => {
      setSelectedCustomerId(null);
      setViewMode('list');
  };
  
  const openNewCustomerModal = () => {
    setCustomerToEdit(null);
    setIsCustomerModalOpen(true);
  };
  
  const openEditCustomerModal = (customer: Customer) => {
    setCustomerToEdit(customer);
    setIsCustomerModalOpen(true);
  };

  const closeCustomerModal = () => {
    setIsCustomerModalOpen(false);
    setCustomerToEdit(null);
  };

  const handleDeleteCustomer = (customerId: string) => {
    if (window.confirm(`Tem certeza de que deseja excluir este cliente e todos os seus veículos?`)) {
      onDeleteCustomer(customerId);
      // If we are in detail view and deleting the current customer, go back to list
      if(selectedCustomerId === customerId) {
          handleBackToList();
      }
    }
  };


  if (viewMode === 'detail' && selectedCustomer) {
      return <CustomerDetailView {...props} customer={selectedCustomer} onBack={handleBackToList} onDeleteCustomer={handleDeleteCustomer} />
  }

  return (
    <>
      <CustomerListView 
          customers={props.customers} 
          vehicles={props.vehicles}
          onViewCustomer={handleViewCustomer} 
          onEditCustomer={openEditCustomerModal}
          onDeleteCustomer={handleDeleteCustomer}
          onNewCustomer={openNewCustomerModal}
      />
      <Modal isOpen={isCustomerModalOpen} onClose={closeCustomerModal} title={customerToEdit ? 'Editar Cliente' : 'Novo Cliente'}>
        <CustomerForm 
            customerToEdit={customerToEdit}
            vehicles={vehicles}
            onSubmit={(data) => {
              if('id' in data) { onUpdateCustomer(data) } else { onAddCustomer(data) }
              closeCustomerModal();
            }}
            onClose={closeCustomerModal}
        />
      </Modal>
    </>
  );
};