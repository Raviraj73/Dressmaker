import React, { useState, useEffect, useRef } from "react";
import { Send, Sparkles, Feather, ShieldAlert, Award, FileText, Upload, Plus } from "lucide-react";
import { Tailor, Message, Measurements, DesignDetails } from "../types";

interface TailorChatProps {
  tailor: Tailor;
  savedMeasurements: Measurements | null;
  savedDesign: DesignDetails | null;
}

export default function TailorChat({ tailor, savedMeasurements, savedDesign }: TailorChatProps) {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "initial",
      sender: "tailor",
      senderName: tailor.name,
      text: `Salutations! I am the head fitter at ${tailor.name}. I have reviewed your profile concept. How can I assist you with fabric styling, hem pleats, or silhouette configurations today?`,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    }
  ]);
  const [input, setInput] = useState<string>("");
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Scroll to the bottom on new messages
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;

    const userMsg: Message = {
      id: `msg-${Math.floor(Math.random() * 100000)}`,
      sender: "user",
      senderName: "Ravi Sharma",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    try {
      // Post to our server-side intelligent direct discussion responder
      const response = await fetch("/api/chat/respond", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          messages: [...messages, userMsg],
          tailorId: tailor.id,
          fabric: savedDesign?.fabricType || "Premium Wool/Silk",
          designNotes: savedDesign?.description || "Elegant bespoke cut",
          measurements: savedMeasurements
        })
      });

      if (!response.ok) {
        throw new Error("Tailor is temporarily working on active orders.");
      }

      const rawResult = await response.json();
      
      setIsTyping(false);
      const tailorMsg: Message = {
        id: `msg-${Math.floor(Math.random() * 100000)}`,
        sender: "tailor",
        senderName: tailor.name,
        text: rawResult.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      };
      setMessages(prev => [...prev, tailorMsg]);

    } catch (err) {
      console.error(err);
      setIsTyping(false);
      // Fallback
      setTimeout(() => {
        const fallbackMsg: Message = {
          id: `msg-${Math.floor(Math.random() * 100000)}`,
          sender: "tailor",
          senderName: tailor.name,
          text: `Thank you for your response! I will take these details into consideration at the cutting board. Would you like to schedule an in-person zoom draping call, or proceed directly to finalize your measurements?`,
          timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
        };
        setMessages(prev => [...prev, fallbackMsg]);
      }, 1000);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSend(input);
    }
  };

  // Quick replies context
  const SUGGESTED_QUERIES = [
    "What fabric weight do you advise?",
    "Can you double-check my measurements?",
    "Is my design request complex?",
    "What is your average timeline?"
  ];

  return (
    <div id="tailor-chat" className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden h-[540px] flex flex-col shadow-xl">
      {/* Header */}
      <div className="bg-slate-950 p-4 border-b border-slate-800/80 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <img
            src={tailor.avatar}
            alt={tailor.name}
            className="w-10 h-10 object-cover rounded-full border-2 border-amber-500/20"
          />
          <div>
            <h4 className="text-xs font-bold text-slate-100">{tailor.name}</h4>
            <div className="flex items-center space-x-1.5 mt-0.5">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              <span className="text-[10px] text-slate-400 font-medium">Active Studio Fitter</span>
            </div>
          </div>
        </div>

        {/* Studio Specialty Icon badge */}
        <div className="bg-amber-500/10 border border-amber-500/30 text-amber-500 px-2.5 py-1 rounded-full text-[9px] font-mono flex items-center space-x-1 uppercase">
          <Feather className="w-3 h-3" />
          <span>Consultation Channel</span>
        </div>
      </div>

      {/* active context banner (shows measurements if loaded) */}
      {(savedMeasurements || savedDesign) && (
        <div className="bg-slate-950/40 px-4 py-2 border-b border-slate-800/65 flex flex-wrap items-center gap-2 text-[10px]">
          <span className="text-slate-500 font-mono text-[9px] uppercase">Active References:</span>
          {savedMeasurements && (
            <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-705 flex items-center space-x-1 font-mono">
              <FileText className="w-3 h-3 text-amber-500" />
              <span>Chest: {savedMeasurements.chest} | Waist: {savedMeasurements.waist}</span>
            </span>
          )}
          {savedDesign && (
            <span className="bg-slate-800 text-slate-300 px-2 py-0.5 rounded border border-slate-750 flex items-center space-x-1 truncate max-w-[150px]">
              <Sparkles className="w-3 h-3 text-amber-400" />
              <span>{savedDesign.garmentStyle}</span>
            </span>
          )}
        </div>
      )}

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-900/40">
        {messages.map(msg => (
          <div
            key={msg.id}
            className={`flex ${msg.sender === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[80%] rounded-2xl p-3 text-xs leading-relaxed ${
                msg.sender === "user"
                  ? "bg-amber-500 text-slate-950 rounded-tr-none font-medium shadow-lg"
                  : "bg-slate-850 text-slate-200 border border-slate-800/80 rounded-tl-none shadow-md"
              }`}
            >
              <div className="flex items-center justify-between mb-1 opacity-70">
                <span className="text-[9px] font-mono tracking-wider font-semibold">
                  {msg.sender === "user" ? "You" : tailor.name}
                </span>
                <span className="text-[8px] font-mono">{msg.timestamp}</span>
              </div>
              <p className="whitespace-pre-line">{msg.text}</p>
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-slate-850 text-slate-300 border border-slate-800 rounded-2xl rounded-tl-none p-3 max-w-[150px] shadow-sm">
              <div className="flex items-center justify-center space-x-1.5 py-1">
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <div className="w-1.5 h-1.5 bg-amber-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Replies */}
      <div className="px-4 py-2 bg-slate-950/40 overflow-x-auto whitespace-nowrap flex space-x-2 border-t border-slate-800/50 scrollbar-none">
        {SUGGESTED_QUERIES.map((query, i) => (
          <button
            key={i}
            onClick={() => handleSend(query)}
            className="inline-block bg-slate-900 hover:bg-slate-800 text-slate-300 font-sans text-[10px] px-3 py-1 rounded-full border border-slate-800 hover:border-slate-700 transition cursor-pointer"
          >
            {query}
          </button>
        ))}
      </div>

      {/* Input Tray */}
      <div className="bg-slate-950 p-3 border-t border-slate-850 flex items-center space-x-2">
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder="Consult tailor regarding sizing, cuffs, or linen falls..."
          className="flex-1 bg-slate-900 border border-slate-800 text-slate-200 text-xs px-4 py-2.5 rounded-xl focus:outline-none focus:border-amber-500/70 transition"
        />
        <button
          onClick={() => handleSend(input)}
          className="bg-amber-500 hover:bg-amber-600 text-slate-950 p-2.5 rounded-xl shadow-lg shadow-amber-500/10 cursor-pointer transition flex-shrink-0"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
