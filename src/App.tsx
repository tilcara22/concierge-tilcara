/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import {
  MessageCircle,
  Utensils,
  Hotel,
  ShoppingBag,
  Copy,
  Check,
  RefreshCw,
  MapPin,
  ExternalLink,
  Upload,
  X,
  FileText,
  BookOpen,
  Code2,
  Maximize2,
  CheckCircle2,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import {
  ChatPanel,
  type ChatMessage,
  type ChatLanguage,
  type ChatBusinessType,
} from './components/ChatPanel';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface SyncInfo {
  businessName: string;
  address?: string;
  locality?: string;
  category?: string;
  description?: string;
  servicesOrHighlights?: string[];
}

export default function App() {
  const initialParams = useMemo(() => new URLSearchParams(window.location.search), []);

  const isWidget = initialParams.get('widget') === 'true';
  const isStandaloneParam = initialParams.get('view') === 'chat';

  const [inAppChatView, setInAppChatView] = useState(false);
  const [widgetOpen, setWidgetOpen] = useState(false);

  const [language, setLanguage] = useState<ChatLanguage>(() => {
    const lang = initialParams.get('lang');
    return lang === 'es' || lang === 'en' ? lang : 'es';
  });

  const [businessType, setBusinessType] = useState<ChatBusinessType>(() => {
    const type = initialParams.get('type');
    return type === 'hotel' || type === 'restaurant' || type === 'shop' ? type : 'hotel';
  });

  const [sourceUrl, setSourceUrl] = useState(
    () => initialParams.get('url') || 'https://g.page/r/Ca_rKz55PXjeEBE/review'
  );

  const [whatsappNumber, setWhatsappNumber] = useState(
    () => initialParams.get('wa') || '5493881234567'
  );

  const [uploadedFiles, setUploadedFiles] = useState<
    { name: string; data: string; type: string }[]
  >([]);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [syncInfo, setSyncInfo] = useState<SyncInfo | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedUrl, setLastSyncedUrl] = useState<string>('');

  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedGuide, setCopiedGuide] = useState(false);

  const appOrigin = typeof window !== 'undefined' ? window.location.origin : '';
  const isPrivateDevPreview = appOrigin.includes('ais-dev-');
  const cleanWa = whatsappNumber.replace(/[^0-9]/g, '') || '5493881234567';

  const widgetIframeUrl = `${appOrigin}?url=${encodeURIComponent(
    sourceUrl
  )}&wa=${encodeURIComponent(cleanWa)}&lang=${language}&type=${businessType}&widget=true`;

  const standaloneChatUrl = `${appOrigin}?url=${encodeURIComponent(
    sourceUrl
  )}&wa=${encodeURIComponent(cleanWa)}&lang=${language}&type=${businessType}&view=chat`;

  const embedCode = `<iframe src="${widgetIframeUrl}" style="position: fixed; bottom: 16px; right: 16px; width: 420px; height: 640px; max-width: calc(100vw - 24px); max-height: calc(100vh - 24px); border: none; z-index: 9999; background: transparent;" allow="microphone; camera; geolocation"></iframe>`;

  const displayBusinessName =
    syncInfo?.businessName ||
    (businessType === 'hotel'
      ? 'Concierge Hotel'
      : businessType === 'restaurant'
        ? 'Anfitrión Restaurante'
        : 'Asistente Comercio');

  const fetchSyncData = async (urlToSync: string) => {
    const trimmed = urlToSync.trim();
    if (!trimmed || !/^https?:\/\/.+/i.test(trimmed)) return;
    setIsSyncing(true);
    setSyncError(null);
    try {
      const res = await fetch(`/api/sync-info?url=${encodeURIComponent(trimmed)}`);
      const data = await res.json();
      if (!res.ok || !data?.data) {
        throw new Error(data?.error || 'No se pudo extraer información del enlace.');
      }
      setSyncInfo(data.data);
      setLastSyncedUrl((prev) => {
        if (prev && prev !== trimmed) {
          setMessages([]);
        }
        return trimmed;
      });
    } catch (err: any) {
      console.warn('Error fetching sync data:', err);
      setSyncError(err?.message || 'Error al sincronizar la URL.');
    } finally {
      setIsSyncing(false);
    }
  };

  useEffect(() => {
    const trimmed = sourceUrl.trim();
    if (!/^https?:\/\/.+/i.test(trimmed)) return;
    const timer = setTimeout(() => {
      fetchSyncData(trimmed);
    }, 450);
    return () => clearTimeout(timer);
  }, [sourceUrl]);

  useEffect(() => {
    if (messages.length > 1) return;
    const name = syncInfo?.businessName;
    const welcomes = {
      es: {
        hotel: name
          ? `¡Hola! Bienvenido a ${name}. Soy tu asistente virtual. ¿En qué puedo ayudarte hoy con tu consulta o estadía?`
          : '¡Hola! Soy tu Concierge Virtual. ¿En qué puedo ayudarte con tu estadía?',
        restaurant: name
          ? `¡Hola! Bienvenido a ${name}. Soy tu anfitrión virtual. ¿Te gustaría consultar sobre nuestros servicios o hacer una consulta?`
          : '¡Hola! Bienvenido. Soy tu asistente virtual. ¿Te gustaría ver el menú o hacer una reserva?',
        shop: name
          ? `¡Hola! Te damos la bienvenida a ${name}. ¿En qué podemos asesorarte hoy sobre nuestros servicios y productos?`
          : '¡Hola! ¿En qué puedo ayudarte hoy con nuestras promociones y productos?',
      },
      en: {
        hotel: name
          ? `Hello! Welcome to ${name}. I am your Virtual Concierge. How can I assist you today?`
          : 'Hello! I am your Virtual Concierge. How can I help you with your stay?',
        restaurant: name
          ? `Hello! Welcome to ${name}. How can I assist you with our services today?`
          : 'Hello! Welcome. I am your virtual assistant. Would you like to see the menu or make a reservation?',
        shop: name
          ? `Hello! Welcome to ${name}. How can I help you today with our services and products?`
          : 'Hello! How can I help you today with our products and offers?',
      },
    };
    setMessages([{ role: 'bot', text: welcomes[language][businessType] }]);
  }, [language, businessType, syncInfo?.businessName, lastSyncedUrl]);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        const base64 = event.target?.result as string;
        if (!base64) return;
        setUploadedFiles((prev) => [
          ...prev,
          {
            name: file.name,
            data: base64.split(',')[1],
            type: file.type || 'application/octet-stream',
          },
        ]);
      };
      reader.readAsDataURL(file);
    });
    e.target.value = '';
  };

  const handleRemoveFile = (index: number) => {
    setUploadedFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleCopy = (text: string, setter: (v: boolean) => void) => {
    navigator.clipboard.writeText(text);
    setter(true);
    setTimeout(() => setter(false), 2000);
  };

  const shareableGuideText = `Asistente Virtual IA para ${displayBusinessName}

¿Cómo funciona?
1. Lee en tiempo real la información oficial del negocio (dirección, ubicación, rubro y servicios) desde su web o ficha de Google Maps.
2. Responde consultas de clientes las 24 hs en español o inglés sin inventar precios ni datos inexistentes.
3. Cuando un cliente pide presupuestos, turnos o reservas, le entrega un botón directo al WhatsApp oficial del local (+${cleanWa}).

Enlace directo para probar el chat:
${standaloneChatUrl}

¿Cómo instalarlo en la página web del comercio?
Pegar el siguiente código HTML justo antes de la etiqueta </body> del sitio web:
${embedCode}`;

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    const newMessages: ChatMessage[] = [...messages, { role: 'user', text: userMessage }];
    setMessages(newMessages);
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          message: userMessage,
          history: messages,
          businessType,
          language,
          sourceUrl,
          whatsappNumber,
          uploadedFiles,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      const botResponse =
        data.text ||
        (language === 'es'
          ? 'Lo siento, tuve un problema al procesar la respuesta.'
          : 'Sorry, I had a problem processing your request.');
      setMessages((prev) => [...prev, { role: 'bot', text: botResponse }]);
    } catch (error) {
      console.error('Error communicating with concierge:', error);
      setMessages((prev) => [
        ...prev,
        {
          role: 'bot',
          text:
            language === 'es'
              ? `No pude conectar con el asistente en este momento. Por favor intenta de nuevo o comunícate directamente: [Contactar por WhatsApp](https://wa.me/${cleanWa}?text=Hola)`
              : `Could not connect to the assistant at this time. Please try again or reach out directly: [Contact via WhatsApp](https://wa.me/${cleanWa}?text=Hello)`,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  // 1. Embedded Website Widget Mode (?widget=true)
  if (isWidget) {
    return (
      <div className="min-h-screen bg-transparent">
        {!widgetOpen && (
          <button
            type="button"
            onClick={() => setWidgetOpen(true)}
            className="fixed bottom-5 right-5 w-14 h-14 bg-slate-900 text-white rounded-full shadow-lg flex items-center justify-center hover:bg-slate-800 transition-colors z-40"
            aria-label={language === 'es' ? 'Abrir chat asistente' : 'Open assistant chat'}
          >
            <MessageCircle size={24} />
          </button>
        )}

        {widgetOpen && (
          <ChatPanel
            businessName={displayBusinessName}
            businessType={businessType}
            address={syncInfo?.address}
            language={language}
            messages={messages}
            input={input}
            onInputChange={setInput}
            onSend={handleSend}
            isLoading={isLoading}
            standaloneUrl={!isPrivateDevPreview ? standaloneChatUrl : undefined}
            onCloseWidget={() => setWidgetOpen(false)}
            className="fixed inset-2 sm:inset-3 rounded-2xl shadow-xl z-50"
          />
        )}
      </div>
    );
  }

  // 2. Standalone Separate Chat Window Mode (?view=chat or in-app dedicated chat view)
  if (isStandaloneParam || inAppChatView) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center sm:p-6">
        <ChatPanel
          businessName={displayBusinessName}
          businessType={businessType}
          address={syncInfo?.address}
          language={language}
          messages={messages}
          input={input}
          onInputChange={setInput}
          onSend={handleSend}
          isLoading={isLoading}
          isStandaloneWindow={isStandaloneParam}
          standaloneUrl={!isPrivateDevPreview ? standaloneChatUrl : undefined}
          onBackToStudio={!isStandaloneParam ? () => setInAppChatView(false) : undefined}
          className="w-full max-w-3xl h-screen sm:h-[calc(100vh-3rem)] sm:rounded-2xl shadow-sm"
        />
      </div>
    );
  }

  // 3. Configuration, Integration Code & Guide Studio (Default)
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 3-Zone Top Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          <a
            href="#configuracion"
            className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Concierge Tilcara
          </a>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a
              href="#configuracion"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Configuración
            </a>
            <a
              href="#codigo-web"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Código Web
            </a>
            <a
              href="#instructivo"
              className="hover:text-slate-900 transition-colors whitespace-nowrap shrink-0"
            >
              Instructivo
            </a>
          </nav>

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setInAppChatView(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
            >
              <MessageCircle size={15} />
              <span>Abrir Chat IA</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Workspace */}
      <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 py-8">
        {/* Intro Header */}
        <div className="mb-8 max-w-2xl">
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 text-balance">
            Panel de Configuración e Integración
          </h1>
          <p className="mt-2 text-sm sm:text-base text-slate-600 leading-relaxed">
            Configurá el rubro y la URL del comercio para sincronizar sus datos reales, generá el código para su sitio web y abrí el chat de IA en una ventana independiente para leer las respuestas con total claridad.
          </p>
        </div>

        {/* Two-Column Balanced Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Business Configuration & Live Web Sync */}
          <section
            id="configuracion"
            className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-6"
          >
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                1. Datos del Comercio y Web Sync
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Personalizá los parámetros antes de copiar el código o abrir el chat.
              </p>
            </div>

            {/* Business Type */}
            <div className="space-y-2">
              <label className="block text-xs font-semibold text-slate-700">
                Tipo de Negocio
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'hotel', icon: Hotel, label: 'Hotel' },
                  { id: 'restaurant', icon: Utensils, label: 'Restaurante' },
                  { id: 'shop', icon: ShoppingBag, label: 'Comercio' },
                ].map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setBusinessType(item.id as ChatBusinessType)}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1.5 py-2.5 px-2 rounded-xl border text-xs font-medium transition-colors whitespace-nowrap',
                      businessType === item.id
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    )}
                  >
                    <item.icon size={16} />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Language & WhatsApp */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label htmlFor="lang-select" className="block text-xs font-semibold text-slate-700">
                  Idioma de respuesta
                </label>
                <select
                  id="lang-select"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value as ChatLanguage)}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white text-slate-900 focus:outline-none focus:border-slate-900"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </div>

              <div className="space-y-1.5">
                <label htmlFor="wa-input" className="block text-xs font-semibold text-slate-700">
                  WhatsApp Oficial
                </label>
                <input
                  id="wa-input"
                  type="text"
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="549388..."
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm font-mono tabular-nums bg-white text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </div>
            </div>

            {/* Web Sync URL */}
            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <label htmlFor="sync-url" className="text-xs font-semibold text-slate-700">
                  Web Sync (Página Web o Google Maps)
                </label>
                <button
                  type="button"
                  onClick={() => fetchSyncData(sourceUrl)}
                  disabled={isSyncing}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 disabled:opacity-50 whitespace-nowrap"
                >
                  <RefreshCw size={12} className={isSyncing ? 'animate-spin' : ''} />
                  <span>{isSyncing ? 'Sincronizando...' : 'Actualizar datos'}</span>
                </button>
              </div>
              <input
                id="sync-url"
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    fetchSyncData(sourceUrl);
                  }
                }}
                placeholder="https://..."
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white text-slate-900 focus:outline-none focus:border-slate-900"
              />
            </div>

            {/* Live Synced Business Preview */}
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">Datos extraídos en vivo</span>
                {isSyncing ? (
                  <span className="text-amber-700 font-medium">Extrayendo...</span>
                ) : syncError ? (
                  <span className="text-red-600 font-medium">Error de sincronización</span>
                ) : syncInfo ? (
                  <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                    <CheckCircle2 size={13} />
                    <span>Sincronizado</span>
                  </span>
                ) : (
                  <span className="text-slate-500">Sin datos</span>
                )}
              </div>

              {syncError && (
                <p className="text-xs text-red-600">{syncError}</p>
              )}

              {syncInfo ? (
                <div className="space-y-1.5 text-sm">
                  <div className="font-semibold text-slate-900">{syncInfo.businessName}</div>
                  {syncInfo.category && (
                    <div className="text-xs text-slate-500">{syncInfo.category}</div>
                  )}
                  {syncInfo.address && (
                    <div className="text-xs text-slate-600 flex items-start gap-1.5 pt-0.5">
                      <MapPin size={13} className="shrink-0 mt-0.5 text-slate-400" />
                      <span>{syncInfo.address}</span>
                    </div>
                  )}
                  {syncInfo.servicesOrHighlights && syncInfo.servicesOrHighlights.length > 0 && (
                    <ul className="pt-2 space-y-1 text-xs text-slate-600 list-disc pl-4">
                      {syncInfo.servicesOrHighlights.slice(0, 3).map((item, i) => (
                        <li key={i}>{item}</li>
                      ))}
                    </ul>
                  )}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Ingresá la URL de una página web o ficha de Google Maps para extraer la información real del comercio.
                </p>
              )}
            </div>

            {/* Optional File Attachment */}
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                  Documentos adicionales (opcional)
                </span>
                <label className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700 hover:text-slate-900 cursor-pointer">
                  <Upload size={13} />
                  <span>Adjuntar PDF / Imagen</span>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,image/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              {uploadedFiles.length > 0 ? (
                <ul className="space-y-1.5">
                  {uploadedFiles.map((file, index) => (
                    <li
                      key={index}
                      className="flex items-center justify-between gap-2 text-xs text-slate-700 bg-slate-50 px-3 py-2 rounded-lg border border-slate-200"
                    >
                      <span className="flex items-center gap-1.5 truncate">
                        <FileText size={13} className="shrink-0 text-slate-400" />
                        <span className="truncate">{file.name}</span>
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveFile(index)}
                        className="text-slate-400 hover:text-slate-700 p-0.5"
                        aria-label="Quitar archivo"
                      >
                        <X size={14} />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-slate-500">
                  Podés sumar un menú, catálogo o lista de precios para la sesión de prueba.
                </p>
              )}
            </div>

            {/* Separate Chat Window Launchers */}
            <div className="pt-4 border-t border-slate-200 space-y-2.5">
              <div className="text-xs font-semibold text-slate-700">
                Probar el Chat de IA en ventana independiente
              </div>
              <div className={cn('grid gap-2.5', !isPrivateDevPreview ? 'grid-cols-1 sm:grid-cols-2' : 'grid-cols-1')}>
                <button
                  type="button"
                  onClick={() => setInAppChatView(true)}
                  className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white rounded-xl text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
                >
                  <Maximize2 size={14} />
                  <span>Abrir Chat IA</span>
                </button>
                {!isPrivateDevPreview && (
                  <a
                    href={standaloneChatUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-300 text-slate-800 rounded-xl text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap"
                  >
                    <ExternalLink size={14} />
                    <span>Nueva pestaña</span>
                  </a>
                )}
              </div>
            </div>
          </section>

          {/* Right Column: Integration Code + Shareable User Guide */}
          <div className="lg:col-span-7 space-y-8">
            {/* Code Implementation Card */}
            <section
              id="codigo-web"
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
            >
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <Code2 size={19} className="text-slate-700" />
                    <span>2. Cómo obtener e implementar el código en el comercio</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                    El código de abajo se genera automáticamente con el rubro, WhatsApp, idioma y enlace Web Sync que configuraste a la izquierda.
                  </p>
                </div>
              </div>

              <ol className="space-y-2 text-sm text-slate-700 list-decimal pl-5 leading-relaxed">
                <li>
                  Completá los datos del comercio en el panel izquierdo y verificá que <strong>Datos extraídos en vivo</strong> muestre el nombre y dirección correctos.
                </li>
                <li>
                  Hacé clic en <strong>Copiar código HTML</strong>.
                </li>
                <li>
                  Pegalo en el sitio web del comercio justo antes de la etiqueta de cierre <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">&lt;/body&gt;</code> (compatible con HTML, WordPress, Wix, Tiendanube o cualquier gestor web).
                </li>
              </ol>

              {/* Embed Code Box */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Código HTML del Widget Flotante
                  </span>
                  <button
                    type="button"
                    onClick={() => handleCopy(embedCode, setCopiedCode)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap"
                  >
                    {copiedCode ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedCode ? 'Código copiado' : 'Copiar código HTML'}</span>
                  </button>
                </div>
                <pre className="p-4 bg-slate-950 text-slate-100 rounded-xl font-mono text-xs leading-relaxed overflow-x-auto whitespace-pre-wrap break-all">
                  <code>{embedCode}</code>
                </pre>
              </div>

              {/* Direct Standalone Link Box */}
              <div className="pt-4 border-t border-slate-200 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-slate-700 block">
                      Enlace directo al Chat IA (sin página web)
                    </span>
                    <span className="text-xs text-slate-500">
                      Ideal si el comercio quiere compartir el chat directo por Instagram, WhatsApp o Google Maps.
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(standaloneChatUrl, setCopiedLink)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 text-slate-800 rounded-lg text-xs font-semibold hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedLink ? <Check size={13} /> : <Copy size={13} />}
                    <span>{copiedLink ? 'Enlace copiado' : 'Copiar enlace'}</span>
                  </button>
                </div>
                <div className="px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-mono text-xs text-slate-700 break-all">
                  {standaloneChatUrl}
                </div>
              </div>
            </section>

            {/* Shareable Guide Card */}
            <section
              id="instructivo"
              className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900 flex items-center gap-2">
                    <BookOpen size={19} className="text-slate-700" />
                    <span>3. Instructivo rápido para compartir a interesados</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-1">
                    Copiá esta guía lista para enviar por WhatsApp o email a comercios y clientes interesados.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(shareableGuideText, setCopiedGuide)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedGuide ? <Check size={14} /> : <Copy size={14} />}
                  <span>{copiedGuide ? 'Instructivo copiado' : 'Copiar instructivo'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900">
                    01. Sincronización real
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    El asistente extrae la dirección, ubicación y servicios reales desde la web o ficha de Google Maps del local, evitando datos inventados.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900">
                    02. Atención 24 hs en ventana amplia
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Responde consultas frecuentes en español o inglés. Desde el widget también puede abrirse en una ventana aparte para leer cómodo.
                  </p>
                </div>

                <div className="space-y-1.5">
                  <div className="text-xs font-semibold text-slate-900">
                    03. Derivación a WhatsApp
                  </div>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    Ante pedidos de precios puntuales, turnos o reservas, ofrece un botón directo al WhatsApp oficial del comercio para cerrar la atención.
                  </p>
                </div>
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
