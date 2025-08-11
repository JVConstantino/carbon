export enum UserRole {
  OWNER = 'OWNER',
  EMPLOYEE = 'EMPLOYEE',
  CUSTOMER = 'CUSTOMER'
}

export enum MovementType {
  ENTRADA = 'ENTRADA', // Entrada (ex: compra)
  SAIDA = 'SAIDA'    // Saída (ex: consumo, ajuste)
}

export enum OrderStatus {
  AGUARDANDO = 'Aguardando',
  EM_ANDAMENTO = 'Em Andamento',
  FINALIZADO = 'Finalizado',
  CANCELADO = 'Cancelado'
}

export enum VehicleType {
  SEDAN = 'Sedan',
  HATCH = 'Hatch',
  SUV = 'SUV',
  PICKUP = 'Caminhonete',
  MOTORCYCLE = 'Moto',
  VAN = 'Van',
  COUPE = 'Coupé',
  OTHER = 'Outro'
}

export interface ExpenseCategory {
  id: string;
  name: string;
}

export enum PaymentMethodType {
  CASH = 'Dinheiro',
  PIX = 'PIX',
  DEBIT_CARD = 'Cartão de Débito',
  CREDIT_CARD = 'Cartão de Crédito',
}

export interface PaymentMethod {
  id: string;
  name: string;
  type: PaymentMethodType;
  details?: string; // e.g., last 4 digits '**** 1234' or bank name
}


export interface Customer {
  id: string;
  name: string;
  cpf?: string;
  email: string;
  password?: string;
  phone: string;
  cep?: string;
  street?: string;
  number?: string;
  neighborhood?: string;
  city?: string;
  state?: string;
  needsPickupAndDelivery?: boolean;
  chargePickupAndDeliveryFee?: boolean;
  pickupAndDeliveryFee?: number;
  createdAt: string;
  subscriptionId?: string; // ID for CustomerSubscription
}

export interface Vehicle {
  id: string;
  customerId: string;
  plate: string;
  brand: string;
  model: string;
  type: VehicleType;
  color: string;
  photoUrl?: string;
  notes: string;
  createdAt: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  category: string;
  photoUrl: string;
  unitType: string; // e.g., ml, g, unit
  costPrice: number;
  currentStock: number;
  minStock: number;
  createdAt: string;
}

export interface ProductMovement {
  id: string;
  productId: string;
  movementType: MovementType;
  quantity: number;
  costPerUnit: number;
  notes: string;
  createdAt: string;
  createdBy: string; // User's name or ID
}

export interface PackageProduct {
  productId: string;
  quantityNeeded: number;
}

export interface ServicePackage {
  id:string;
  name: string;
  description: string;
  durationMinutes: number;
  basePrice: number;
  costPrice: number; // Calculated automatically
  products: PackageProduct[];
  gallery: string[];
  createdAt: string;
}

export interface AddonService {
  id: string;
  name: string;
  description: string;
  price: number;
  durationMinutes: number;
}

export interface Appointment {
  id: string;
  scheduledAt: string;
  customerId: string;
  vehicleId: string;
  servicePackageId: string;
  addonIds: string[];
  notes: string;
  createdAt: string;
}

export interface OrderProduct {
  productId: string;
  quantityPlanned: number;
  quantityUsed: number;
  costPerUnit: number;
}

export type PaymentStatus = 'Pendente' | 'Pago';

export interface Order {
  id: string;
  appointmentId: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  totalAmount: number;
  costAmount: number; // Calculated from products used
  products: OrderProduct[];
  gallery?: string[];
  createdAt: string;
  updatedAt: string;
  appliedDiscount?: number;
}

export interface TaxSettings {
  cnpj: string;
  inscricaoMunicipal: string;
  regimeTributario: string;
  aliquotaIss: number;
}

export interface Expense {
  id: string;
  description: string;
  categoryId: string;
  paymentMethodId: string;
  amount: number;
  date: string; // ISO String
  createdAt: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  description: string;
  price: number;
  mainServicePackageId: string;
  servicesPerMonth: number;
  discountPercentage: number; // For other services/addons
  features: string[];
}

export interface CustomerSubscription {
  id: string;
  customerId: string;
  planId: string;
  startDate: string;
  nextRenewalDate: string;
  lastBenefitUsedDate: string | null;
}

export interface AIQuoteResponse {
  recommendedPackageId: string;
  justification: string;
}
