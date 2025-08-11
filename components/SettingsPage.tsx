
import React, { useState, useEffect } from 'react';
import { TaxSettings, ExpenseCategory, PaymentMethod, AddonService } from '../types';
import { Icon, SaveIcon, PlusIcon, EditIcon, TrashIcon } from './icons';
import { Modal } from './Modal';
import { ExpenseCategoryForm } from './ExpenseCategoryForm';
import { PaymentMethodForm } from './PaymentMethodForm';
import { AddonServiceForm } from './AddonServiceForm';

interface SettingsPageProps {
  settings: TaxSettings;
  onUpdateSettings: (settings: TaxSettings) => void;
  expenseCategories: ExpenseCategory[];
  paymentMethods: PaymentMethod[];
  addonServices: AddonService[];
  onAddExpenseCategory: (name: string) => void;
  onUpdateExpenseCategory: (category: ExpenseCategory) => void;
  onDeleteExpenseCategory: (id: string) => void;
  onAddPaymentMethod: (data: Omit<PaymentMethod, 'id'>) => void;
  onUpdatePaymentMethod: (method: PaymentMethod) => void;
  onDeletePaymentMethod: (id: string) => void;
  onAddAddonService: (data: Omit<AddonService, 'id'>) => void;
  onUpdateAddonService: (addon: AddonService) => void;
  onDeleteAddonService: (id: string) => void;
}

export const SettingsPage: React.FC<SettingsPageProps> = (props) => {
  const {
    settings, onUpdateSettings, expenseCategories, paymentMethods, addonServices,
    onAddExpenseCategory, onUpdateExpenseCategory, onDeleteExpenseCategory,
    onAddPaymentMethod, onUpdatePaymentMethod, onDeletePaymentMethod,
    onAddAddonService, onUpdateAddonService, onDeleteAddonService
  } = props;

  const [formData, setFormData] = useState<TaxSettings>(settings);

  // Modal State
  const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [isAddonModalOpen, setIsAddonModalOpen] = useState(false);
  const [categoryToEdit, setCategoryToEdit] = useState<ExpenseCategory | null>(null);
  const [paymentMethodToEdit, setPaymentMethodToEdit] = useState<PaymentMethod | null>(null);
  const [addonToEdit, setAddonToEdit] = useState<AddonService | null>(null);

  useEffect(() => {
    setFormData(settings);
  }, [settings]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'aliquotaIss' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateSettings(formData);
  };
  
  // Modal Open/Close Handlers
  const openNewCategoryModal = () => { setCategoryToEdit(null); setIsCategoryModalOpen(true); };
  const openEditCategoryModal = (cat: ExpenseCategory) => { setCategoryToEdit(cat); setIsCategoryModalOpen(true); };
  const openNewPaymentModal = () => { setPaymentMethodToEdit(null); setIsPaymentModalOpen(true); };
  const openEditPaymentModal = (pm: PaymentMethod) => { setPaymentMethodToEdit(pm); setIsPaymentModalOpen(true); };
  const openNewAddonModal = () => { setAddonToEdit(null); setIsAddonModalOpen(true); };
  const openEditAddonModal = (addon: AddonService) => { setAddonToEdit(addon); setIsAddonModalOpen(true); };
  
  const closeModals = () => {
    setIsCategoryModalOpen(false);
    setIsPaymentModalOpen(false);
    setIsAddonModalOpen(false);
    setCategoryToEdit(null);
    setPaymentMethodToEdit(null);
    setAddonToEdit(null);
  }
  
  const inputStyle = "mt-1 block w-full px-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg shadow-sm focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors";

  return (
    <div>
      <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">Configurações</h1>
      <p className="text-zinc-600 dark:text-carbon-white/70 mt-2">
        Gerencie as informações e preferências da sua empresa.
      </p>

      {/* --- ADD-ON SERVICES --- */}
      <div className="mt-8 max-w-4xl">
        <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Serviços Adicionais (Upsell)</h2>
            <button onClick={openNewAddonModal} className="flex items-center gap-1 px-3 py-1.5 bg-carbon-yellow text-carbon-black text-sm font-bold rounded-lg hover:bg-yellow-300 transition-colors">
              <Icon className="w-4 h-4"><PlusIcon /></Icon> Novo Adicional
            </button>
          </div>
          <div className="space-y-2">
            {addonServices.map(addon => (
              <div key={addon.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-100 dark:bg-carbon-gray-dark">
                 <div>
                  <p className="font-semibold">{addon.name} - <span className="text-green-500">R${addon.price.toFixed(2)}</span></p>
                  <p className="text-sm text-zinc-500 dark:text-carbon-white/60">{addon.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditAddonModal(addon)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors"><Icon className="w-5 h-5"><EditIcon /></Icon></button>
                  <button onClick={() => onDeleteAddonService(addon.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors"><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
                </div>
              </div>
            ))}
             {addonServices.length === 0 && <p className="text-center py-4 text-zinc-500 dark:text-carbon-white/60">Nenhum serviço adicional cadastrado.</p>}
          </div>
        </div>
      </div>
      
      {/* --- FINANCE CATEGORIES --- */}
      <div className="mt-6 max-w-4xl">
        <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Categorias de Despesa</h2>
            <button onClick={openNewCategoryModal} className="flex items-center gap-1 px-3 py-1.5 bg-carbon-yellow text-carbon-black text-sm font-bold rounded-lg hover:bg-yellow-300 transition-colors">
              <Icon className="w-4 h-4"><PlusIcon /></Icon> Nova Categoria
            </button>
          </div>
          <div className="space-y-2">
            {expenseCategories.map(cat => (
              <div key={cat.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-100 dark:bg-carbon-gray-dark">
                <p className="font-semibold">{cat.name}</p>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditCategoryModal(cat)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors"><Icon className="w-5 h-5"><EditIcon /></Icon></button>
                  <button onClick={() => onDeleteExpenseCategory(cat.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors"><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
                </div>
              </div>
            ))}
             {expenseCategories.length === 0 && <p className="text-center py-4 text-zinc-500 dark:text-carbon-white/60">Nenhuma categoria cadastrada.</p>}
          </div>
        </div>
      </div>
      
      {/* --- PAYMENT METHODS --- */}
      <div className="mt-6 max-w-4xl">
        <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Formas de Pagamento</h2>
            <button onClick={openNewPaymentModal} className="flex items-center gap-1 px-3 py-1.5 bg-carbon-yellow text-carbon-black text-sm font-bold rounded-lg hover:bg-yellow-300 transition-colors">
              <Icon className="w-4 h-4"><PlusIcon /></Icon> Nova Forma
            </button>
          </div>
          <div className="space-y-2">
            {paymentMethods.map(pm => (
              <div key={pm.id} className="flex items-center justify-between p-3 rounded-lg bg-zinc-100 dark:bg-carbon-gray-dark">
                <div>
                  <p className="font-semibold">{pm.name}</p>
                  <p className="text-sm text-zinc-500 dark:text-carbon-white/60">{pm.type}{pm.details && ` - ${pm.details}`}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => openEditPaymentModal(pm)} className="p-2 text-zinc-500 dark:text-carbon-white/70 hover:text-zinc-900 dark:hover:text-carbon-white transition-colors"><Icon className="w-5 h-5"><EditIcon /></Icon></button>
                  <button onClick={() => onDeletePaymentMethod(pm.id)} className="p-2 text-red-500/70 hover:text-red-500 transition-colors"><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
                </div>
              </div>
            ))}
            {paymentMethods.length === 0 && <p className="text-center py-4 text-zinc-500 dark:text-carbon-white/60">Nenhuma forma de pagamento cadastrada.</p>}
          </div>
        </div>
      </div>

      {/* --- TAX SETTINGS --- */}
      <form onSubmit={handleSubmit} className="mt-6 max-w-4xl">
        <div className="bg-white dark:bg-carbon-gray p-6 rounded-lg border border-zinc-200 dark:border-transparent">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Informações Fiscais</h2>
          <p className="text-sm text-zinc-500 dark:text-carbon-white/60 mb-6">Essas informações podem ser usadas para a emissão de notas fiscais.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label htmlFor="cnpj" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">CNPJ</label>
              <input type="text" name="cnpj" id="cnpj" value={formData.cnpj} onChange={handleChange} placeholder="00.000.000/0001-00" className={inputStyle}/>
            </div>
            <div>
              <label htmlFor="inscricaoMunicipal" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Inscrição Municipal</label>
              <input type="text" name="inscricaoMunicipal" id="inscricaoMunicipal" value={formData.inscricaoMunicipal} onChange={handleChange} className={inputStyle}/>
            </div>
            <div>
              <label htmlFor="regimeTributario" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Regime Tributário</label>
              <select name="regimeTributario" id="regimeTributario" value={formData.regimeTributario} onChange={handleChange} className={inputStyle}>
                <option>Simples Nacional</option>
                <option>Lucro Presumido</option>
                <option>Lucro Real</option>
              </select>
            </div>
            <div>
              <label htmlFor="aliquotaIss" className="block text-sm font-medium text-zinc-700 dark:text-carbon-white/80">Alíquota ISS (%)</label>
              <input type="number" step="0.01" name="aliquotaIss" id="aliquotaIss" value={formData.aliquotaIss} onChange={handleChange} placeholder="Ex: 5.0" className={inputStyle}/>
            </div>
          </div>
        </div>
        <div className="mt-6 flex justify-end">
          <button type="submit" className="flex items-center gap-2 px-6 py-2 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-transform duration-200">
            <Icon className="w-5 h-5"><SaveIcon /></Icon>
            <span>Salvar Config. Fiscais</span>
          </button>
        </div>
      </form>

      {/* --- MODALS --- */}
      <Modal isOpen={isCategoryModalOpen} onClose={closeModals} title={categoryToEdit ? 'Editar Categoria' : 'Nova Categoria'}>
        <ExpenseCategoryForm
          categoryToEdit={categoryToEdit}
          onClose={closeModals}
          onSubmit={(data) => {
            if('id' in data) { onUpdateExpenseCategory(data); } else { onAddExpenseCategory(data.name); }
            closeModals();
          }}
        />
      </Modal>
      <Modal isOpen={isPaymentModalOpen} onClose={closeModals} title={paymentMethodToEdit ? 'Editar Forma de Pagamento' : 'Nova Forma de Pagamento'}>
        <PaymentMethodForm
          methodToEdit={paymentMethodToEdit}
          onClose={closeModals}
          onSubmit={(data) => {
            if('id' in data) { onUpdatePaymentMethod(data); } else { onAddPaymentMethod(data); }
            closeModals();
          }}
        />
      </Modal>
       <Modal isOpen={isAddonModalOpen} onClose={closeModals} title={addonToEdit ? 'Editar Serviço Adicional' : 'Novo Serviço Adicional'}>
        <AddonServiceForm
          addonToEdit={addonToEdit}
          onClose={closeModals}
          onSubmit={(data) => {
            if('id' in data) { onUpdateAddonService(data); } else { onAddAddonService(data); }
            closeModals();
          }}
        />
      </Modal>

    </div>
  );
};
