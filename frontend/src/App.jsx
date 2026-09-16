import { useEffect, useRef, useState } from "react";
import { ArrowUp, Bot, CircleHelp, RotateCcw, ShieldCheck, Sparkles } from "lucide-react";
import { starterMessage, suggestions } from "./config/chatContent";

function timeLabel(date = new Date()) {
  return date.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
}

function messageId() {
  return globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export default function App() {
  const [messages, setMessages] = useState([starterMessage]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  async function sendMessage(messageText = input) {
    const text = messageText.trim();
    if (!text || isLoading) return;

    setInput("");
    setError("");
    setMessages((current) => [
      ...current,
      { id: messageId(), role: "user", text, time: timeLabel() },
    ]);
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append("msg", text);

      const response = await fetch(import.meta.env.VITE_BACKEND_URL || "/get", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const details = await response.text().catch(() => "");
        throw new Error(details || "The assistant could not respond right now.");
      }

      const answer = await response.text();
      setMessages((current) => [
        ...current,
        { id: messageId(), role: "assistant", text: answer || "I couldn't find an answer. Please try again.", time: timeLabel() },
      ]);
    } catch (requestError) {
      setError(requestError.message || "Something went wrong. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }

  function handleSubmit(event) {
    event.preventDefault();
    sendMessage();
  }

  function resetChat() {
    setMessages([starterMessage]);
    setInput("");
    setError("");
  }

  return (
    <main className="relative grid min-h-dvh place-items-center overflow-x-hidden bg-[#f2f7f3] px-5 py-6 font-sans text-[#17342e] max-[1050px]:place-items-start max-[1050px]:px-3.5 max-[1050px]:py-5">
      <div className="pointer-events-none absolute -left-45 -top-55 size-[540px] rounded-full bg-[#d5eee2] opacity-70 blur-[2px]" />
      <div className="pointer-events-none absolute -right-40 -bottom-45 size-[400px] rounded-full bg-[#f9e6c8] opacity-65 blur-[2px]" />

      <section className="relative z-10 grid w-full max-w-[1110px] grid-cols-[minmax(0,.85fr)_minmax(0,1.15fr)] gap-[34px] max-[1050px]:grid-cols-1 max-[1050px]:gap-[18px]" aria-label="Carewise medical assistant">
        <aside className="flex h-[min(690px,calc(100dvh-48px))] min-h-0 flex-col px-3 py-5 max-[1050px]:h-auto max-[1050px]:px-1.5 max-[1050px]:py-2">
          <div className="grid size-[46px] place-items-center rounded-[15px] bg-[#1d6b58] text-white shadow-[0_10px_24px_#1d6b5833]"><Bot size={21} strokeWidth={2.2} /></div>
          <p className="mb-4 mt-[52px] text-[11px] font-bold uppercase tracking-[.14em] text-[#6e9b88] max-[1050px]:mt-[26px]">Your health companion</p>
          <h1 className="max-w-[470px] font-serif text-[clamp(38px,4.3vw,63px)] font-semibold leading-[.98] tracking-[-.045em] text-[#17342e] max-[1050px]:text-[clamp(39px,8vw,57px)]">Clearer answers for your everyday health questions.</h1>
          <p className="mt-[25px] max-w-[430px] text-base leading-[1.65] text-[#668078] max-[1050px]:mt-4">
            Ask in your own words and get thoughtful, easy-to-understand guidance powered by your medical knowledge base.
          </p>
          <div className="mt-[38px] flex max-w-[390px] items-start gap-2.5 rounded-[13px] border border-[#cce4d9] bg-[#e2f0e9] p-3.5 text-xs leading-[1.5] text-[#487166] max-[1050px]:mt-5">
            <ShieldCheck size={18} />
            <span>Private by design. For emergencies, contact local emergency services.</span>
          </div>
          <div className="mt-auto flex items-center gap-2 text-xs text-[#6f8980] max-[1050px]:mt-6">
            <span className="inline-block size-[7px] rounded-full bg-[#4fac76] shadow-[0_0_0_4px_#4fac7622]" /> Assistant online
            <button className="ml-3 inline-flex items-center gap-1.5 border-0 bg-transparent text-xs text-[#668078] hover:text-[#1d6b58]" type="button" onClick={resetChat}>
              <RotateCcw size={14} /> New chat
            </button>
          </div>
        </aside>

        <section className="flex h-[min(690px,calc(100dvh-48px))] min-h-0 flex-col overflow-hidden rounded-[25px] border border-[#dfebe3] bg-[#fffefa] shadow-[0_28px_70px_#28544418] max-[1050px]:h-[min(640px,calc(100dvh-40px))]">
          <header className="flex items-center gap-3 border-b border-[#e9f0eb] px-[25px] py-[22px] max-[480px]:px-[18px]">
            <div className="grid size-[43px] place-items-center rounded-[14px] bg-[#e0f1e8] text-[#1d6b58]"><Sparkles size={20} /></div>
            <div>
              <p className="m-0 text-[15px] font-bold">Carewise</p>
              <p className="mt-1 flex items-center gap-2 text-[11px] text-[#82968e]"><span className="inline-block size-[7px] rounded-full bg-[#4fac76]" /> Medical assistant</p>
            </div>
            <div className="header-help" title="General information only"><CircleHelp size={19} /></div>
          </header>

          <div className="flex-1 overflow-y-auto px-[25px] pb-[18px] pt-[27px] [scrollbar-color:#cfe2d8_transparent] max-[480px]:px-4" aria-live="polite">
            {messages.map((message) => (
              <article className={`mb-[22px] flex animate-[appear_.3s_ease_both] gap-2.5 ${message.role === "user" ? "justify-end" : ""}`} key={message.id}>
                {message.role === "assistant" && <div className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-[10px] bg-[#e0f1e8] text-[#1d6b58]"><Bot size={15} /></div>}
                <div className={`max-w-[min(77%,470px)] ${message.role === "user" ? "flex flex-col items-end" : ""}`}>
                  <div className={`whitespace-pre-wrap rounded-[5px_17px_17px_17px] bg-[#edf5f0] px-4 py-[13px] text-sm leading-[1.55] text-[#31544b] ${message.role === "user" ? "rounded-[17px_5px_17px_17px] bg-[#dcefe5] text-[#17342e]" : ""}`}>{message.text}</div>
                  <time className="mt-1.5 block px-1 text-[10px] text-[#a2b2ac]">{message.time}</time>
                </div>
              </article>
            ))}
            {isLoading && (
              <article className="mb-[22px] flex gap-2.5"><div className="grid size-7 shrink-0 place-items-center rounded-[10px] bg-[#e0f1e8] text-[#1d6b58]"><Bot size={15} /></div><div className="flex gap-1 rounded-[5px_17px_17px_17px] bg-[#edf5f0] p-4"><i className="size-[5px] animate-[bounce_1s_infinite] rounded-full bg-[#75a995]" /><i className="size-[5px] animate-[bounce_1s_.15s_infinite] rounded-full bg-[#75a995]" /><i className="size-[5px] animate-[bounce_1s_.3s_infinite] rounded-full bg-[#75a995]" /></div>
              </article>
            )}
            <div ref={messagesEndRef} />
          </div>

          {messages.length === 1 && (
            <div className="flex flex-wrap gap-2 px-[25px] pb-4 max-[480px]:px-4">
              {suggestions.map((suggestion) => (
                <button className="rounded-[20px] border border-[#d5e5dc] bg-[#f8fbf9] px-3 py-2 text-left text-[11px] text-[#4d786a] hover:border-[#85bba4] hover:bg-[#edf7f1]" type="button" key={suggestion} onClick={() => sendMessage(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          )}

          {error && <p className="mx-[25px] mb-3 rounded-[10px] bg-[#fff0ed] p-2.5 text-xs text-[#aa5e50]" role="alert">{error}</p>}

          <form className="mx-5 flex items-center gap-2.5 rounded-2xl border border-[#dce9e1] bg-[#fbfdfb] p-[7px] pl-4 focus-within:border-[#83b9a2] focus-within:shadow-[0_0_0_3px_#83b9a21f]" onSubmit={handleSubmit}>
            <input
              value={input}
              onChange={(event) => setInput(event.target.value)}
              placeholder="Ask a health question..."
              aria-label="Your health question"
              className="min-w-0 flex-1 border-0 bg-transparent text-[13px] text-[#31544b] outline-0 placeholder:text-[#9cafa7]"
              disabled={isLoading}
            />
            <button className="grid size-[34px] place-items-center rounded-[11px] border-0 bg-[#24725c] text-black disabled:cursor-default disabled:opacity-40" type="submit" aria-label="Send message" disabled={isLoading || !input.trim()}>
              <ArrowUp size={19} />
            </button>
          </form>
          <p className="mx-5 my-3 text-center text-[10px] text-[#a4b1ac]">Carewise provides general information and is not a substitute for professional medical advice.</p>
        </section>
      </section>
    </main>
  );
}
