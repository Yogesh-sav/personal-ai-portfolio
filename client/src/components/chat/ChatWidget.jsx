
  import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  MessageCircle,
  Send,
  X,
  RotateCcw,
  Sparkles,
  LoaderCircle,
} from 'lucide-react';

import api from '../../services/api';

const MarkdownMessage = lazy(() => import('./MarkdownMessage'));

const WELCOME_MESSAGE = {
  role: 'assistant',
  content:
    "Hi! I'm the portfolio assistant. Ask me about Yogesh's projects, technical skills, education, or development experience.",
};


const ChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [isClearing, setIsClearing] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);
  const [error, setError] = useState('');

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const historyLoadedRef = useRef(false);
  const historyRequestRef = useRef(false);


  // Restore the conversation from the backend when the panel opens.
  useEffect(() => {
    if (
      !isOpen ||
      historyLoadedRef.current ||
      historyRequestRef.current
    ) {
      return;
    }

    historyRequestRef.current = true;
    setIsLoadingHistory(true);
    setError('');

    api.get('/chat')
      .then((response) => {
        const restoredMessages = response.data?.data?.messages;

        if (!Array.isArray(restoredMessages)) {
          throw new Error('Invalid conversation history response.');
        }

        const validMessages = restoredMessages.filter(
          (message) =>
            message &&
            ['user', 'assistant'].includes(message.role) &&
            typeof message.content === 'string'
        );

        setMessages(
          validMessages.length > 0
            ? validMessages
            : [WELCOME_MESSAGE]
        );

        historyLoadedRef.current = true;
      })
      .catch((requestError) => {
        setMessages([WELCOME_MESSAGE]);

        setError(
          requestError.response?.data?.message ||
            'Unable to restore your previous conversation.'
        );
      })
      .finally(() => {
        historyRequestRef.current = false;
        setIsLoadingHistory(false);
      });
  }, [isOpen]);


  // Keep the latest message visible.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: 'smooth',
      block: 'end',
    });
  }, [messages, isSending]);

  // Focus the message input when the panel opens.
  useEffect(() => {
    if (isOpen) {
      const timeout = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 100);

      return () => window.clearTimeout(timeout);
    }
  }, [isOpen]);

  const handleSend = async (event) => {
    event.preventDefault();

    const message = input.trim();

    if (!message || isSending || isClearing || isLoadingHistory) {
      return;
    }

    setError('');
    setInput('');

    setMessages((previous) => [
      ...previous,
      {
        role: 'user',
        content: message,
      },
    ]);

    setIsSending(true);

    try {
      const response = await api.post('/chat', {
        message,
      });

      const reply = response.data?.data?.reply;

      if (typeof reply !== 'string' || !reply.trim()) {
        throw new Error('The assistant returned an empty response.');
      }

      setMessages((previous) => [
        ...previous,
        {
          role: 'assistant',
          content: reply,
        },
      ]);
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'The assistant is temporarily unavailable. Please try again.'
      );
    } finally {
      setIsSending(false);
    }
  };

  const handleClearConversation = async () => {
    if (isSending || isClearing || isLoadingHistory) {
      return;
    }

    setError('');
    setIsClearing(true);

    try {
      await api.delete('/chat');

      setMessages([WELCOME_MESSAGE]);
      setInput('');
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'Unable to clear the conversation. Please try again.'
      );
    } finally {
      setIsClearing(false);
    }
  };

  return (
    <>
      {/* Floating launcher */}
      <button
        type="button"
        onClick={() => setIsOpen((previous) => !previous)}
        aria-label={isOpen ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        aria-expanded={isOpen}
        className="fixed bottom-5 right-5 z-[60] flex h-14 w-14 items-center justify-center rounded-full bg-blue-600 text-white shadow-xl transition hover:-translate-y-1 hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-300"
      >
        {isOpen ? (
          <X size={23} />
        ) : (
          <MessageCircle size={24} />
        )}
      </button>

      {/* Chat panel */}
      {isOpen && (
        <section
          role="dialog"
          aria-label="Portfolio AI assistant"
          className="fixed bottom-24 right-4 z-[60] flex h-[min(620px,calc(100vh-8rem))] w-[calc(100vw-2rem)] max-w-[420px] flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl sm:right-5"
        >
          {/* Header */}
          <header className="flex items-center justify-between border-b border-gray-200 bg-gray-950 px-4 py-4 text-white">
            <div className="flex min-w-0 items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600">
                <Sparkles size={19} />
              </div>

              <div className="min-w-0">
                <h2 className="truncate text-sm font-semibold">
                  Portfolio Assistant
                </h2>

                <p className="mt-0.5 text-xs text-gray-400">
                  Ask about Yogesh's portfolio
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={handleClearConversation}
                disabled={isSending || isClearing || isLoadingHistory}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="rounded-lg p-2 text-gray-300 transition hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isClearing ? (
                  <LoaderCircle size={18} className="animate-spin" />
                ) : (
                  <RotateCcw size={18} />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="rounded-lg p-2 text-gray-300 transition hover:bg-white/10 hover:text-white"
              >
                <X size={19} />
              </button>
            </div>
          </header>

          {/* Messages */}
          <div
            className="flex-1 space-y-4 overflow-y-auto bg-gray-50 px-4 py-5"
            aria-live="polite"
            aria-relevant="additions"
          >
            {isLoadingHistory && messages.length === 0 && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-blue-600"
                  />
                  Restoring conversation...
                </div>
              </div>
            )}

            {messages.map((message, index) => {
              const isUser = message.role === 'user';

              return (
                <div
                  key={`${index}-${message.role}`}
                  className={`flex ${
                    isUser ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-sm leading-6 ${
                      isUser
                        ? 'rounded-br-md bg-blue-600 text-white'
                        : 'rounded-bl-md border border-gray-200 bg-white text-gray-700 shadow-sm'
                    }`}
                  >
                    {isUser ? (
                      <p className="whitespace-pre-wrap break-words">
                        {message.content}
                      </p>
                    ) : (

                      <div className="break-words">
                        <Suspense
                          fallback={
                            <p className="text-sm text-gray-500">
                              Loading response...
                            </p>
                          }
                        >
                          <MarkdownMessage content={message.content} />
                        </Suspense>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Loading indicator */}
            {isSending && (
              <div className="flex justify-start">
                <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-gray-200 bg-white px-4 py-3 text-sm text-gray-500 shadow-sm">
                  <LoaderCircle
                    size={16}
                    className="animate-spin text-blue-600"
                  />
                  Thinking...
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Error message */}
          {error && (
            <div
              role="alert"
              className="border-t border-red-100 bg-red-50 px-4 py-2 text-xs leading-5 text-red-700"
            >
              {error}
            </div>
          )}

          {/* Message input */}
          <form
            onSubmit={handleSend}
            className="border-t border-gray-200 bg-white p-3"
          >
            <div className="flex items-center gap-2 rounded-xl border border-gray-300 bg-white px-3 py-2 transition focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={1200}
                placeholder="Ask about the portfolio..."
                aria-label="Your message"
                disabled={isSending || isClearing || isLoadingHistory}
                className="min-w-0 flex-1 bg-transparent py-1 text-sm text-gray-900 outline-none placeholder:text-gray-400 disabled:cursor-not-allowed"
              />

              <button
                type="submit"
                disabled={!input.trim() || isSending || isClearing || isLoadingHistory }
                aria-label="Send message"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-600 text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-300"
              >
                <Send size={16} />
              </button>
            </div>

            <p className="mt-2 text-center text-[11px] leading-4 text-gray-400">
              AI-generated answers. Avoid sharing sensitive information.
            </p>
          </form>
        </section>
      )}
    </>
  );
};

export default ChatWidget;
