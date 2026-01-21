import { useEffect, useMemo, useRef, useState } from 'react';
import { sendChatPrompt, getChats, getChatHistory, archiveChat, ChatSession } from '../services/chatbot.service';
import { Loader2, Send, Plus, History, Trash2, X } from 'lucide-react';

type Message = {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
};

type ChatbotPanelProps = {
  tvSymbol: string;
  className?: string;
  onSymbolSelect?: (symbol: string) => void;
};

const INITIAL_PROMPT =
  'Analiza el simbolo seleccionado utilizando datos de mercado recientes y destaca riesgos o eventos relevantes.';

function extractTicker(symbol: string) {
  if (!symbol) return '';
  const parts = symbol.split(':');
  return parts.length === 2 ? parts[1] : symbol;
}

export default function ChatbotPanel({ tvSymbol, className = '', onSymbolSelect }: ChatbotPanelProps) {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatId, setChatId] = useState<number | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const ticker = useMemo(() => extractTicker(tvSymbol), [tvSymbol]);

  // Initial greeting - run only if no messages exist
  useEffect(() => {
    if (messages.length === 0 && !chatId) {
      const greeting: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: [
          `Listo para analizar ${tvSymbol || 'el simbolo actual'}.`,
          'Soy tu asistente financiero conectado a Gemini. Pregúntame sobre tendencias, noticias o análisis técnico.',
        ].join(' '),
        timestamp: Date.now(),
      };
      setMessages([greeting]);
    }
  }, [chatId]); // Run when chatId resets to null (new chat)

  // Update input placeholder when symbol changes
  useEffect(() => {
    setInput(INITIAL_PROMPT.replace('simbolo seleccionado', ticker ? ticker : 'el simbolo seleccionado'));
  }, [tvSymbol, ticker]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleNewChat = () => {
    setChatId(null);
    setMessages([]);
    // Effect will trigger greeting
  };

  const toggleHistory = async () => {
    if (!showHistory) {
      const chats = await getChats();
      setChatSessions(chats);
    }
    setShowHistory(!showHistory);
  };

  const loadChatHistory = async (id: number) => {
    setIsLoading(true);
    try {
      const history = await getChatHistory(id);
      const mappedMessages: Message[] = history.map((msg, index) => ({
        id: `hist-${id}-${index}`,
        role: msg.role,
        content: msg.content,
        timestamp: Date.now(), // Backend might not provide timestamp, use current
      }));
      setMessages(mappedMessages);
      setChatId(id);
      setShowHistory(false);
    } catch (error) {
      console.error('Failed to load history', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleArchiveChat = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    const success = await archiveChat(id);
    if (success) {
      setChatSessions(prev => prev.filter(c => c.id !== id));
      if (chatId === id) handleNewChat();
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: trimmed,
      timestamp: Date.now(),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const contextPrompt = `Contexto actual: El usuario tiene seleccionado el símbolo ${tvSymbol}.
      
      Instrucciones:
      1. Si el usuario pregunta sobre ${tvSymbol}, responde normalmente.
      2. SI EL USUARIO PREGUNTA POR OTRO SÍMBOLO (ej: "¿Y qué tal RIG?", "Analiza BTC"), IGNORA el símbolo seleccionado y analiza el nuevo activo.
      3. IMPORTANTE: Si cambias de activo, DEBES incluir al inicio de tu respuesta el código del nuevo símbolo con su EXCHANGE en este formato: [SYMBOL:EXCHANGE:TICKER]. 
         Ejemplos: [SYMBOL:NYSE:RIG], [SYMBOL:NASDAQ:TSLA], [SYMBOL:BINANCE:BTCUSD].
      
      Pregunta del usuario: ${trimmed}`;

      const responseData = await sendChatPrompt(contextPrompt, chatId);

      // Update chat ID if provided (first message in new chat)
      if (responseData.chat_id) {
        setChatId(responseData.chat_id);
      }

      const responseText = responseData.output || responseData.response || JSON.stringify(responseData);

      // Check for symbol tag
      const symbolMatch = responseText.match(/\[SYMBOL:([a-zA-Z0-9.:-]+)\]/);
      if (symbolMatch && symbolMatch[1] && onSymbolSelect) {
        const newSymbol = symbolMatch[1];
        console.log('Detected symbol change:', newSymbol);
        onSymbolSelect(newSymbol);
      }

      // Clean the tag from the display message
      const cleanResponse = responseText.replace(/\[SYMBOL:[a-zA-Z0-9.:-]+\]/g, '').trim();

      const aiMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: cleanResponse || responseText,
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      const errorMsg: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: 'Lo siento, hubo un error al procesar tu solicitud. Inténtalo de nuevo.',
        timestamp: Date.now(),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={['flex h-full max-h-[760px] flex-col gap-4 rounded-3xl border border-white/10 bg-gray-900/70 text-card-foreground shadow-2xl backdrop-blur-xl p-4 relative', className].join(' ')}>
      <header className="border-b pb-3 flex items-center justify-between">
        <div>
          <h3 className="text-base font-semibold flex items-center gap-2">
            Asistente Financiero
            <span className="text-[10px] font-normal bg-primary/10 text-primary px-2 py-0.5 rounded-full">Gemini</span>
          </h3>
          <p className="text-xs text-muted-foreground">
            {chatId ? `Chat #${chatId}` : 'Nueva conversación'} • {tvSymbol || 'N/D'}
          </p>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleNewChat}
            className="p-2 hover:bg-muted rounded-full transition-colors"
            title="Nuevo Chat"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            onClick={toggleHistory}
            className={`p-2 hover:bg-muted rounded-full transition-colors ${showHistory ? 'bg-muted' : ''}`}
            title="Historial"
          >
            <History className="h-4 w-4" />
          </button>
        </div>
      </header>

      {/* History Modal / Overlay */}
      {showHistory && (
        <div className="absolute top-16 left-4 right-4 bottom-4 z-10 rounded-xl bg-background border shadow-lg flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
          <div className="p-3 border-b bg-muted/30 flex items-center justify-between">
            <h4 className="text-sm font-medium">Historial de Chats</h4>
            <button onClick={() => setShowHistory(false)} className="p-1 hover:bg-muted rounded-full">
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
            {chatSessions.length === 0 ? (
              <p className="text-xs text-muted-foreground text-center py-4">No hay chats recientes.</p>
            ) : (
              chatSessions.map(session => (
                <div
                  key={session.id}
                  onClick={() => loadChatHistory(session.id)}
                  className={`group flex items-center justify-between p-3 rounded-lg text-sm cursor-pointer transition-colors ${chatId === session.id ? 'bg-primary/10 text-primary' : 'hover:bg-muted'
                    }`}
                >
                  <div className="flex flex-col gap-0.5 overflow-hidden">
                    <span className="font-medium truncate">Chat #{session.id}</span>
                    <span className="text-[10px] text-muted-foreground truncate">
                      {new Date(session.created_at).toLocaleString()}
                    </span>
                  </div>
                  <button
                    onClick={(e) => handleArchiveChat(e, session.id)}
                    className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-destructive/10 hover:text-destructive rounded-md transition-all"
                    title="Desactivar chat"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      <div className="flex-1 space-y-4 overflow-y-auto rounded-xl bg-black/20 p-3 pr-2 custom-scrollbar">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={[
              'max-w-[92%] rounded-2xl px-4 py-3 text-sm shadow-sm',
              msg.role === 'user'
                ? 'ml-auto bg-primary text-primary-foreground rounded-tr-none'
                : 'bg-white/10 text-gray-100 rounded-tl-none border border-white/10',
            ].join(' ')}
          >
            <p className="whitespace-pre-wrap leading-relaxed">{msg.content}</p>
          </div>
        ))}
        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground ml-2">
            <Loader2 className="h-3 w-3 animate-spin" />
            <span>Analizando mercado...</span>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSubmit} className="space-y-2 pt-2 border-t border-white/10">
        <div className="relative">
          <textarea
            value={input}
            onChange={event => setInput(event.target.value)}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e as any);
              }
            }}
            rows={2}
            disabled={isLoading}
            className="w-full resize-none rounded-xl border border-white/10 bg-black/20 pl-3 pr-10 py-3 text-sm text-gray-100 placeholder:text-gray-500 outline-none transition focus:ring-2 focus:ring-primary/50 disabled:opacity-50"
            placeholder="Pregunta sobre el mercado..."
          />
          <button
            type="submit"
            className="absolute right-2 bottom-2 rounded-lg p-1.5 text-primary hover:bg-primary/10 disabled:opacity-50 transition-colors"
            disabled={!input.trim() || isLoading}
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
        <p className="text-[10px] text-center text-muted-foreground">
          La IA puede cometer errores. Verifica la información financiera importante.
        </p>
      </form>
    </div>
  );
}
