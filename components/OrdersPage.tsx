
import React, { useState, useMemo, useEffect } from 'react';
import { Order, OrderStatus, Product, Appointment, ServicePackage, OrderProduct, Customer, Vehicle, AddonService } from '../types';
import { Icon, ClipboardListIcon, ChevronLeftIcon } from './icons';

interface OrdersPageProps {
  orders: Order[];
  products: Product[];
  appointments: Appointment[];
  customers: Customer[];
  vehicles: Vehicle[];
  servicePackages: ServicePackage[];
  addonServices: AddonService[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateProductQuantity: (orderId: string, productId: string, quantity: number) => void;
}

const getStatusColor = (status: OrderStatus) => {
  switch (status) {
    case OrderStatus.AGUARDANDO: return 'bg-blue-500/20 text-blue-400';
    case OrderStatus.EM_ANDAMENTO: return 'bg-yellow-500/20 text-carbon-yellow';
    case OrderStatus.FINALIZADO: return 'bg-green-500/20 text-green-400';
    case OrderStatus.CANCELADO: return 'bg-red-500/20 text-red-400';
  }
};

const getPaymentStatusColor = (status: 'Pendente' | 'Pago') => {
  switch (status) {
    case 'Pendente': return 'bg-orange-500/20 text-orange-400';
    case 'Pago': return 'bg-green-500/20 text-green-400';
  }
}

const OrderDetailView: React.FC<{
  order: Order;
  appointment?: Appointment;
  customer?: Customer;
  vehicle?: Vehicle;
  servicePackage?: ServicePackage;
  products: Product[];
  addonServices: AddonService[];
  onUpdateStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateProductQuantity: (orderId: string, productId: string, quantity: number) => void;
  onBack?: () => void;
}> = ({ order, appointment, customer, vehicle, servicePackage, products, addonServices, onUpdateStatus, onUpdateProductQuantity, onBack }) => {

  const handleQuantityChange = (productId: string, value: string) => {
    onUpdateProductQuantity(order.id, productId, parseFloat(value) || 0);
  };
  
  const calculatedUsedCost = useMemo(() => {
    return order.products.reduce((total, p) => total + (p.quantityUsed * p.costPerUnit), 0)
  }, [order.products]);

  const orderAddons = useMemo(() => {
    if (!appointment) return [];
    return appointment.addonIds.map(id => addonServices.find(a => a.id === id)).filter(Boolean) as AddonService[];
  }, [appointment, addonServices]);

  return (
    <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg h-full flex flex-col border border-zinc-200 dark:border-transparent">
      <div className="flex justify-between items-start pb-4 border-b border-zinc-200 dark:border-carbon-gray-light">
        <div className="flex items-center gap-2 flex-1 min-w-0">
            {onBack && (
                <button onClick={onBack} className="md:hidden p-2 -ml-2 rounded-full hover:bg-zinc-200 dark:hover:bg-carbon-gray-light transition-colors">
                    <Icon className="w-6 h-6"><ChevronLeftIcon /></Icon>
                </button>
            )}
            <div className="min-w-0">
                <h2 className="text-2xl font-bold text-carbon-yellow truncate">{servicePackage?.name}</h2>
                <p className="text-zinc-600 dark:text-carbon-white/70 truncate">Ordem #{order.id.slice(-6)} &bull; {vehicle?.brand} {vehicle?.model} ({vehicle?.plate})</p>
                <p className="text-sm text-zinc-500 dark:text-carbon-white/60 truncate">Cliente: {customer?.name}</p>
            </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0 ml-2">
            <span className={`px-3 py-1 text-xs font-bold rounded-full ${getStatusColor(order.status)}`}>
              {order.status}
            </span>
            <span className={`px-3 py-1 text-xs font-bold rounded-full ${getPaymentStatusColor(order.paymentStatus)}`}>
              {order.paymentStatus}
            </span>
        </div>
      </div>

      <div className="flex-grow overflow-y-auto py-4">
        <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white mb-3">Consumo de Produtos</h3>
        <div className="space-y-3">
          {order.products.map(p => {
            const productInfo = products.find(prod => prod.id === p.productId);
            return (
              <div key={p.productId} className="grid grid-cols-3 items-center bg-zinc-100 dark:bg-carbon-gray-dark p-3 rounded-md">
                <div className="col-span-1">
                  <p className="font-semibold text-sm">{productInfo?.name}</p>
                  <p className="text-xs text-zinc-500 dark:text-carbon-white/50">Planejado: {p.quantityPlanned.toFixed(1)} {productInfo?.unitType}</p>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-2">
                   <label htmlFor={`qty-${p.productId}`} className="text-sm text-zinc-600 dark:text-carbon-white/70">Usado:</label>
                   <input
                    type="number"
                    id={`qty-${p.productId}`}
                    step="0.1"
                    value={p.quantityUsed}
                    onChange={(e) => handleQuantityChange(p.productId, e.target.value)}
                    className="w-24 text-right px-3 py-2 bg-white dark:bg-carbon-gray border border-zinc-300 dark:border-carbon-gray-light rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors"
                    disabled={order.status === OrderStatus.FINALIZADO || order.status === OrderStatus.CANCELADO}
                  />
                  <span className="text-xs text-zinc-500 dark:text-carbon-white/60 w-8">{productInfo?.unitType}</span>
                </div>
              </div>
            );
          })}
        </div>
        
        {orderAddons.length > 0 && (
          <div className="mt-6">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white mb-3">Serviços Adicionais</h3>
            <div className="space-y-2">
              {orderAddons.map(addon => (
                <div key={addon.id} className="flex justify-between items-center bg-zinc-100 dark:bg-carbon-gray-dark p-3 rounded-md">
                  <p className="font-semibold text-sm">{addon.name}</p>
                  <p className="font-semibold text-sm text-green-500">R${addon.price.toFixed(2)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
      
      <div className="mt-auto pt-4 border-t border-zinc-200 dark:border-carbon-gray-light space-y-4">
        <div className="flex justify-between items-center bg-zinc-100 dark:bg-carbon-gray-dark p-3 rounded-lg">
            <div>
              <p className="text-sm text-zinc-500 dark:text-carbon-white/60">Preço Venda</p>
              <p className="text-lg font-bold text-zinc-900 dark:text-carbon-white">R${order.totalAmount.toFixed(2)}</p>
            </div>
             <div>
              <p className="text-sm text-zinc-500 dark:text-carbon-white/60">Custo Produtos</p>
              <p className="text-lg font-bold text-zinc-900 dark:text-carbon-white">R${calculatedUsedCost.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-sm text-zinc-500 dark:text-carbon-white/60">Lucro</p>
              <p className={`text-lg font-bold ${order.totalAmount - calculatedUsedCost >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                R${(order.totalAmount - calculatedUsedCost).toFixed(2)}
              </p>
            </div>
        </div>
        {order.status !== OrderStatus.FINALIZADO && order.status !== OrderStatus.CANCELADO && (
          <div className="flex justify-end gap-3">
            {order.status === OrderStatus.AGUARDANDO && (
              <button onClick={() => onUpdateStatus(order.id, OrderStatus.EM_ANDAMENTO)} className="px-4 py-2 rounded-md font-semibold bg-blue-500 text-white hover:bg-blue-400 transition-colors">Iniciar Serviço</button>
            )}
            {order.status === OrderStatus.EM_ANDAMENTO && (
              <button onClick={() => onUpdateStatus(order.id, OrderStatus.FINALIZADO)} className="px-6 py-2 rounded-md font-semibold bg-green-500 text-white hover:bg-green-400 transition-colors">Finalizar Ordem</button>
            )}
          </div>
        )}
      </div>

    </div>
  );
};

export const OrdersPage: React.FC<OrdersPageProps> = ({ orders, products, appointments, customers, vehicles, servicePackages, addonServices, onUpdateStatus, onUpdateProductQuantity }) => {
  const sortedOrders = useMemo(() => 
    [...orders].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()), 
  [orders]);

  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  
  useEffect(() => {
    // On desktop, select the first order by default. On mobile, start with no selection.
    if (window.innerWidth >= 768 && sortedOrders.length > 0) {
      setSelectedOrderId(sortedOrders[0].id);
    }
  }, [sortedOrders]);

  const selectedOrder = useMemo(() => orders.find(o => o.id === selectedOrderId), [selectedOrderId, orders]);
  const selectedAppointment = useMemo(() => appointments.find(a => a.id === selectedOrder?.appointmentId), [selectedOrder, appointments]);
  const selectedCustomer = useMemo(() => customers.find(c => c.id === selectedAppointment?.customerId), [selectedAppointment, customers]);
  const selectedVehicle = useMemo(() => vehicles.find(v => v.id === selectedAppointment?.vehicleId), [selectedAppointment, vehicles]);
  const selectedServicePackage = useMemo(() => servicePackages.find(p => p.id === selectedAppointment?.servicePackageId), [selectedAppointment, servicePackages]);
  
  const groupedOrders = useMemo(() => {
    const groups: Record<OrderStatus, Order[]> = {
      [OrderStatus.EM_ANDAMENTO]: [],
      [OrderStatus.AGUARDANDO]: [],
      [OrderStatus.FINALIZADO]: [],
      [OrderStatus.CANCELADO]: [],
    };
    sortedOrders.forEach(order => {
      groups[order.status].push(order);
    });
    return groups;
  }, [sortedOrders]);

  return (
    <div className="h-full flex flex-col md:flex-row gap-6">
      <div className={`w-full md:w-1/3 flex-shrink-0 bg-white dark:bg-carbon-gray p-4 rounded-lg flex flex-col border border-zinc-200 dark:border-transparent ${selectedOrderId ? 'hidden md:flex' : 'flex'}`}>
        <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white mb-4 px-2">Ordens de Serviço</h2>
        <div className="flex-grow overflow-y-auto pr-2">
          {Object.entries(groupedOrders).map(([status, orderList]) => (
            orderList.length > 0 && (
              <div key={status} className="mb-4">
                <h3 className={`text-sm font-bold uppercase px-2 mb-2 ${getStatusColor(status as OrderStatus)}`}>{status} ({orderList.length})</h3>
                <div className="space-y-2">
                {orderList.map(order => {
                  const appointment = appointments.find(a => a.id === order.appointmentId);
                  const vehicle = vehicles.find(v => v.id === appointment?.vehicleId);
                  return (
                    <button
                      key={order.id}
                      onClick={() => setSelectedOrderId(order.id)}
                      className={`w-full text-left p-3 rounded-lg transition-colors ${selectedOrderId === order.id ? 'bg-carbon-yellow text-carbon-black' : 'bg-zinc-100 dark:bg-carbon-gray-dark hover:bg-zinc-200 dark:hover:bg-carbon-gray-light'}`}
                    >
                      <div className="flex justify-between items-center">
                        <div>
                          <p className={`font-bold ${selectedOrderId === order.id ? '' : 'text-zinc-900 dark:text-carbon-white'}`}>Ordem #{order.id.slice(-6)}</p>
                          <p className={`text-sm ${selectedOrderId === order.id ? 'text-carbon-black/70' : 'text-zinc-600 dark:text-carbon-white/60'}`}>{vehicle?.brand} {vehicle?.model} ({vehicle?.plate})</p>
                        </div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${getPaymentStatusColor(order.paymentStatus)}`}>{order.paymentStatus}</span>
                      </div>
                    </button>
                  )
                })}
                </div>
              </div>
            )
          ))}
        </div>
      </div>
      <div className={`w-full md:w-2/3 ${selectedOrderId ? 'block' : 'hidden md:block'}`}>
        {selectedOrder ? (
          <OrderDetailView 
            order={selectedOrder}
            appointment={selectedAppointment}
            customer={selectedCustomer}
            vehicle={selectedVehicle}
            servicePackage={selectedServicePackage}
            products={products}
            addonServices={addonServices}
            onUpdateStatus={onUpdateStatus}
            onUpdateProductQuantity={onUpdateProductQuantity}
            onBack={() => setSelectedOrderId(null)}
          />
        ) : (
          <div className="h-full hidden md:flex flex-col items-center justify-center bg-white dark:bg-carbon-gray p-4 rounded-lg border border-zinc-200 dark:border-transparent">
            <Icon className="h-16 w-16 text-zinc-400 dark:text-carbon-white/30"><ClipboardListIcon /></Icon>
            <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-carbon-white">Selecione uma Ordem</h2>
            <p className="text-zinc-600 dark:text-carbon-white/60">Escolha uma ordem da lista para ver seus detalhes.</p>
          </div>
        )}
      </div>
    </div>
  );
};
