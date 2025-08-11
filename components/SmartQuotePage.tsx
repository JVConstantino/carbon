
import React, { useState, useRef } from 'react';
import { AIQuoteResponse, ServicePackage } from '../types';
import { Icon, UploadIcon, CameraIcon, TrashIcon } from './icons';
import { BrainCircuit, Send, ArrowRight } from 'lucide-react';
import { CameraModal } from './CameraModal';
import { Modal } from './Modal';

interface SmartQuotePageProps {
  onAIQuoteRequest: (imageBase64: string, userPrompt: string) => Promise<AIQuoteResponse>;
  servicePackages: ServicePackage[];
  onBookService: (packageId: string) => void;
}

export const SmartQuotePage: React.FC<SmartQuotePageProps> = ({ onAIQuoteRequest, servicePackages, onBookService }) => {
  const [image, setImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<AIQuoteResponse | null>(null);

  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handlePhotoCapture = (imageDataUrl: string) => {
    setImage(imageDataUrl);
    setIsCameraOpen(false);
  };
  
  const removeImage = () => {
    setImage(null);
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  };

  const handleSubmit = async () => {
    if (!image || !prompt) {
      setError("Por favor, adicione uma imagem e uma descrição do problema.");
      return;
    }
    setError(null);
    setIsLoading(true);
    setResult(null);
    try {
      // Remove the data URL prefix 'data:image/jpeg;base64,'
      const base64Data = image.split(',')[1];
      const aiResult = await onAIQuoteRequest(base64Data, prompt);
      setResult(aiResult);
    } catch (e) {
      console.error(e);
      const errorMessage = e instanceof Error ? e.message : "Ocorreu um erro desconhecido.";
      setError(`Não foi possível obter o orçamento. ${errorMessage}`);
    } finally {
      setIsLoading(false);
    }
  };
  
  const recommendedPackage = result ? servicePackages.find(p => p.id === result.recommendedPackageId) : null;

  return (
    <div>
        <div className="text-center max-w-2xl mx-auto mb-10">
            <h1 className="text-4xl font-black text-zinc-900 dark:text-carbon-white">Orçamento Inteligente com IA</h1>
            <p className="text-lg text-zinc-600 dark:text-carbon-white/70 mt-4">Não sabe qual serviço escolher? Deixe nossa Inteligência Artificial analisar uma foto do problema e te dar uma recomendação na hora!</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* Input Section */}
            <div className="bg-white dark:bg-carbon-gray p-6 rounded-xl border border-zinc-200 dark:border-transparent shadow-lg">
                <h2 className="text-xl font-bold mb-4">1. Envie uma foto do problema</h2>
                <div className="aspect-video bg-zinc-100 dark:bg-carbon-gray-light rounded-lg flex items-center justify-center relative group">
                    {image ? (
                        <>
                            <img src={image} alt="Pré-visualização do dano" className="w-full h-full object-contain rounded-lg"/>
                            <button onClick={removeImage} className="absolute top-2 right-2 p-1.5 bg-black/50 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                                <Icon className="w-4 h-4"><TrashIcon /></Icon>
                            </button>
                        </>
                    ) : (
                         <div className="text-center text-zinc-500 dark:text-carbon-white/60">
                            <Icon className="w-12 h-12 mx-auto"><UploadIcon/></Icon>
                            <p className="mt-2 text-sm font-semibold">Arraste ou clique para enviar</p>
                         </div>
                    )}
                </div>
                 <div className="mt-2 grid grid-cols-2 gap-2">
                    <input type="file" accept="image/*" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                    <button type="button" onClick={() => fileInputRef.current?.click()} className="text-sm w-full flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors">
                        <Icon className="w-4 h-4"><UploadIcon/></Icon> Enviar
                    </button>
                    <button type="button" onClick={() => setIsCameraOpen(true)} className="text-sm w-full flex items-center justify-center gap-2 p-2 rounded-md bg-zinc-200 dark:bg-carbon-gray hover:bg-zinc-300 dark:hover:bg-carbon-gray-dark transition-colors">
                        <Icon className="w-4 h-4"><CameraIcon/></Icon> Câmera
                    </button>
                </div>
                
                <h2 className="text-xl font-bold mb-4 mt-6">2. Descreva o que aconteceu</h2>
                <textarea
                    value={prompt}
                    onChange={e => setPrompt(e.target.value)}
                    rows={4}
                    placeholder="Ex: 'Encontrei esse arranhão na porta depois de sair do mercado.' ou 'Essa mancha no banco não sai com nada.'"
                    className="w-full p-3 bg-zinc-100 dark:bg-carbon-gray-light border border-zinc-300 dark:border-carbon-gray rounded-lg focus:ring-1 focus:ring-carbon-yellow focus:border-carbon-yellow transition-colors"
                />
                <button
                    onClick={handleSubmit}
                    disabled={isLoading || !image || !prompt}
                    className="mt-4 w-full flex items-center justify-center gap-2 py-3 px-4 bg-carbon-yellow text-carbon-black font-bold rounded-lg hover:bg-yellow-300 transform hover:scale-105 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100"
                >
                    {isLoading ? <BrainCircuit className="w-5 h-5 animate-spin"/> : <Send className="w-5 h-5"/>}
                    <span>{isLoading ? 'Analisando...' : 'Obter Orçamento com IA'}</span>
                </button>
            </div>

            {/* Result Section */}
            <div className="bg-white dark:bg-carbon-gray p-6 rounded-xl border border-zinc-200 dark:border-transparent shadow-lg flex flex-col justify-center">
                {isLoading ? (
                    <div className="text-center">
                         <BrainCircuit className="w-12 h-12 mx-auto text-carbon-yellow animate-pulse"/>
                         <h3 className="mt-4 text-xl font-bold">Aguarde um momento...</h3>
                         <p className="text-zinc-600 dark:text-carbon-white/70">Nossa IA está analisando sua solicitação.</p>
                    </div>
                ) : error ? (
                    <div className="text-center bg-red-500/10 p-4 rounded-lg">
                        <h3 className="text-xl font-bold text-red-500">Ocorreu um Erro</h3>
                         <p className="text-red-500/80 mt-2">{error}</p>
                    </div>
                ) : result && recommendedPackage ? (
                    <div className="animate-fade-in">
                        <h2 className="text-xl font-bold">Recomendação da IA:</h2>
                        <div className="mt-4 bg-zinc-100 dark:bg-carbon-gray-dark p-6 rounded-lg">
                            <h3 className="text-2xl font-black text-carbon-yellow">{recommendedPackage.name}</h3>
                            <p className="mt-2 text-zinc-600 dark:text-carbon-white/70">A partir de <span className="font-bold">R${recommendedPackage.basePrice.toFixed(2)}</span></p>
                            
                            <p className="mt-4 text-sm font-semibold">Justificativa da IA:</p>
                            <p className="text-sm italic text-zinc-500 dark:text-carbon-white/80">"{result.justification}"</p>
                        </div>
                        <button 
                            onClick={() => onBookService(recommendedPackage.id)}
                            className="mt-6 w-full flex items-center justify-center gap-2 py-3 px-4 bg-green-500 text-white font-bold rounded-lg hover:bg-green-600 transform hover:scale-105 transition-all duration-200"
                        >
                            <span>Agendar este Serviço</span>
                            <ArrowRight className="w-5 h-5"/>
                        </button>
                    </div>
                ) : (
                     <div className="text-center">
                         <BrainCircuit className="w-12 h-12 mx-auto text-zinc-400 dark:text-carbon-white/40"/>
                         <h3 className="mt-4 text-xl font-bold">Aguardando sua solicitação</h3>
                         <p className="text-zinc-600 dark:text-carbon-white/70">Preencha os campos ao lado para receber sua recomendação.</p>
                    </div>
                )}
            </div>
        </div>

      <Modal isOpen={isCameraOpen} onClose={() => setIsCameraOpen(false)} title="Tirar Foto do Problema">
        <CameraModal onCapture={handlePhotoCapture} onClose={() => setIsCameraOpen(false)} />
      </Modal>
    </div>
  );
};
