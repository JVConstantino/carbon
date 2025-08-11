import React, { useState, useMemo } from 'react';
import { Product, ProductMovement, MovementType } from '../types';
import { Modal } from './Modal';
import { ProductForm } from './ProductForm';
import { MovementForm } from './MovementForm';
import { StockLevelBar } from './StockLevelBar';
import { Icon, PlusIcon, EditIcon, TrashIcon, SearchIcon, StockIcon } from './icons';
import { BrainCircuit } from 'lucide-react';

interface StockPageProps {
  products: Product[];
  movements: ProductMovement[];
  onAddProduct: (product: Omit<Product, 'id' | 'createdAt'>) => void;
  onUpdateProduct: (product: Product) => void;
  onDeleteProduct: (productId: string) => void;
  onAddMovement: (movement: Omit<ProductMovement, 'id' | 'createdAt' | 'createdBy'>) => void;
  onAIStockAnalysis: (product: Product) => Promise<{ prediction: string, email: string }>;
}

export const StockPage: React.FC<StockPageProps> = (props) => {
  const { products, movements, onAddProduct, onUpdateProduct, onDeleteProduct, onAddMovement, onAIStockAnalysis } = props;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedProductId, setSelectedProductId] = useState<string | null>(products[0]?.id || null);
  
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isMovementModalOpen, setIsMovementModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<Product | null>(null);

  const [aiAnalysis, setAiAnalysis] = useState<{ prediction: string, email: string} | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const filteredProducts = useMemo(() => 
    products.filter(p => p.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a,b) => a.name.localeCompare(b.name)),
    [products, searchTerm]
  );

  const selectedProduct = useMemo(() => 
    products.find(p => p.id === selectedProductId), 
    [products, selectedProductId]
  );

  const selectedProductMovements = useMemo(() => 
    movements.filter(m => m.productId === selectedProductId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
    [movements, selectedProductId]
  );
  
  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setAiAnalysis(null); // Reset AI analysis when changing product
    setIsAnalyzing(false);
  };

  const handleRunAIAnalysis = async () => {
    if (!selectedProduct) return;
    setIsAnalyzing(true);
    setAiAnalysis(null);
    try {
        const result = await onAIStockAnalysis(selectedProduct);
        setAiAnalysis(result);
    } catch(e) {
        console.error(e);
        alert(`Ocorreu um erro ao analisar com a IA. ${e instanceof Error ? e.message : ''}`);
    } finally {
        setIsAnalyzing(false);
    }
  };


  const openNewProductModal = () => {
    setProductToEdit(null);
    setIsProductModalOpen(true);
  };

  const openEditProductModal = () => {
    if (!selectedProduct) return;
    setProductToEdit(selectedProduct);
    setIsProductModalOpen(true);
  };
  
  const openMovementModal = () => {
    if (!selectedProduct) return;
    setIsMovementModalOpen(true);
  };

  const closeModals = () => {
    setIsProductModalOpen(false);
    setIsMovementModalOpen(false);
    setProductToEdit(null);
  };

  const handleDelete = () => {
    if (!selectedProduct) return;
    if (window.confirm(`Tem certeza que deseja excluir "${selectedProduct.name}"? Esta ação não pode ser desfeita.`)) {
      onDeleteProduct(selectedProduct.id);
      setSelectedProductId(null);
    }
  };

  const handleProductSubmit = (productData: Omit<Product, 'id' | 'createdAt'> | Product) => {
    if ('id' in productData) {
      onUpdateProduct(productData);
    } else {
      onAddProduct(productData);
    }
    closeModals();
  };
  
  const handleMovementSubmit = (movementData: Omit<ProductMovement, 'id'| 'createdAt' | 'createdBy'>) => {
    onAddMovement(movementData);
    closeModals();
  };

  return (
    <div className="h-full flex flex-col md:flex-row gap-6">
      <div className="w-full md:w-2/5 flex-shrink-0 bg-white dark:bg-carbon-gray p-4 rounded-xl flex flex-col border border-zinc-200 dark:border-transparent">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-bold text-zinc-900 dark:text-carbon-white">Produtos</h2>
          <button onClick={openNewProductModal} className="flex items-center gap-1 px-3 py-1.5 bg-carbon-yellow text-carbon-black text-sm font-bold rounded-lg hover:bg-yellow-300 transition-colors">
            <Icon className="w-4 h-4"><PlusIcon /></Icon>
            <span>Novo</span>
          </button>
        </div>
        <div className="relative mb-4">
          <Icon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400"><SearchIcon /></Icon>
          <input
            type="text"
            placeholder="Buscar produto..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 bg-zinc-100 dark:bg-carbon-gray-dark border border-zinc-200 dark:border-carbon-gray rounded-lg focus:border-carbon-yellow focus:ring-1 focus:ring-carbon-yellow transition-colors"
          />
        </div>
        <div className="flex-grow overflow-y-auto -mr-2 pr-2">
          <div className="grid grid-cols-2 gap-3">
            {filteredProducts.map(product => (
              <button
                key={product.id}
                onClick={() => handleSelectProduct(product.id)}
                className={`relative aspect-square w-full bg-zinc-900 rounded-lg overflow-hidden group transition-all duration-300 focus:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 focus-visible:ring-offset-carbon-gray-dark focus-visible:ring-carbon-yellow
                            ${selectedProductId === product.id ? 'ring-4 ring-offset-2 ring-offset-carbon-gray-dark ring-carbon-yellow' : 'ring-1 ring-black/20 dark:ring-white/10'}`}
              >
                <img 
                    src={product.photoUrl || `https://picsum.photos/seed/${product.id}/400`}
                    alt={product.name} 
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/50 to-transparent" />
                <div className="absolute inset-0 p-3 flex flex-col justify-end">
                    <h3 className="font-bold text-white text-base leading-tight drop-shadow-md">{product.name}</h3>
                    <div className="mt-2 space-y-1">
                        <p className="text-xs font-semibold text-white">
                            {product.currentStock}
                            <span className="font-normal text-white/70"> {product.unitType}</span>
                        </p>
                        <StockLevelBar currentStock={product.currentStock} minStock={product.minStock} />
                    </div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full md:w-3/5">
        {selectedProduct ? (
          <div className="h-full bg-white dark:bg-carbon-gray p-6 rounded-xl flex flex-col border border-zinc-200 dark:border-transparent">
            <header className="pb-4 border-b border-zinc-200 dark:border-carbon-gray-light">
               <div className="flex justify-between items-start gap-4">
                  <div>
                    <p className="text-sm font-semibold text-carbon-yellow">{selectedProduct.category}</p>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-carbon-white">{selectedProduct.name}</h1>
                    <p className="text-zinc-600 dark:text-carbon-white/70 mt-1">Custo unitário: R${selectedProduct.costPrice.toFixed(2)} / {selectedProduct.unitType}</p>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button onClick={openMovementModal} title="Adicionar Movimentação" className="p-2 bg-zinc-200 dark:bg-carbon-gray-light rounded-lg hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors"><Icon className="w-5 h-5"><PlusIcon /></Icon></button>
                    <button onClick={openEditProductModal} title="Editar Produto" className="p-2 bg-zinc-200 dark:bg-carbon-gray-light rounded-lg hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors"><Icon className="w-5 h-5"><EditIcon /></Icon></button>
                    <button onClick={handleDelete} title="Deletar Produto" className="p-2 bg-red-500/20 text-red-500 rounded-lg hover:bg-red-500/30 transition-colors"><Icon className="w-5 h-5"><TrashIcon /></Icon></button>
                  </div>
              </div>
               <div className="mt-4">
                  <p className="text-sm font-medium text-zinc-600 dark:text-carbon-white/70 mb-1">Nível de Estoque: {selectedProduct.currentStock} / {selectedProduct.minStock} {selectedProduct.unitType}</p>
                  <StockLevelBar currentStock={selectedProduct.currentStock} minStock={selectedProduct.minStock} />
              </div>
            </header>
            <div className="mt-4 flex-grow overflow-y-auto space-y-6">
              <div className="bg-zinc-100 dark:bg-carbon-gray-dark p-4 rounded-lg">
                  <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white mb-2 flex items-center gap-2"><BrainCircuit className="w-5 h-5 text-carbon-yellow" /> Análise Preditiva com IA</h3>
                  {isAnalyzing ? (
                      <div className="flex items-center justify-center py-8">
                          <div className="w-8 h-8 border-4 border-carbon-yellow border-t-transparent rounded-full animate-spin"></div>
                          <p className="ml-4 font-semibold">Analisando dados...</p>
                      </div>
                  ) : aiAnalysis ? (
                      <div className="space-y-4 animate-fade-in">
                          <div>
                              <p className="font-bold text-zinc-800 dark:text-carbon-white">Previsão de Estoque:</p>
                              <p className="text-green-500 font-semibold">{aiAnalysis.prediction}</p>
                          </div>
                          <div>
                              <p className="font-bold text-zinc-800 dark:text-carbon-white">Rascunho de E-mail para Fornecedor:</p>
                              <pre className="mt-1 bg-white dark:bg-carbon-gray-light p-3 rounded-md text-sm whitespace-pre-wrap font-sans">{aiAnalysis.email}</pre>
                          </div>
                          <button onClick={handleRunAIAnalysis} className="text-sm font-semibold text-blue-500 hover:underline">Analisar novamente</button>
                      </div>
                  ) : (
                      <div className="text-center py-4">
                          <p className="text-sm text-zinc-600 dark:text-carbon-white/70">Clique abaixo para usar a IA e prever quando o estoque irá acabar com base no histórico de consumo.</p>
                          <button onClick={handleRunAIAnalysis} className="mt-3 px-4 py-2 bg-carbon-yellow text-carbon-black text-sm font-bold rounded-lg hover:bg-yellow-300 transition-colors">Analisar com IA</button>
                      </div>
                  )}
              </div>
              <div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-carbon-white mb-3">Histórico de Movimentações</h3>
                <div className="space-y-2">
                  {selectedProductMovements.length > 0 ? selectedProductMovements.map(mov => (
                    <div key={mov.id} className={`flex items-center justify-between p-3 rounded-lg ${mov.movementType === MovementType.ENTRADA ? 'bg-green-500/10' : 'bg-red-500/10'}`}>
                      <div>
                        <p className={`font-semibold ${mov.movementType === MovementType.ENTRADA ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                          {mov.movementType === MovementType.ENTRADA ? '+' : '-'}{mov.quantity} {selectedProduct.unitType}
                        </p>
                        <p className="text-sm text-zinc-600 dark:text-carbon-white/70">{mov.notes || 'Sem notas'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-zinc-800 dark:text-carbon-white">{new Date(mov.createdAt).toLocaleDateString('pt-BR')}</p>
                        <p className="text-xs text-zinc-500 dark:text-carbon-white/60">{new Date(mov.createdAt).toLocaleTimeString('pt-BR')}</p>
                      </div>
                    </div>
                  )) : <p className="text-zinc-500 dark:text-carbon-white/60 text-center py-8">Nenhuma movimentação registrada.</p>}
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center bg-white dark:bg-carbon-gray p-4 rounded-xl border border-dashed border-zinc-300 dark:border-carbon-gray-light">
            <Icon className="h-16 w-16 text-zinc-400 dark:text-carbon-white/30"><StockIcon /></Icon>
            <h2 className="mt-4 text-2xl font-bold text-zinc-900 dark:text-carbon-white">Selecione um Produto</h2>
            <p className="text-zinc-600 dark:text-carbon-white/60">Escolha um produto da lista para ver seus detalhes e histórico.</p>
          </div>
        )}
      </div>

      <Modal isOpen={isProductModalOpen} onClose={closeModals} title={productToEdit ? 'Editar Produto' : 'Criar Novo Produto'}>
        <ProductForm 
            productToEdit={productToEdit}
            onSubmit={handleProductSubmit}
            onClose={closeModals}
        />
      </Modal>

      {selectedProduct && (
        <Modal isOpen={isMovementModalOpen} onClose={closeModals} title={`Adicionar Movimentação para "${selectedProduct.name}"`}>
          <MovementForm
            product={selectedProduct}
            onSubmit={handleMovementSubmit}
            onClose={closeModals}
          />
        </Modal>
      )}
    </div>
  );
};