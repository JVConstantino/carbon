
import React, { useMemo } from 'react';
import { Product, Order, Appointment, Customer, ServicePackage, OrderStatus } from '../types';
import { StockLevelBar } from './StockLevelBar';
import { DollarSign, CalendarClock, CheckCircle, Users, Package as PackageIcon } from 'lucide-react';

// Props for the new Dashboard
interface DashboardProps {
  lowStockProducts: Product[];
  orders: Order[];
  appointments: Appointment[];
  customers: Customer[];
  servicePackages: ServicePackage[];
}

const StatCard: React.FC<{ icon: React.ElementType, title: string, value: string, subtext: string, color: string }> = ({ icon: Icon, title, value, subtext, color }) => (
    <div className="bg-white dark:bg-carbon-gray rounded-xl p-5 border border-zinc-200 dark:border-transparent flex flex-col justify-between shadow-sm hover:shadow-md transition-shadow duration-300">
        <div className="flex items-center justify-between">
            <h3 className="font-bold text-zinc-900 dark:text-carbon-white text-md">{title}</h3>
            <Icon className={`w-6 h-6 ${color}`} />
        </div>
        <div>
            <p className={`text-4xl font-black ${color} mt-2`}>{value}</p>
            <p className="text-sm text-zinc-600 dark:text-carbon-white/60">{subtext}</p>
        </div>
    </div>
);

const RevenueChart: React.FC<{ data: number[] }> = ({ data }) => {
    const maxValue = Math.max(...data, 1);
    const daysOfWeek = ['D', 'S', 'T', 'Q', 'Q', 'S', 'H'];
    
    return (
        <div className="bg-white dark:bg-carbon-gray rounded-xl p-6 border border-zinc-200 dark:border-transparent h-full flex flex-col">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-carbon-white mb-1">Receita na Semana</h3>
            <p className="text-sm text-zinc-500 dark:text-carbon-white/60 mb-6">Últimos 7 dias</p>
            <div className="flex-grow flex items-end justify-between gap-2">
                {data.map((value, index) => {
                    const dayIndex = (new Date().getDay() - 6 + index + 7) % 7;
                    return (
                        <div key={index} className="flex-1 flex flex-col items-center gap-2">
                            <div className="relative group w-full flex items-end justify-center h-full">
                                <div className="absolute -top-6 bg-carbon-gray-dark text-carbon-white text-xs font-bold px-2 py-1 rounded-md opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                                    R${value.toFixed(2)}
                                </div>
                                <div
                                    className="w-full bg-carbon-yellow/80 hover:bg-carbon-yellow rounded-t-md transition-all duration-300"
                                    style={{ height: `${(value / maxValue) * 100}%` }}
                                ></div>
                            </div>
                            <span className="text-xs font-semibold text-zinc-500 dark:text-carbon-white/70">{daysOfWeek[dayIndex]}</span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const UpcomingAppointmentsList: React.FC<{
  appointments: Appointment[],
  customers: Customer[],
  servicePackages: ServicePackage[],
}> = ({ appointments, customers, servicePackages }) => {
    return (
        <div className="bg-white dark:bg-carbon-gray rounded-xl p-6 border border-zinc-200 dark:border-transparent h-full flex flex-col">
            <h3 className="text-xl font-bold text-zinc-900 dark:text-carbon-white mb-4">Próximos Agendamentos</h3>
            <div className="space-y-3 flex-grow overflow-y-auto">
                {appointments.length > 0 ? appointments.map(app => {
                    const customer = customers.find(c => c.id === app.customerId);
                    const service = servicePackages.find(s => s.id === app.servicePackageId);
                    const time = new Date(app.scheduledAt).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });

                    return (
                        <div key={app.id} className="flex items-center gap-3 p-3 bg-zinc-100 dark:bg-carbon-gray-dark rounded-lg">
                            <div className="flex-shrink-0 w-12 text-center bg-carbon-yellow/20 dark:bg-carbon-yellow/10 text-carbon-yellow font-bold p-2 rounded-md">
                                <p className="text-lg leading-none">{time.split(':')[0]}</p>
                                <p className="text-xs leading-none">:{time.split(':')[1]}</p>
                            </div>
                            <div className="min-w-0">
                                <p className="font-semibold text-zinc-800 dark:text-carbon-white truncate">{customer?.name}</p>
                                <p className="text-sm text-zinc-600 dark:text-carbon-white/70 truncate">{service?.name}</p>
                            </div>
                        </div>
                    );
                }) : (
                    <div className="flex flex-col items-center justify-center h-full text-center text-zinc-500 dark:text-carbon-white/60">
                        <CalendarClock className="w-10 h-10 mb-2"/>
                        <p>Nenhum agendamento para hoje ou amanhã.</p>
                    </div>
                )}
            </div>
        </div>
    );
};


export const Dashboard: React.FC<DashboardProps> = ({ lowStockProducts, orders, appointments, customers, servicePackages }) => {
  
  const stats = useMemo(() => {
    const today = new Date();
    const todayStr = today.toDateString();
    const startOfWeek = new Date();
    startOfWeek.setDate(today.getDate() - 6);
    startOfWeek.setHours(0,0,0,0);
    
    const todaysAppointments = appointments.filter(a => new Date(a.scheduledAt).toDateString() === todayStr);

    const finalizedOrders = orders.filter(o => o.status === OrderStatus.FINALIZADO);
    
    const todaysRevenue = finalizedOrders
      .filter(o => new Date(o.updatedAt).toDateString() === todayStr)
      .reduce((sum, o) => sum + o.totalAmount, 0);

    const servicesThisWeek = finalizedOrders
      .filter(o => new Date(o.updatedAt) >= startOfWeek).length;

    const newCustomersThisWeek = customers
      .filter(c => new Date(c.createdAt) >= startOfWeek).length;
      
    return {
        appointmentsToday: todaysAppointments.length,
        revenueToday: todaysRevenue.toFixed(2),
        completedServices: servicesThisWeek,
        newCustomers: newCustomersThisWeek,
    };
  }, [orders, appointments, customers]);
  
  const weeklyRevenueData = useMemo(() => {
    const finalizedOrders = orders.filter(o => o.status === OrderStatus.FINALIZADO);
    const data = Array(7).fill(0);
    const today = new Date();
    
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(today.getDate() - i);
        const dateStr = date.toDateString();
        
        const dailyRevenue = finalizedOrders
            .filter(o => new Date(o.updatedAt).toDateString() === dateStr)
            .reduce((sum, o) => sum + o.totalAmount, 0);
        
        data[6-i] = dailyRevenue;
    }
    return data;
  }, [orders]);
  
  const upcomingAppointments = useMemo(() => {
    const today = new Date();
    today.setHours(0,0,0,0);
    const dayAfter = new Date(today);
    dayAfter.setDate(today.getDate() + 2); // Today and tomorrow

    return appointments
      .filter(a => {
        const appDate = new Date(a.scheduledAt);
        return appDate >= today && appDate < dayAfter;
      })
      .sort((a,b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime())
      .slice(0, 5);
  }, [appointments]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Painel de Controle</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
        <StatCard icon={CalendarClock} title="Agendamentos (Hoje)" value={stats.appointmentsToday.toString()} subtext="Serviços para hoje" color="text-blue-500" />
        <StatCard icon={DollarSign} title="Receita (Hoje)" value={`R$${stats.revenueToday}`} subtext="Faturamento do dia" color="text-green-500" />
        <StatCard icon={CheckCircle} title="Serviços na Semana" value={stats.completedServices.toString()} subtext="Últimos 7 dias" color="text-carbon-yellow" />
        <StatCard icon={Users} title="Novos Clientes" value={stats.newCustomers.toString()} subtext="Últimos 7 dias" color="text-indigo-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-8">
        <div className="lg:col-span-2">
            <RevenueChart data={weeklyRevenueData} />
        </div>
        <div className="lg:col-span-1">
            <UpcomingAppointmentsList appointments={upcomingAppointments} customers={customers} servicePackages={servicePackages} />
        </div>
      </div>

      <div className="mt-8 bg-white dark:bg-carbon-gray rounded-xl p-6 border border-zinc-200 dark:border-transparent">
        <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Alertas de Estoque Baixo</h2>
        {lowStockProducts.length > 0 ? (
          <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
            {lowStockProducts.map(product => (
              <div key={product.id} className="flex items-center gap-4 bg-zinc-100 dark:bg-carbon-gray-light p-3 rounded-lg">
                <div className="flex-shrink-0 bg-red-500/10 text-red-500 p-3 rounded-lg">
                  <PackageIcon className="w-6 h-6" />
                </div>
                <div className="flex-1">
                  <span className="font-semibold text-zinc-800 dark:text-carbon-white">{product.name}</span>
                  <StockLevelBar currentStock={product.currentStock} minStock={product.minStock} />
                  <p className="text-sm font-bold text-red-500 mt-1">
                    {product.currentStock} <span className="text-zinc-500 dark:text-carbon-white/60 font-medium">/ {product.minStock} {product.unitType}</span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-4 text-center py-8 text-zinc-600 dark:text-carbon-white/70">
            <CheckCircle className="w-10 h-10 mx-auto text-green-500 mb-2"/>
            <p className="font-semibold">Todos os produtos estão com estoque em dia!</p>
            <p className="text-sm">Ótimo trabalho mantendo tudo organizado.</p>
          </div>
        )}
      </div>
    </div>
  );
};
