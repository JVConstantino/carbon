
import React, { useState, useMemo, useEffect } from 'react';
import { Sidebar } from './components/ui/modern-side-bar';
import { Dashboard } from './components/Dashboard';
import { StockPage } from './components/StockPage';
import { ServicePackagesPage } from './components/ServicePackagesPage';
import { AppointmentsPage } from './components/AppointmentsPage';
import { OrdersPage } from './components/OrdersPage';
import { CustomersPage } from './components/CustomersPage';
import { FinancePage } from './components/FinancePage';
import { SettingsPage } from './components/SettingsPage';
import { Header } from './components/Header';
import { Product, ProductMovement, MovementType, ServicePackage, PackageProduct, Appointment, Order, OrderStatus, OrderProduct, Customer, Vehicle, TaxSettings, Expense, ExpenseCategory, PaymentMethod, UserRole, AddonService, SubscriptionPlan, CustomerSubscription, AIQuoteResponse } from './types';
import { initialProducts, initialMovements, initialServicePackages, initialAppointments, initialOrders, initialCustomers, initialVehicles, initialTaxSettings, initialExpenses, initialExpenseCategories, initialPaymentMethods, adminUser, initialAddonServices, initialSubscriptionPlans, initialCustomerSubscriptions } from './constants';
import { ClientPortal } from './components/ClientPortal';
import { LoginPage } from './components/LoginPage';
import { SubscriptionPlansPage } from './components/SubscriptionPlansPage';
import { GoogleGenAI, Type } from '@google/genai';


export type View = 'dashboard' | 'stock' | 'services' | 'appointments' | 'orders' | 'clients' | 'finance' | 'settings' | 'subscriptions';
export type FinanceSubView = 'overview' | 'pricing';
export type Theme = 'light' | 'dark';

export interface LoggedInUser {
    id: string;
    role: UserRole;
    name: string;
    email: string;
}

// Ensure you have your API_KEY in the environment variables
const API_KEY = process.env.API_KEY;

const App: React.FC = () => {
  const [theme, setTheme] = useState<Theme>('dark');
  const [loggedInUser, setLoggedInUser] = useState<LoggedInUser | null>(null);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [financeSubView, setFinanceSubView] = useState<FinanceSubView>('overview');
  
  // Data states
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [movements, setMovements] = useState<ProductMovement[]>(initialMovements);
  const [servicePackages, setServicePackages] = useState<ServicePackage[]>(initialServicePackages);
  const [appointments, setAppointments] =useState<Appointment[]>(initialAppointments);
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [customers, setCustomers] = useState<Customer[]>(initialCustomers);
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [taxSettings, setTaxSettings] = useState<TaxSettings>(initialTaxSettings);
  const [expenses, setExpenses] = useState<Expense[]>(initialExpenses);
  const [expenseCategories, setExpenseCategories] = useState<ExpenseCategory[]>(initialExpenseCategories);
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>(initialPaymentMethods);
  const [addonServices, setAddonServices] = useState<AddonService[]>(initialAddonServices);
  const [subscriptionPlans, setSubscriptionPlans] = useState<SubscriptionPlan[]>(initialSubscriptionPlans);
  const [customerSubscriptions, setCustomerSubscriptions] = useState<CustomerSubscription[]>(initialCustomerSubscriptions);

  const ai = useMemo(() => {
    if (!API_KEY) {
      console.warn("API_KEY for Gemini is not set.");
      return null;
    }
    return new GoogleGenAI({ apiKey: API_KEY });
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    root.classList.remove(theme === 'dark' ? 'light' : 'dark');
    root.classList.add(theme);
  }, [theme]);

  const handleViewChange = (view: View, subView?: FinanceSubView) => {
    setCurrentView(view);
    if (view === 'finance' && subView) {
        setFinanceSubView(subView);
    }
  };

  // --- AI Handlers ---
  const handleAIQuoteRequest = async (imageBase64: string, userPrompt: string): Promise<AIQuoteResponse> => {
    if (!ai) throw new Error("A IA não foi inicializada. Verifique a API Key.");
    
    const imagePart = {
      inlineData: {
        mimeType: 'image/jpeg',
        data: imageBase64,
      },
    };

    const textPart = {
      text: `Analisando a imagem e a descrição do cliente: "${userPrompt}", qual dos pacotes de serviço a seguir é o mais recomendado? Responda apenas com o JSON. Pacotes disponíveis: ${JSON.stringify(servicePackages.map(p => ({id: p.id, name: p.name, description: p.description})))}`,
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: { parts: [imagePart, textPart] },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              recommendedPackageId: { type: Type.STRING },
              justification: { type: Type.STRING }
            }
          }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText) as AIQuoteResponse;
  };

  const handleAIScheduleSuggestion = async (serviceDuration: number): Promise<string[]> => {
      if (!ai) throw new Error("A IA não foi inicializada.");

      const today = new Date();
      const tomorrow = new Date();
      tomorrow.setDate(today.getDate() + 1);

      const relevantAppointments = appointments
        .filter(a => {
            const appDate = new Date(a.scheduledAt);
            return appDate >= today;
        })
        .map(a => ({
            start: a.scheduledAt,
            duration: servicePackages.find(s => s.id === a.servicePackageId)?.durationMinutes || 60
        }));

      const prompt = `Com base na lista de agendamentos existentes ${JSON.stringify(relevantAppointments)}, e para um novo serviço que dura ${serviceDuration} minutos, sugira 5 horários disponíveis para hoje ou amanhã, entre 8h e 18h. Considere um intervalo de 15 minutos entre os serviços. Responda com um array de strings no formato ISO.`;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
            }
        }
      });
      const jsonText = response.text.trim();
      return JSON.parse(jsonText);
  };
  
  const handleAIStockAnalysis = async (product: Product): Promise<{ prediction: string, email: string}> => {
    if (!ai) throw new Error("A IA não foi inicializada.");
    
    const productMovements = movements
        .filter(m => m.productId === product.id && m.movementType === MovementType.SAIDA)
        .slice(0, 20) // Get last 20 sales
        .map(m => ({ date: m.createdAt, quantity: m.quantity }));

    const prompt = `Para o produto "${product.name}", o estoque atual é de ${product.currentStock} ${product.unitType}. O histórico de consumo recente é: ${JSON.stringify(productMovements)}. Baseado nessa tendência, preveja em quantos dias aproximadamente o estoque irá acabar. Além disso, gere um rascunho de e-mail profissional e amigável para o fornecedor "Detalhe Pro" (contato@detalhepro.com) solicitando a reposição deste item. Responda em JSON.`;
    
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            responseMimeType: 'application/json',
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    prediction: { type: Type.STRING, description: "A previsão de quantos dias o estoque vai durar." },
                    email: { type: Type.STRING, description: "O rascunho do e-mail para o fornecedor."}
                }
            }
        }
    });

    const jsonText = response.text.trim();
    return JSON.parse(jsonText);
  };


  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'dark' ? 'light' : 'dark');
  };

  const handleLogin = (email: string, password: string):string | void => {
      // Check for admin
      if(email.toLowerCase() === adminUser.email.toLowerCase() && password === adminUser.password) {
        setLoggedInUser({ id: 'admin_01', ...adminUser, role: UserRole.OWNER });
        handleViewChange('dashboard');
        return;
      }

      // Check for customer
      const customer = customers.find(c => c.email.toLowerCase() === email.toLowerCase() && c.password === password);
      if (customer) {
        setLoggedInUser({
          id: customer.id,
          name: customer.name,
          email: customer.email,
          role: UserRole.CUSTOMER,
        });
        return;
      }
      
      return "E-mail ou senha inválidos.";
  };

  const handleLogout = () => {
      setLoggedInUser(null);
  };


  const lowStockProducts = useMemo(() => 
    products.filter(p => p.currentStock <= p.minStock),
    [products]
  );
  
  // --- Customer CRUD Handlers ---
  const handleAddCustomer = (customerData: Omit<Customer, 'id' | 'createdAt'>) => {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust_${Date.now()}`,
      createdAt: new Date().toISOString(),
      password: customerData.password || '123456' // Default password for new customers
    };
    setCustomers(prev => [newCustomer, ...prev].sort((a,b) => a.name.localeCompare(b.name)));
  };

  const handleUpdateCustomer = (updatedCustomer: Customer) => {
    setCustomers(prev => prev.map(c => c.id === updatedCustomer.id ? updatedCustomer : c));
  };
  
  const handleDeleteCustomer = (customerId: string) => {
    // Also delete associated vehicles
    setVehicles(prev => prev.filter(v => v.customerId !== customerId));
    setCustomers(prev => prev.filter(c => c.id !== customerId));
  };

  // --- Vehicle CRUD Handlers ---
  const handleAddVehicle = (vehicleData: Omit<Vehicle, 'id' | 'createdAt'>) => {
    const newVehicle: Vehicle = {
      ...vehicleData,
      id: `veh_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setVehicles(prev => [...prev, newVehicle]);
  };

  const handleUpdateVehicle = (updatedVehicle: Vehicle) => {
     setVehicles(prev => prev.map(v => v.id === updatedVehicle.id ? updatedVehicle : v));
  };

  const handleDeleteVehicle = (vehicleId: string) => {
    setVehicles(prev => prev.filter(v => v.id !== vehicleId));
  };


  // --- Product CRUD Handlers ---
  const handleAddProduct = (newProductData: Omit<Product, 'id' | 'createdAt'>) => {
    const newProduct: Product = {
      ...newProductData,
      id: `prod_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setProducts(prev => [newProduct, ...prev]);

    if (newProduct.currentStock > 0) {
       handleAddMovement({
          productId: newProduct.id,
          movementType: MovementType.ENTRADA,
          quantity: newProduct.currentStock,
          costPerUnit: newProduct.costPrice,
          notes: 'Estoque inicial de cadastro.'
       }, false);
    }
  };

  const handleUpdateProduct = (updatedProduct: Product) => {
    setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
  };
  
  const handleDeleteProduct = (productId: string) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    setMovements(prev => prev.filter(m => m.productId !== productId));
  };


  // --- Movement Handler ---
  const handleAddMovement = (newMovement: Omit<ProductMovement, 'id' | 'createdAt' | 'createdBy'>, updateStock = true) => {
    if (updateStock) {
      const product = products.find(p => p.id === newMovement.productId);
      if (!product) return;

      const stockChange = newMovement.movementType === MovementType.ENTRADA ? newMovement.quantity : -newMovement.quantity;
      const newStock = product.currentStock + stockChange;

      if (newStock < 0) {
        alert("Erro: Estoque não pode ser negativo.");
        return;
      }

      setProducts(prev => prev.map(p => 
        p.id === newMovement.productId ? { ...p, currentStock: newStock } : p
      ));
    }

    setMovements(prev => [
      { 
        ...newMovement, 
        id: `mov_${Date.now()}`, 
        createdAt: new Date().toISOString(),
        createdBy: loggedInUser?.name || 'Sistema'
      },
      ...prev
    ]);
  };

  // --- Service Package Handlers ---
  const calculateCostPrice = (pkgProducts: PackageProduct[], productSource: Product[]): number => {
    const cost = pkgProducts.reduce((total, pkgProd) => {
      const product = productSource.find(p => p.id === pkgProd.productId);
      if (!product) return total;
      return total + (product.costPrice * pkgProd.quantityNeeded);
    }, 0);
    return parseFloat(cost.toFixed(2));
  };

  const handleAddServicePackage = (newPackage: Omit<ServicePackage, 'id' | 'createdAt' | 'costPrice'>) => {
    const costPrice = calculateCostPrice(newPackage.products, products);
    setServicePackages(prev => [
      ...prev,
      {
        ...newPackage,
        id: `pkg_${Date.now()}`,
        createdAt: new Date().toISOString(),
        costPrice,
      }
    ]);
  };

  const handleUpdateServicePackage = (updatedPackage: ServicePackage) => {
    const costPrice = calculateCostPrice(updatedPackage.products, products);
    const finalPackage = { ...updatedPackage, costPrice };
    setServicePackages(prev => prev.map(p => p.id === finalPackage.id ? finalPackage : p));
  };
  
  const handleDeleteServicePackage = (packageId: string) => {
    setServicePackages(prev => prev.filter(p => p.id !== packageId));
  };

  // --- Appointment Handler ---
  const handleAddAppointment = (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
    const newAppointment: Appointment = {
      ...appointmentData,
      id: `appt_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setAppointments(prev => [...prev, newAppointment].sort((a,b) => new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()));
  };
  

  // --- Order Handlers ---
  const handleCreateOrderFromAppointment = (appointmentId: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (!appointment) return;
    if (orders.some(o => o.appointmentId === appointmentId)) return;
    
    const servicePackage = servicePackages.find(p => p.id === appointment.servicePackageId);
    if (!servicePackage) return;

    const customer = customers.find(c => c.id === appointment.customerId);
    const subscription = customer?.subscriptionId ? customerSubscriptions.find(cs => cs.id === customer.subscriptionId) : undefined;
    const plan = subscription ? subscriptionPlans.find(p => p.id === subscription.planId) : undefined;
    
    let basePrice = servicePackage.basePrice;
    let addonsPrice = appointment.addonIds.reduce((total, addonId) => {
      const addon = addonServices.find(a => a.id === addonId);
      return total + (addon?.price || 0);
    }, 0);

    let appliedDiscount = 0;
    
    // Apply subscription benefits
    if (plan && subscription) {
      // Check for main service benefit
      const isMainService = servicePackage.id === plan.mainServicePackageId;
      const benefitUsed = subscription.lastBenefitUsedDate && new Date(subscription.lastBenefitUsedDate).getMonth() === new Date().getMonth();
      
      if (isMainService && !benefitUsed) {
        basePrice = 0; // Main service is free
        appliedDiscount = servicePackage.basePrice;
      } else {
        // Apply discount on main service if not free
        const discountAmount = basePrice * (plan.discountPercentage / 100);
        basePrice -= discountAmount;
        appliedDiscount += discountAmount;
      }
      
      // Apply discount on addons
      const addonsDiscountAmount = addonsPrice * (plan.discountPercentage / 100);
      addonsPrice -= addonsDiscountAmount;
      appliedDiscount += addonsDiscountAmount;
    }

    const totalAmount = basePrice + addonsPrice;

    const orderProducts: OrderProduct[] = servicePackage.products.map(p => {
      const productInfo = products.find(prod => prod.id === p.productId);
      return { productId: p.productId, quantityPlanned: p.quantityNeeded, quantityUsed: 0, costPerUnit: productInfo?.costPrice || 0 };
    });

    const newOrder: Order = {
      id: `order_${Date.now()}`,
      appointmentId,
      status: OrderStatus.AGUARDANDO,
      paymentStatus: 'Pendente',
      totalAmount: parseFloat(totalAmount.toFixed(2)),
      costAmount: 0,
      products: orderProducts,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      appliedDiscount: parseFloat(appliedDiscount.toFixed(2)),
    };
    
    setOrders(prev => [newOrder, ...prev]);
  };

  const handleUpdateOrderProductQuantity = (orderId: string, productId: string, quantityUsed: number) => {
    setOrders(prevOrders => prevOrders.map(order => {
      if (order.id === orderId) {
        const updatedProducts = order.products.map(p => 
          p.productId === productId ? { ...p, quantityUsed } : p
        );
        return { ...order, products: updatedProducts, updatedAt: new Date().toISOString() };
      }
      return order;
    }));
  };
  
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
     setOrders(prevOrders => prevOrders.map(order => {
      if (order.id !== orderId) return order;

      const updatedOrder = { ...order, status, updatedAt: new Date().toISOString() };
      
      if (status === OrderStatus.FINALIZADO) {
        let totalCost = 0;
        updatedOrder.products.forEach(orderProduct => {
            const quantityToDeduct = orderProduct.quantityUsed;
            totalCost += quantityToDeduct * orderProduct.costPerUnit;
            if (quantityToDeduct > 0) {
               handleAddMovement({
                  productId: orderProduct.productId,
                  movementType: MovementType.SAIDA,
                  quantity: quantityToDeduct,
                  costPerUnit: orderProduct.costPerUnit,
                  notes: `Consumo na Ordem #${order.id.slice(-6)}`
               });
            }
        });
        updatedOrder.costAmount = parseFloat(totalCost.toFixed(2));

        // Check if subscription benefit was used and update
        const appointment = appointments.find(a => a.id === order.appointmentId);
        const customer = customers.find(c => c.id === appointment?.customerId);
        if (customer?.subscriptionId && order.appliedDiscount && order.appliedDiscount > 0) {
            const sub = customerSubscriptions.find(cs => cs.id === customer.subscriptionId);
            const plan = sub ? subscriptionPlans.find(p => p.id === sub.planId) : undefined;
            if (sub && plan && appointment?.servicePackageId === plan.mainServicePackageId) {
                setCustomerSubscriptions(prevSubs => prevSubs.map(s => s.id === sub.id ? {...s, lastBenefitUsedDate: new Date().toISOString()} : s))
            }
        }
      }

      return updatedOrder;
    }));
  };

  const handlePayForOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => 
        o.id === orderId ? { ...o, paymentStatus: 'Pago', updatedAt: new Date().toISOString() } : o
    ));
    alert(`Pagamento para a ordem #${orderId.slice(-6)} foi processado com sucesso!`);
  };

  // --- Expense Handler ---
  const handleAddExpense = (expenseData: Omit<Expense, 'id' | 'createdAt'>) => {
    const newExpense: Expense = {
      ...expenseData,
      id: `exp_${Date.now()}`,
      createdAt: new Date().toISOString(),
    };
    setExpenses(prev => [...prev, newExpense].sort((a,b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
  };
  
  // --- Settings Handlers ---
  const handleUpdateTaxSettings = (newSettings: TaxSettings) => {
    setTaxSettings(newSettings);
    alert("Configurações salvas!");
  };

  const handleAddExpenseCategory = (name: string) => {
    const newCategory: ExpenseCategory = { name, id: `cat_${Date.now()}` };
    setExpenseCategories(prev => [...prev, newCategory].sort((a,b) => a.name.localeCompare(b.name)));
  };

  const handleUpdateExpenseCategory = (updatedCategory: ExpenseCategory) => {
    setExpenseCategories(prev => prev.map(c => c.id === updatedCategory.id ? updatedCategory : c));
  };
  
  const handleDeleteExpenseCategory = (id: string) => {
    setExpenseCategories(prev => prev.filter(c => c.id !== id));
  };

  const handleAddPaymentMethod = (data: Omit<PaymentMethod, 'id'>) => {
    const newMethod: PaymentMethod = { ...data, id: `pm_${Date.now()}`};
    setPaymentMethods(prev => [...prev, newMethod].sort((a,b) => a.name.localeCompare(b.name)));
  };

  const handleUpdatePaymentMethod = (updatedMethod: PaymentMethod) => {
    setPaymentMethods(prev => prev.map(pm => pm.id === updatedMethod.id ? updatedMethod : pm));
  };
  
  const handleDeletePaymentMethod = (id: string) => {
    setPaymentMethods(prev => prev.filter(pm => pm.id !== id));
  };

  const handleAddAddonService = (data: Omit<AddonService, 'id'>) => {
    const newAddon: AddonService = { ...data, id: `addon_${Date.now()}`};
    setAddonServices(prev => [...prev, newAddon].sort((a,b) => a.name.localeCompare(b.name)));
  };

  const handleUpdateAddonService = (updatedAddon: AddonService) => {
    setAddonServices(prev => prev.map(a => a.id === updatedAddon.id ? updatedAddon : a));
  };
  
  const handleDeleteAddonService = (id: string) => {
    setAddonServices(prev => prev.filter(a => a.id !== id));
  };

  // --- Subscription Plan Handlers ---
  const handleAddSubscriptionPlan = (data: Omit<SubscriptionPlan, 'id'>) => {
    const newPlan: SubscriptionPlan = { ...data, id: `plan_${Date.now()}` };
    setSubscriptionPlans(prev => [...prev, newPlan]);
  };
  
  const handleUpdateSubscriptionPlan = (updatedPlan: SubscriptionPlan) => {
    setSubscriptionPlans(prev => prev.map(p => p.id === updatedPlan.id ? updatedPlan : p));
  };

  const handleDeleteSubscriptionPlan = (planId: string) => {
    setSubscriptionPlans(prev => prev.filter(p => p.id !== planId));
    // Also cancel this for any customer who has it
    setCustomers(prev => prev.map(c => c.subscriptionId === planId ? { ...c, subscriptionId: undefined } : c));
    setCustomerSubscriptions(prev => prev.filter(cs => cs.planId !== planId));
  };

  const handleSubscribeCustomer = (customerId: string, planId: string) => {
    const nextRenewalDate = new Date();
    nextRenewalDate.setMonth(nextRenewalDate.getMonth() + 1);
    
    const newSubscription: CustomerSubscription = {
      id: `sub_${Date.now()}`,
      customerId,
      planId,
      startDate: new Date().toISOString(),
      nextRenewalDate: nextRenewalDate.toISOString(),
      lastBenefitUsedDate: null,
    };
    setCustomerSubscriptions(prev => [...prev, newSubscription]);
    setCustomers(prev => prev.map(c => c.id === customerId ? { ...c, subscriptionId: newSubscription.id } : c));
  };

  const handleUnsubscribeCustomer = (customerId: string) => {
    const customer = customers.find(c => c.id === customerId);
    if (!customer?.subscriptionId) return;
    const subId = customer.subscriptionId;
    setCustomerSubscriptions(prev => prev.filter(cs => cs.id !== subId));
    setCustomers(prev => prev.map(c => c.id === customerId ? { ...c, subscriptionId: undefined } : c));
  };


  const renderAdminView = () => {
    switch (currentView) {
      case 'dashboard':
        return <Dashboard 
                lowStockProducts={lowStockProducts}
                appointments={appointments}
                orders={orders}
                customers={customers}
                servicePackages={servicePackages}
               />;
      case 'clients':
        return <CustomersPage 
                  customers={customers}
                  vehicles={vehicles}
                  onAddCustomer={handleAddCustomer}
                  onUpdateCustomer={handleUpdateCustomer}
                  onDeleteCustomer={handleDeleteCustomer}
                  onAddVehicle={handleAddVehicle}
                  onUpdateVehicle={handleUpdateVehicle}
                  onDeleteVehicle={handleDeleteVehicle}
                />;
      case 'appointments':
        return <AppointmentsPage 
                  appointments={appointments}
                  orders={orders}
                  customers={customers}
                  vehicles={vehicles}
                  servicePackages={servicePackages}
                  addonServices={addonServices}
                  onCreateOrder={handleCreateOrderFromAppointment} 
                  onAddAppointment={handleAddAppointment}
                  onAIScheduleSuggest={handleAIScheduleSuggestion}
                />;
      case 'orders':
        return <OrdersPage
                  orders={orders}
                  products={products}
                  appointments={appointments}
                  customers={customers}
                  vehicles={vehicles}
                  servicePackages={servicePackages}
                  addonServices={addonServices}
                  onUpdateStatus={handleUpdateOrderStatus}
                  onUpdateProductQuantity={handleUpdateOrderProductQuantity}
               />;
      case 'stock':
        return (
          <StockPage
            products={products}
            movements={movements}
            onAddProduct={handleAddProduct}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onAddMovement={handleAddMovement}
            onAIStockAnalysis={handleAIStockAnalysis}
          />
        );
      case 'services':
        return (
          <ServicePackagesPage
            packages={servicePackages}
            products={products}
            onAddPackage={handleAddServicePackage}
            onUpdatePackage={handleUpdateServicePackage}
            onDeletePackage={handleDeleteServicePackage}
            calculateCostPrice={(pkgProds) => calculateCostPrice(pkgProds, products)}
          />
        );
      case 'subscriptions':
        return (
          <SubscriptionPlansPage
            plans={subscriptionPlans}
            servicePackages={servicePackages}
            onAddPlan={handleAddSubscriptionPlan}
            onUpdatePlan={handleUpdateSubscriptionPlan}
            onDeletePlan={handleDeleteSubscriptionPlan}
          />
        );
      case 'finance':
        const finalizedOrders = orders.filter(o => o.status === OrderStatus.FINALIZADO);
        const enrichedOrders = finalizedOrders.map(order => {
          const appointment = appointments.find(a => a.id === order.appointmentId);
          const customer = customers.find(c => c.id === appointment?.customerId);
          const servicePackage = servicePackages.find(s => s.id === appointment?.servicePackageId);
          return {
            ...order,
            customerName: customer?.name || 'Desconhecido',
            serviceName: servicePackage?.name || 'Desconhecido',
          }
        });
        return <FinancePage 
                orders={enrichedOrders} 
                expenses={expenses}
                onAddExpense={handleAddExpense}
                expenseCategories={expenseCategories}
                paymentMethods={paymentMethods}
                financeSubView={financeSubView}
                servicePackages={servicePackages}
                products={products}
               />;
      case 'settings':
        return <SettingsPage 
                  settings={taxSettings}
                  onUpdateSettings={handleUpdateTaxSettings}
                  expenseCategories={expenseCategories}
                  paymentMethods={paymentMethods}
                  addonServices={addonServices}
                  onAddExpenseCategory={handleAddExpenseCategory}
                  onUpdateExpenseCategory={handleUpdateExpenseCategory}
                  onDeleteExpenseCategory={handleDeleteExpenseCategory}
                  onAddPaymentMethod={handleAddPaymentMethod}
                  onUpdatePaymentMethod={handleUpdatePaymentMethod}
                  onDeletePaymentMethod={handleDeletePaymentMethod}
                  onAddAddonService={handleAddAddonService}
                  onUpdateAddonService={handleUpdateAddonService}
                  onDeleteAddonService={handleDeleteAddonService}
                />;
      default:
        return <div className="p-8"><h1 className="text-3xl font-bold text-carbon-yellow">Em Breve</h1><p className="text-zinc-600 dark:text-carbon-white/70 mt-2">Esta funcionalidade está em desenvolvimento.</p></div>;
    }
  };


  const renderContent = () => {
    if (!loggedInUser) {
        return <LoginPage onLogin={handleLogin} theme={theme} toggleTheme={toggleTheme}/>;
    }

    if (loggedInUser.role === UserRole.OWNER) {
      return (
        <div className="flex h-screen bg-zinc-50 dark:bg-carbon-black font-sans">
          <Sidebar currentView={currentView} setCurrentView={handleViewChange} user={loggedInUser} onLogout={handleLogout} />
          <div className="flex-1 flex flex-col overflow-hidden">
            <Header theme={theme} toggleTheme={toggleTheme} />
            <main className="flex-1 overflow-x-hidden overflow-y-auto bg-white dark:bg-carbon-gray-dark p-6 md:p-8">
              {renderAdminView()}
            </main>
          </div>
        </div>
      );
    }
  
    if (loggedInUser.role === UserRole.CUSTOMER) {
      const clientCustomer = customers.find(c => c.id === loggedInUser.id);
      if (!clientCustomer) {
        return <div className="p-8 text-red-500">Erro: Cliente logado não encontrado. <button onClick={handleLogout}>Voltar</button></div>;
      }
  
      const clientVehicles = vehicles.filter(v => v.customerId === loggedInUser.id);
      const clientAppointments = appointments.filter(a => a.customerId === loggedInUser.id);
      const clientAppointmentIds = new Set(clientAppointments.map(a => a.id));
      const clientOrders = orders.filter(o => clientAppointmentIds.has(o.appointmentId));
      
      const handleAddAppointmentForClient = (appointmentData: Omit<Appointment, 'id' | 'createdAt' | 'customerId'>) => {
        if (!loggedInUser || !loggedInUser.id) return;
        handleAddAppointment({ ...appointmentData, customerId: loggedInUser.id });
      };

      const customerSub = clientCustomer.subscriptionId ? customerSubscriptions.find(cs => cs.id === clientCustomer.subscriptionId) : undefined;
  
      return (
        <ClientPortal
          theme={theme}
          toggleTheme={toggleTheme}
          customer={clientCustomer}
          vehicles={clientVehicles}
          appointments={clientAppointments}
          orders={clientOrders}
          servicePackages={servicePackages}
          addonServices={addonServices}
          onAddAppointment={handleAddAppointmentForClient}
          onAddVehicle={(data) => handleAddVehicle({ ...data, customerId: loggedInUser.id! })}
          onUpdateVehicle={handleUpdateVehicle}
          onDeleteVehicle={handleDeleteVehicle}
          onPayForOrder={handlePayForOrder}
          onLogout={handleLogout}
          subscriptionPlans={subscriptionPlans}
          customerSubscription={customerSub}
          onSubscribe={handleSubscribeCustomer}
          onUnsubscribe={handleUnsubscribeCustomer}
          onAIQuoteRequest={handleAIQuoteRequest}
          onAIScheduleSuggest={handleAIScheduleSuggestion}
        />
      );
    }

    return null;
  }

  return <>{renderContent()}</>;
};

export default App;
