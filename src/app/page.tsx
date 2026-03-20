'use client';

import { useState, useRef, useEffect, FormEvent, KeyboardEvent } from 'react';
import styles from './page.module.css';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
}

const SUGGESTIONS = [
  "What are Charizard's weaknesses?",
  "Tell me the history of Mewtwo.",
  "Best moveset for a Gengar?",
  "How does Eevee evolve into Sylveon?"
];

// Text typing animation component
function TypewriterMessage({ content, onType }: { content: string; onType: () => void }) {
  const [displayedContent, setDisplayedContent] = useState('');

  useEffect(() => {
    let index = 0;
    // Clear previous if content changes
    setDisplayedContent('');
    
    const interval = setInterval(() => {
      index++;
      setDisplayedContent(content.substring(0, index));
      onType(); // Scroll down as it types
      if (index >= content.length) {
        clearInterval(interval);
      }
    }, 15);

    return () => clearInterval(interval);
  }, [content, onType]);

  return (
    <>
      {displayedContent.split('\n').map((line, i) => (
        <p key={i} style={{ marginBottom: line.trim() ? '0.5rem' : '0' }}>
          {line}
        </p>
      ))}
    </>
  );
}

export default function CoffeeChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 100)}px`;
    }
  }, [input]);

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return;

    const userMessage: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...messages, userMessage] })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch response.');
      }

      const data = await response.json();
      
      // Strip markdown symbols
      const cleanReply = data.reply.replace(/\*\*/g, '').replace(/#/g, '');

      const botMessage: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: cleanReply };
      setMessages((prev) => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = { id: (Date.now() + 1).toString(), role: 'assistant', content: "Error connecting to the Rotom Network. Please try again." };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    handleSend(input);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend(input);
    }
  };

  return (
    <div className={styles.pageBackground}>
      <main className={styles.pokedexContainer}>
        {/* Top Section with Lights */}
        <div className={styles.topRim}>
          <div className={styles.mainLensContainer}>
            <div className={styles.lensBorder}></div>
            <div className={styles.mainLens}>
              <div className={styles.lensReflection}></div>
              <div className={styles.lensReflectionSmall}></div>
            </div>
          </div>
          <div className={styles.miniLights}>
            <div className={`${styles.miniLight} ${styles.lightRed}`}></div>
            <div className={`${styles.miniLight} ${styles.lightYellow}`}></div>
            <div className={`${styles.miniLight} ${styles.lightGreen}`}></div>
          </div>
        </div>
        
        {/* Top bezel cutout */}
        <div className={styles.cutoutBorder}>
          <svg viewBox="0 0 100 20" preserveAspectRatio="none" className={styles.cutoutSvg}>
            <path d="M0 0 L40 0 L55 20 L100 20 L100 22 L54 22 L39 2 L0 2 Z" fill="rgba(0,0,0,0.3)"/>
          </svg>
        </div>

        <div className={styles.pokedexBody}>
          {/* Bezel */}
          <div className={styles.screenBezel}>
            <div className={styles.bezelTopDecor}>
              <div className={styles.dot}></div>
              <div className={styles.dot}></div>
            </div>

            {/* Screen */}
            <div className={`${styles.chatArea} font-pixel`}>
              {messages.length === 0 ? (
                <div className={styles.emptyState}>
                  <div className={styles.iconWrapper}>
                    <div className={styles.pokeball}>
                      <div className={styles.pokeballTop}></div>
                      <div className={styles.pokeballBottom}></div>
                      <div className={styles.pokeballCenter}></div>
                    </div>
                  </div>
                  <h2 className={styles.welcomeText}>ROTOM DEX OS v1.0</h2>
                  <p className={styles.welcomeDesc}>Awaiting query...</p>
                  
                  <div className={styles.suggestions}>
                    {SUGGESTIONS.map((sug, i) => (
                      <button key={i} className={styles.suggestionChip} onClick={() => handleSend(sug)}>
                        {sug}
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className={styles.messagesList}>
                  {messages.map((m) => (
                    <div key={m.id} className={`${styles.message} ${m.role === 'user' ? styles.messageUser : styles.messageBot}`}>
                      <div className={styles.messageRole}>{m.role === 'user' ? '> USER:' : '> ROTOM:'}</div>
                      <div className={styles.content}>
                        {m.role === 'assistant' ? <TypewriterMessage content={m.content} onType={scrollToBottom} /> : m.content}
                      </div>
                    </div>
                  ))}
                  {isLoading && (
                    <div className={`${styles.message} ${styles.messageBot}`}>
                      <div className={styles.messageRole}>{'> ROTOM:'}</div>
                      <div className={styles.typingIndicator}>
                        <div className={styles.typingSquare}></div>
                      </div>
                    </div>
                  )}
                  <div ref={messagesEndRef} />
                </div>
              )}
            </div>

            <div className={styles.bezelBottomDecor}>
              <div className={styles.bezelLight}></div>
              <div className={styles.speakerGrill}>
                <div></div><div></div><div></div><div></div>
              </div>
            </div>
          </div>

          <div className={styles.controlsArea}>
            <div className={styles.controlsLeft}>
              <div className={styles.bigBlackButton}></div>
              <div className={styles.pillButtons}>
                <div className={`${styles.pillButton} ${styles.pillRed}`}></div>
                <div className={`${styles.pillButton} ${styles.pillBlue}`}></div>
              </div>
            </div>
            <div className={styles.dpad}>
              <div className={styles.dpadVertical}></div>
              <div className={styles.dpadHorizontal}></div>
              <div className={styles.dpadCenter}></div>
            </div>
          </div>

          <div className={styles.inputWrapper}>
            <form onSubmit={onSubmit} className={styles.inputForm}>
              <span className={styles.inputPrefix}>{'>'}</span>
              <textarea
                ref={textareaRef}
                className={`${styles.input} font-pixel`}
                placeholder="ENTER QUERY..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
              />
              <button type="submit" disabled={!input.trim() || isLoading} className={styles.sendButton} aria-label="Send message">
                <div className={styles.sendButtonInner}></div>
              </button>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
