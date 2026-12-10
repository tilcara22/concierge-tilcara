import { useRef, useEffect } from 'react';
import Markdown from 'react-markdown';
import {
  Send,
  Bot,
  User,
  Loader2,
  MessageCircle,
  ExternalLink,
  ArrowLeft,
  X,
  Hotel,
  Utensils,
  ShoppingBag,
  MapPin,
} from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface ChatMessage {
  role: 'user' | 'bot';
  text: string;
}

export type ChatLanguage = 'es' | 'en';
export type ChatBusinessType = 'hotel' | 'restaurant' | 'shop';

interface ChatPanelProps {
  businessName: string;
  businessType: ChatBusinessType;
  address?: string;
  language: ChatLanguage;
  messages: ChatMessage[];
  input: string;
  onInputChange: (value: string) => void;
  onSend: () => void;
  isLoading: boolean;
  standaloneUrl?: string;
  isStandaloneWindow?: boolean;
  onBackToStudio?: () => void;
  onCloseWidget?: () => void;
  className?: string;
}

export function ChatPanel({
  businessName,
  businessType,
  address,
  language,
  messages,
  input,
  onInputChange,
  onSend,
  isLoading,
  standaloneUrl,
  isStandaloneWindow = false,
  onBackToStudio,
  onCloseWidget,
  className,
}: ChatPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const BusinessIcon =
    businessType === 'hotel' ? Hotel : businessType === 'restaurant' ? Utensils : ShoppingBag;

  const shortLocation = address ? address.split(',')[0].trim() : '';

  return (
    <div
      className={cn(
        'flex flex-col bg-white border border-slate-200 overflow-hidden',
        className
      )}
    >
      {/* Header */}
      <header className="bg-slate-900 px-5 py-4 text-white flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          {onBackToStudio && (
            <button
              type="button"
              onClick={onBackToStudio}
              className="p-2 -ml-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors shrink-0"
              title={language === 'es' ? 'Volver al panel' : 'Back to studio'}
            >
              <ArrowLeft size={18} />
            </button>
          )}
          <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center shrink-0">
            <BusinessIcon size={20} className="text-white" />
          </div>
          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-semibold text-white truncate">
              {businessName}
            </h2>
            <p className="text-xs text-slate-300 flex items-center gap-1.5 truncate">
              {shortLocation ? (
                <>
                  <MapPin size={12} className="shrink-0 text-slate-400" />
                  <span className="truncate">{shortLocation}</span>
                </>
              ) : (
                <span>{language === 'es' ? 'Asistente Virtual' : 'Virtual Assistant'}</span>
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {standaloneUrl && !isStandaloneWindow && (
            <a
              href={standaloneUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs font-medium text-white transition-colors whitespace-nowrap shrink-0"
              title={
                language === 'es'
                  ? 'Abrir chat en otra ventana'
                  : 'Open chat in a new window'
              }
            >
              <ExternalLink size={14} />
              <span className="hidden sm:inline">
                {language === 'es' ? 'Ventana aparte' : 'New window'}
              </span>
            </a>
          )}
          {onCloseWidget && (
            <button
              type="button"
              onClick={onCloseWidget}
              className="p-2 hover:bg-white/10 rounded-lg text-slate-300 hover:text-white transition-colors"
              aria-label={language === 'es' ? 'Cerrar chat' : 'Close chat'}
            >
              <X size={18} />
            </button>
          )}
        </div>
      </header>

      {/* Messages Area */}
      <div
        ref={scrollRef}
        className="flex-1 min-h-0 overflow-y-auto px-4 sm:px-6 py-5 space-y-5 bg-slate-50/70"
      >
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={cn(
              'flex w-full gap-3 items-start',
              msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'
            )}
          >
            <div
              className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5',
                msg.role === 'user'
                  ? 'bg-slate-900 text-white'
                  : 'bg-white border border-slate-200 text-slate-700'
              )}
            >
              {msg.role === 'user' ? <User size={15} /> : <Bot size={15} />}
            </div>

            <div
              className={cn(
                'max-w-[86%] sm:max-w-[78%] px-4 py-3 rounded-2xl text-sm leading-relaxed',
                msg.role === 'user'
                  ? 'bg-slate-900 text-white rounded-tr-sm'
                  : 'bg-white text-slate-800 rounded-tl-sm border border-slate-200'
              )}
            >
              <div className="markdown-body break-words">
                <Markdown
                  components={{
                    a: ({ node, href, children, ...props }) => {
                      const isWhatsApp =
                        href?.includes('wa.me') || href?.includes('whatsapp.com');
                      return (
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={cn(
                            'inline-flex items-center gap-1.5 my-1.5 font-semibold transition-colors',
                            isWhatsApp
                              ? 'bg-[#16A34A] text-white hover:bg-[#15803D] px-3.5 py-2 rounded-lg text-xs font-semibold no-underline'
                              : 'text-slate-900 underline hover:text-slate-600 break-all'
                          )}
                          {...props}
                        >
                          {isWhatsApp && (
                            <MessageCircle size={14} className="shrink-0 text-white" />
                          )}
                          <span>{children}</span>
                        </a>
                      );
                    },
                  }}
                >
                  {msg.text}
                </Markdown>
              </div>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="flex gap-3 items-start">
            <div className="w-8 h-8 rounded-full bg-white border border-slate-200 text-slate-700 flex items-center justify-center shrink-0">
              <Loader2 size={15} className="animate-spin" />
            </div>
            <div className="bg-white px-4 py-3 rounded-2xl rounded-tl-sm border border-slate-200">
              <p className="text-sm text-slate-500">
                {language === 'es' ? 'Consultando información del local...' : 'Checking business info...'}
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 bg-white border-t border-slate-200 shrink-0">
        <div className="flex items-center gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => onInputChange(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                onSend();
              }
            }}
            placeholder={
              language === 'es'
                ? 'Escribí tu consulta sobre el local...'
                : 'Type your question...'
            }
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl py-3 px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 transition-colors"
          />
          <button
            type="button"
            onClick={onSend}
            disabled={isLoading || !input.trim()}
            className="px-4 py-3 bg-slate-900 text-white rounded-xl hover:bg-slate-800 disabled:opacity-40 transition-colors flex items-center justify-center shrink-0"
            aria-label={language === 'es' ? 'Enviar mensaje' : 'Send message'}
          >
            <Send size={17} />
          </button>
        </div>
        <div className="flex items-center justify-between mt-2.5 px-1 text-xs text-slate-500">
          <span>
            {businessType === 'hotel'
              ? 'Hotel'
              : businessType === 'restaurant'
                ? 'Restaurante'
                : 'Comercio'}{' '}
            · {language === 'es' ? 'Español' : 'English'}
          </span>
          <span className="truncate max-w-[220px]">
            {businessName}
          </span>
        </div>
      </div>
    </div>
  );
}
