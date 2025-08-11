
import { Product, ProductMovement, MovementType, ServicePackage, Appointment, Order, OrderStatus, Customer, Vehicle, VehicleType, TaxSettings, Expense, ExpenseCategory, PaymentMethod, PaymentMethodType, AddonService, SubscriptionPlan, CustomerSubscription } from './types';

export const adminUser = {
  email: 'admin@carbonapp.io',
  password: 'adminpassword',
  name: 'Proprietário'
};

// --- CLIENTES BRASILEIROS ---
export const initialCustomers: Customer[] = [
  { id: 'cust_1', name: 'João da Silva', email: 'joao.silva@example.com', password: 'password123', phone: '11 98765-4321', cpf: '123.456.789-10', cep: '01311-000', street: 'Avenida Paulista', number: '1578', neighborhood: 'Bela Vista', city: 'São Paulo', state: 'SP', needsPickupAndDelivery: true, chargePickupAndDeliveryFee: true, pickupAndDeliveryFee: 35, createdAt: new Date(new Date().setMonth(new Date().getMonth() - 2)).toISOString(), subscriptionId: 'sub_1' },
  { id: 'cust_2', name: 'Maria Oliveira', email: 'maria.oliveira@example.com', password: 'password123', phone: '21 91234-5678', cpf: '111.222.333-44', cep: '22071-020', street: 'Avenida Atlântica', number: '1702', neighborhood: 'Copacabana', city: 'Rio de Janeiro', state: 'RJ', needsPickupAndDelivery: false, createdAt: new Date(new Date().setMonth(new Date().getMonth() - 3)).toISOString() },
  { id: 'cust_3', name: 'Pedro Santos', email: 'pedro.santos@example.com', password: 'password123', phone: '31 99999-8888', cpf: '555.666.777-88', cep: '30140-072', street: 'Rua da Bahia', number: '1000', neighborhood: 'Centro', city: 'Belo Horizonte', state: 'MG', createdAt: new Date(new Date().setDate(new Date().getDate() - 10)).toISOString() },
  { id: 'cust_4', name: 'Ana Souza', email: 'ana.souza@example.com', password: 'password123', phone: '41 98877-6655', cpf: '999.888.777-66', cep: '80420-090', street: 'Rua Comendador Araújo', number: '500', neighborhood: 'Centro', city: 'Curitiba', state: 'PR', createdAt: new Date(new Date().setDate(new Date().getDate() - 5)).toISOString() },
  { id: 'cust_5', name: 'Alice Pereira', email: 'alice@example.com', password: 'password123', phone: '11 98765-1122', cpf: '234.567.890-12', cep: '04538-133', street: 'Avenida Brigadeiro Faria Lima', number: '4500', neighborhood: 'Itaim Bibi', city: 'São Paulo', state: 'SP', createdAt: new Date().toISOString() },
];

// --- VEÍCULOS POPULARES NO BRASIL ---
export const initialVehicles: Vehicle[] = [
  { id: 'veh_1', customerId: 'cust_1', plate: 'RGE-2A33', brand: 'Volkswagen', model: 'Nivus', type: VehicleType.SUV, color: 'Preto', photoUrl: 'https://images.pexels.com/photos/16886479/pexels-photo-16886479/free-photo-of-preto-e-branco-s-o-paulo-vw-brasil.jpeg?auto=compress&cs=tinysrgb&w=400', notes: 'Cliente quer atenção especial nas rodas.', createdAt: new Date().toISOString() },
  { id: 'veh_2', customerId: 'cust_2', plate: 'LSM-8B21', brand: 'Hyundai', model: 'Creta', type: VehicleType.SUV, color: 'Branco', photoUrl: 'https://images.pexels.com/photos/12586737/pexels-photo-12586737.jpeg?auto=compress&cs=tinysrgb&w=400', notes: 'Remover manchas de seiva de árvore no teto.', createdAt: new Date().toISOString() },
  { id: 'veh_3', customerId: 'cust_3', plate: 'OWK-5C77', brand: 'Fiat', model: 'Toro', type: VehicleType.PICKUP, color: 'Vermelho', photoUrl: 'https://images.pexels.com/photos/14845017/pexels-photo-14845017.jpeg?auto=compress&cs=tinysrgb&w=400', notes: '', createdAt: new Date().toISOString() },
  { id: 'veh_4', customerId: 'cust_4', plate: 'NPL-1D99', brand: 'Chevrolet', model: 'Onix', type: VehicleType.HATCH, color: 'Prata', photoUrl: 'https://images.pexels.com/photos/15447231/pexels-photo-15447231/free-photo-of-chevrolet-onix-plus-premier.jpeg?auto=compress&cs=tinysrgb&w=400', notes: 'Foco na limpeza interna.', createdAt: new Date().toISOString() },
  { id: 'veh_5', customerId: 'cust_5', plate: 'QTP-8G45', brand: 'BMW', model: 'Série 3', type: VehicleType.SEDAN, color: 'Azul', photoUrl: 'https://images.pexels.com/photos/17234433/pexels-photo-17234433/free-photo-of-sedan-carro-veiculo-automotivo.jpeg?auto=compress&cs=tinysrgb&w=400', notes: 'Verificar pequeno risco na porta do motorista.', createdAt: new Date().toISOString() },
];

// --- PRODUTOS EM PORTUGUÊS ---
export const initialProducts: Product[] = [
  {
    id: 'prod_1',
    name: 'Vitrificador Grafeno (50ml)',
    description: 'Revestimento cerâmico com infusão de grafeno para proteção de até 3 anos.',
    category: 'Vitrificadores',
    photoUrl: 'https://picsum.photos/seed/vitrificador/400/400',
    unitType: 'ml',
    costPrice: 5.80, // 290.00 / 50ml
    currentStock: 100, // 2 frascos
    minStock: 25, // meio frasco
    createdAt: new Date('2023-10-01T09:00:00Z').toISOString(),
  },
  {
    id: 'prod_2',
    name: 'Cera Premium de Carnaúba (200g)',
    description: 'Cera de carnaúba tipo 1 para brilho profundo e úmido.',
    category: 'Ceras',
    photoUrl: 'https://picsum.photos/seed/cera/400/400',
    unitType: 'g',
    costPrice: 0.45, // 90.00 / 200g
    currentStock: 400, // 2 potes
    minStock: 100, // meio pote
    createdAt: new Date('2023-10-02T10:00:00Z').toISOString(),
  },
  {
    id: 'prod_3',
    name: 'Limpador Multiuso (APC) (5L)',
    description: 'Limpador versátil para interiores e exteriores (diluição 1:10).',
    category: 'Limpadores',
    photoUrl: 'https://picsum.photos/seed/apc/400/400',
    unitType: 'ml',
    costPrice: 0.015, // 75.00 / 5000ml (5L)
    currentStock: 8000,
    minStock: 2000,
    createdAt: new Date('2023-09-15T14:30:00Z').toISOString(),
  },
  {
    id: 'prod_4',
    name: 'Toalha de Microfibra 60x40cm',
    description: 'Toalha de alta gramatura para secagem e remoção de produtos.',
    category: 'Acessórios',
    photoUrl: 'https://picsum.photos/seed/toalha/400/400',
    unitType: 'un',
    costPrice: 15.00,
    currentStock: 30,
    minStock: 20,
    createdAt: new Date('2023-09-20T11:00:00Z').toISOString(),
  },
  {
    id: 'prod_5',
    name: 'Hidratante de Couro (500ml)',
    description: 'Hidrata e protege superfícies de couro, evitando ressecamento.',
    category: 'Hidratantes',
    photoUrl: 'https://picsum.photos/seed/couro/400/400',
    unitType: 'ml',
    costPrice: 0.12, // 60.00 / 500ml
    currentStock: 1000,
    minStock: 250,
    createdAt: new Date('2023-09-21T10:00:00Z').toISOString(),
  },
];

// --- MOVIMENTAÇÕES INICIAIS ---
export const initialMovements: ProductMovement[] = [
  { id: 'mov_1', productId: 'prod_1', movementType: MovementType.ENTRADA, quantity: 100, costPerUnit: 5.80, notes: 'Pedido inicial fornecedor Detalhe Pro.', createdAt: new Date('2023-10-01T09:00:00Z').toISOString(), createdBy: 'Admin' },
  { id: 'mov_2', productId: 'prod_3', movementType: MovementType.ENTRADA, quantity: 10000, costPerUnit: 0.015, notes: 'Compra de galao 5L APC.', createdAt: new Date('2023-09-15T14:30:00Z').toISOString(), createdBy: 'Admin' },
];

// --- PACOTES DE SERVIÇO EM PORTUGUÊS ---
export const initialServicePackages: ServicePackage[] = [
  {
    id: 'pkg_1',
    name: 'Lavagem Técnica Detalhada',
    description: 'Lavagem externa minuciosa com luva de microfibra, shampoo neutro, secagem com toalhas especiais e cera líquida de proteção.',
    durationMinutes: 90,
    basePrice: 180.00,
    costPrice: 20.25, // Calculado: (200*0.015) + (25*0.45) + (1*15.00*0.2) = 3 + 11.25 + 6 = 20.25
    products: [
      { productId: 'prod_3', quantityNeeded: 200 }, // APC
      { productId: 'prod_2', quantityNeeded: 25 }, // Cera
      { productId: 'prod_4', quantityNeeded: 2 }, // Toalhas, mas vamos assumir um custo parcial
    ],
    gallery: [
      'https://images.pexels.com/photos/3807659/pexels-photo-3807659.jpeg?auto=compress&cs=tinysrgb&w=600',
      'https://images.pexels.com/photos/2127733/pexels-photo-2127733.jpeg?auto=compress&cs=tinysrgb&w=600',
    ],
    createdAt: new Date('2023-11-01T10:00:00Z').toISOString(),
  },
  {
    id: 'pkg_2',
    name: 'Higienização Interna Completa',
    description: 'Limpeza detalhada de estofados, carpetes, painel e teto. Remove sujeiras profundas, manchas e odores.',
    durationMinutes: 240,
    basePrice: 350.00,
    costPrice: 27.00, // (500 * 0.015) + (100 * 0.12) + (1 * 15 * 0.5) = 7.5 + 12 + 7.5 = 27
    products: [
      { productId: 'prod_3', quantityNeeded: 500 }, // APC
      { productId: 'prod_5', quantityNeeded: 100 }, // Hidratante
      { productId: 'prod_4', quantityNeeded: 3 }, // Toalhas
    ],
    gallery: [
        'https://images.pexels.com/photos/100653/pexels-photo-100653.jpeg?auto=compress&cs=tinysrgb&w=600',
        'https://images.pexels.com/photos/709143/pexels-photo-709143.jpeg?auto=compress&cs=tinysrgb&w=600',
    ],
    createdAt: new Date('2023-11-02T11:00:00Z').toISOString(),
  },
  {
    id: 'pkg_3',
    name: 'Polimento Técnico e Proteção',
    description: 'Processo de polimento em múltiplas etapas para remover redemoinhos e riscos, revelando um brilho intenso. Finalizado com selante sintético.',
    durationMinutes: 480, // 8 horas
    basePrice: 750.00,
    costPrice: 87.0, // (300*0.015) + (50 * 0.45) + (4 * 15) = 4.5 + 22.5 + 60 = 87
    products: [
      { productId: 'prod_3', quantityNeeded: 300 }, // APC
      { productId: 'prod_2', quantityNeeded: 50 }, // Cera/Selante
      { productId: 'prod_4', quantityNeeded: 4 }, // Toalhas
    ],
    gallery: [],
    createdAt: new Date('2023-11-03T12:00:00Z').toISOString(),
  },
  {
    id: 'pkg_4',
    name: 'Vitrificação de Pintura (1 Ano)',
    description: 'Proteção cerâmica avançada que oferece brilho espelhado, repelência à água e proteção contra raios UV e contaminantes por até 1 ano.',
    durationMinutes: 600, // 10 horas
    basePrice: 1200.00,
    costPrice: 223.5, // (30 * 5.80) + (300 * 0.015) + (3 * 15) = 174 + 4.5 + 45 = 223.5
    products: [
      { productId: 'prod_1', quantityNeeded: 30 },
      { productId: 'prod_3', quantityNeeded: 300 },
      { productId: 'prod_4', quantityNeeded: 5 },
    ],
    gallery: [
        'https://images.pexels.com/photos/951318/pexels-photo-951318.jpeg?auto=compress&cs=tinysrgb&w=600',
        'https://images.pexels.com/photos/1707820/pexels-photo-1707820.jpeg?auto=compress&cs=tinysrgb&w=600',
    ],
    createdAt: new Date('2023-11-05T11:00:00Z').toISOString(),
  }
];

// --- SERVIÇOS ADICIONAIS ---
export const initialAddonServices: AddonService[] = [
    { id: 'addon_1', name: 'Polimento de Faróis', description: 'Restaura a claridade e aparência de novo dos faróis amarelados.', price: 120, durationMinutes: 45 },
    { id: 'addon_2', name: 'Higienização com Ozônio', description: 'Remove odores, fungos e bactérias do interior do veículo.', price: 90, durationMinutes: 60 },
    { id: 'addon_3', name: 'Restauração de Plásticos', description: 'Revitaliza plásticos externos, devolvendo a cor e protegendo contra raios UV.', price: 150, durationMinutes: 90 },
    { id: 'addon_4', name: 'Limpeza e Hidratação de Couro', description: 'Tratamento completo para bancos de couro, limpando e nutrindo o material.', price: 180, durationMinutes: 120 },
];

// --- AGENDAMENTOS E ORDENS PARA GERAR DADOS FINANCEIROS ---
const today = new Date();
const currentMonth = today.getMonth();
const currentYear = today.getFullYear();

export const initialAppointments: Appointment[] = [
    // --- Past Appointments that will become Orders ---
    { id: 'appt_1', scheduledAt: new Date(currentYear, currentMonth, 2, 10).toISOString(), customerId: 'cust_2', vehicleId: 'veh_2', servicePackageId: 'pkg_2', addonIds: ['addon_2'], notes: 'Cliente reclamou de cheiro de cigarro.', createdAt: new Date(currentYear, currentMonth, 1).toISOString() },
    { id: 'appt_2', scheduledAt: new Date(currentYear, currentMonth, 5, 14).toISOString(), customerId: 'cust_1', vehicleId: 'veh_1', servicePackageId: 'pkg_1', addonIds: [], notes: 'Cliente membro do clube, verificar benefício.', createdAt: new Date(currentYear, currentMonth, 2).toISOString() },
    { id: 'appt_3', scheduledAt: new Date(currentYear, currentMonth, 8, 9).toISOString(), customerId: 'cust_3', vehicleId: 'veh_3', servicePackageId: 'pkg_3', addonIds: [], notes: 'Remover riscos superficiais da caçamba.', createdAt: new Date(currentYear, currentMonth, 6).toISOString() },
    { id: 'appt_4', scheduledAt: new Date(currentYear, currentMonth, 12, 11).toISOString(), customerId: 'cust_4', vehicleId: 'veh_4', servicePackageId: 'pkg_1', addonIds: ['addon_1'], notes: 'Faróis estão bem amarelados.', createdAt: new Date(currentYear, currentMonth, 10).toISOString() },
    { id: 'appt_5', scheduledAt: new Date(currentYear, currentMonth, 15, 8).toISOString(), customerId: 'cust_1', vehicleId: 'veh_1', servicePackageId: 'pkg_4', addonIds: [], notes: 'Cliente deixou o carro e busca no fim do dia.', createdAt: new Date(currentYear, currentMonth, 14).toISOString() },
    
    // --- Appointments for Alice (to test client portal)
    { id: 'appt_alice_1', scheduledAt: new Date(currentYear, currentMonth, 11, 9).toISOString(), customerId: 'cust_5', vehicleId: 'veh_5', servicePackageId: 'pkg_1', addonIds: [], notes: 'Lavagem simples.', createdAt: new Date(currentYear, currentMonth, 10).toISOString() },
    { id: 'appt_alice_2', scheduledAt: new Date(currentYear, currentMonth, 4, 9).toISOString(), customerId: 'cust_5', vehicleId: 'veh_5', servicePackageId: 'pkg_4', addonIds: ['addon_3'], notes: 'Caprichar na vitrificação.', createdAt: new Date(currentYear, currentMonth, 1).toISOString() },


    // --- Future Appointments ---
    { id: 'appt_6', scheduledAt: new Date(new Date().setDate(today.getDate() + 1)).toISOString(), customerId: 'cust_2', vehicleId: 'veh_2', servicePackageId: 'pkg_1', addonIds: [], notes: 'Cliente vai aguardar no local.', createdAt: new Date().toISOString() },
    { id: 'appt_7', scheduledAt: new Date(new Date().setDate(today.getDate() + 3)).toISOString(), customerId: 'cust_5', vehicleId: 'veh_5', servicePackageId: 'pkg_2', addonIds: ['addon_4'], notes: 'Bancos de couro precisam de atenção.', createdAt: new Date().toISOString() },
];

export const initialOrders: Order[] = [
    { id: 'order_1', appointmentId: 'appt_1', status: OrderStatus.FINALIZADO, paymentStatus: 'Pago', totalAmount: 440.00, costAmount: 27.00, products: [ { productId: 'prod_3', quantityPlanned: 500, quantityUsed: 480, costPerUnit: 0.015 }, { productId: 'prod_5', quantityPlanned: 100, quantityUsed: 100, costPerUnit: 0.12 } ], createdAt: new Date(currentYear, currentMonth, 2).toISOString(), updatedAt: new Date(currentYear, currentMonth, 2, 16).toISOString(), gallery: ['https://images.pexels.com/photos/1957155/pexels-photo-1957155.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/709143/pexels-photo-709143.jpeg?auto=compress&cs=tinysrgb&w=800'] },
    { id: 'order_2', appointmentId: 'appt_2', status: OrderStatus.FINALIZADO, paymentStatus: 'Pago', totalAmount: 0.00, appliedDiscount: 180.00, costAmount: 20.25, products: [ { productId: 'prod_3', quantityPlanned: 200, quantityUsed: 200, costPerUnit: 0.015 }, { productId: 'prod_2', quantityPlanned: 25, quantityUsed: 25, costPerUnit: 0.45 } ], createdAt: new Date(currentYear, currentMonth, 5).toISOString(), updatedAt: new Date(currentYear, currentMonth, 5, 18).toISOString() },
    { id: 'order_3', appointmentId: 'appt_3', status: OrderStatus.FINALIZADO, paymentStatus: 'Pendente', totalAmount: 750.00, costAmount: 87.00, products: [ { productId: 'prod_3', quantityPlanned: 300, quantityUsed: 300, costPerUnit: 0.015 }, { productId: 'prod_2', quantityPlanned: 50, quantityUsed: 50, costPerUnit: 0.45 } ], createdAt: new Date(currentYear, currentMonth, 8).toISOString(), updatedAt: new Date(currentYear, currentMonth, 9, 10).toISOString() },
    { id: 'order_4', appointmentId: 'appt_4', status: OrderStatus.FINALIZADO, paymentStatus: 'Pago', totalAmount: 300.00, costAmount: 20.25, products: [ { productId: 'prod_3', quantityPlanned: 200, quantityUsed: 190, costPerUnit: 0.015 }, { productId: 'prod_2', quantityPlanned: 25, quantityUsed: 25, costPerUnit: 0.45 } ], createdAt: new Date(currentYear, currentMonth, 12).toISOString(), updatedAt: new Date(currentYear, currentMonth, 12, 15).toISOString() },
    { id: 'order_5', appointmentId: 'appt_5', status: OrderStatus.EM_ANDAMENTO, paymentStatus: 'Pendente', totalAmount: 1080, appliedDiscount: 120, costAmount: 0, products: [ { productId: 'prod_1', quantityPlanned: 30, quantityUsed: 0, costPerUnit: 5.80 }, { productId: 'prod_3', quantityPlanned: 300, quantityUsed: 0, costPerUnit: 0.015 } ], createdAt: new Date(currentYear, currentMonth, 15).toISOString(), updatedAt: new Date(currentYear, currentMonth, 16, 17).toISOString() },
    // --- Orders for Alice (to test client portal) ---
    { id: 'order_alice_1', appointmentId: 'appt_alice_1', status: OrderStatus.FINALIZADO, paymentStatus: 'Pendente', totalAmount: 180.00, costAmount: 20.25, products: [ { productId: 'prod_3', quantityPlanned: 200, quantityUsed: 200, costPerUnit: 0.015 }, { productId: 'prod_2', quantityPlanned: 25, quantityUsed: 25, costPerUnit: 0.45 } ], createdAt: new Date(currentYear, currentMonth, 11).toISOString(), updatedAt: new Date(currentYear, currentMonth, 11, 15).toISOString() },
    { id: 'order_alice_2', appointmentId: 'appt_alice_2', status: OrderStatus.FINALIZADO, paymentStatus: 'Pago', totalAmount: 1350.00, costAmount: 223.50, products: [ { productId: 'prod_1', quantityPlanned: 30, quantityUsed: 30, costPerUnit: 5.80 }, { productId: 'prod_3', quantityPlanned: 300, quantityUsed: 280, costPerUnit: 0.015 } ], createdAt: new Date(currentYear, currentMonth, 4).toISOString(), updatedAt: new Date(currentYear, currentMonth, 5, 18).toISOString(), gallery: ['https://images.pexels.com/photos/909907/pexels-photo-909907.jpeg?auto=compress&cs=tinysrgb&w=800', 'https://images.pexels.com/photos/1592384/pexels-photo-1592384.jpeg?auto=compress&cs=tinysrgb&w=800'] },
];

export const initialTaxSettings: TaxSettings = {
  cnpj: '12.345.678/0001-99',
  inscricaoMunicipal: '9876543-2',
  regimeTributario: 'Simples Nacional',
  aliquotaIss: 5.0,
};

export const initialExpenseCategories: ExpenseCategory[] = [
  { id: 'cat_1', name: 'Aluguel' },
  { id: 'cat_2', name: 'Salários e Encargos' },
  { id: 'cat_3', name: 'Contas (Água, Luz, Internet)' },
  { id: 'cat_4', name: 'Compra de Produtos' },
  { id: 'cat_5', name: 'Marketing e Publicidade' },
  { id: 'cat_6', name: 'Impostos e Taxas' },
  { id: 'cat_7', name: 'Manutenção de Equipamentos' },
  { id: 'cat_8', name: 'Outros' },
];

export const initialPaymentMethods: PaymentMethod[] = [
    { id: 'pm_1', name: 'Dinheiro (Caixa)', type: PaymentMethodType.CASH },
    { id: 'pm_2', name: 'PIX (Chave CNPJ)', type: PaymentMethodType.PIX },
    { id: 'pm_3', name: 'Inter Débito', type: PaymentMethodType.DEBIT_CARD, details: '**** 5678' },
    { id: 'pm_4', name: 'Nubank Crédito', type: PaymentMethodType.CREDIT_CARD, details: '**** 1234' },
];


export const initialExpenses: Expense[] = [
  { id: 'exp_1', description: 'Aluguel do galpão', categoryId: 'cat_1', paymentMethodId: 'pm_2', amount: 2500.00, date: new Date(currentYear, currentMonth, 5).toISOString(), createdAt: new Date(currentYear, currentMonth, 5).toISOString() },
  { id: 'exp_2', description: 'Conta de energia elétrica', categoryId: 'cat_3', paymentMethodId: 'pm_3', amount: 380.50, date: new Date(currentYear, currentMonth, 10).toISOString(), createdAt: new Date(currentYear, currentMonth, 10).toISOString() },
  { id: 'exp_3', description: 'Compra de produtos Vonixx', categoryId: 'cat_4', paymentMethodId: 'pm_4', amount: 850.00, date: new Date(currentYear, currentMonth, 3).toISOString(), createdAt: new Date(currentYear, currentMonth, 3).toISOString() },
  { id: 'exp_4', description: 'Impulsionamento Instagram', categoryId: 'cat_5', paymentMethodId: 'pm_4', amount: 200.00, date: new Date(currentYear, currentMonth, 8).toISOString(), createdAt: new Date(currentYear, currentMonth, 8).toISOString() },
  { id: 'exp_5', description: 'Internet Fibra', categoryId: 'cat_3', paymentMethodId: 'pm_3', amount: 120.00, date: new Date(currentYear, currentMonth, 12).toISOString(), createdAt: new Date(currentYear, currentMonth, 12).toISOString() },
];


// --- ASSINATURAS ---
export const initialSubscriptionPlans: SubscriptionPlan[] = [
  {
    id: 'plan_1',
    name: 'Clube Carbon',
    description: 'O plano essencial para quem ama seu carro sempre limpo. Ideal para manutenção semanal ou quinzenal.',
    price: 150,
    mainServicePackageId: 'pkg_1', // Lavagem Técnica
    servicesPerMonth: 1,
    discountPercentage: 10,
    features: [
      '1 Lavagem Técnica por mês',
      '10% de desconto em qualquer outro serviço',
      'Agendamento prioritário',
      'Check-up de fluidos gratuito'
    ]
  },
  {
    id: 'plan_2',
    name: 'Clube Grafeno Premium',
    description: 'O pacote definitivo para entusiastas. Proteção e cuidado máximo para seu veículo, com benefícios exclusivos.',
    price: 350,
    mainServicePackageId: 'pkg_2', // Higienização Interna
    servicesPerMonth: 1,
    discountPercentage: 20,
    features: [
      '1 Higienização Interna por mês',
      '20% de desconto em qualquer outro serviço',
      'Serviço de Leva e Traz gratuito (até 10km)',
      'Acesso a eventos exclusivos'
    ]
  }
];

const nextRenewal = new Date();
nextRenewal.setMonth(nextRenewal.getMonth() + 1);

export const initialCustomerSubscriptions: CustomerSubscription[] = [
    {
      id: 'sub_1',
      customerId: 'cust_1',
      planId: 'plan_1',
      startDate: new Date(new Date().setMonth(new Date().getMonth() - 1)).toISOString(),
      nextRenewalDate: nextRenewal.toISOString(),
      lastBenefitUsedDate: new Date(currentYear, currentMonth, 5).toISOString(), // Benefit used this month
    }
];