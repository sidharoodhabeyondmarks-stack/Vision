'use client';

import React, { useState, useEffect, useRef } from 'react';

type Message = {
  role: 'user' | 'assistant';
  content: string;
};

export default function Home() {
  const [query, setQuery] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim() || isLoading) return;

    const userMessage: Message = { role: 'user', content: query.trim() };
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    setQuery('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();
      if (data.error) throw new Error(data.error);

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.choices[0].message.content,
      };
      setMessages([...newMessages, assistantMessage]);
    } catch (error) {
      console.error('Chat Error:', error);
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: 'Apologies, I encountered an error. Please ensure your API key is correctly configured.' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const sidebarItems = [
    { icon: '🌐', label: 'Websites' },
    { icon: '📄', label: 'Docs' },
    { icon: '📊', label: 'Slides' },
    { icon: '📈', label: 'Sheets' },
    { icon: '🔍', label: 'Deep Research' },
    { icon: '💻', label: 'Aura Code' },
    { icon: '⚡', label: 'Aura Claw', beta: true },
  ];

  const footerItems = [
    { icon: 'ℹ️', label: 'About Us' },
    { icon: '🌍', label: 'Language' },
    { icon: '💬', label: 'User Feedback' },
  ];

  return (
    <main className={`main-wrapper ${messages.length > 0 ? 'main-scrolling' : ''} ${isSidebarOpen ? 'sidebar-active' : ''}`}>
      {/* Sidebar Overlay for Mobile */}
      <div className={`sidebar-overlay ${isSidebarOpen ? 'active' : ''}`} onClick={() => setIsSidebarOpen(false)}></div>

      {/* Modern Sidebar */}
      <aside className={`aura-sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <button className="sidebar-collapse" onClick={() => setIsSidebarOpen(false)}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M5 12l7-7m-7 7l7 7"/>
            </svg>
          </button>
          <button className="new-chat-btn">
            <span className="plus-icon">+</span>
            <span>New Chat</span>
            <span className="shortcut-hint">Ctrl K</span>
          </button>
        </div>

        <nav className="sidebar-nav">
          <div className="nav-section">
            {sidebarItems.map((item, i) => (
              <div key={i} className="nav-item">
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
                {item.beta && <span className="beta-tag">Beta</span>}
              </div>
            ))}
          </div>

          <div className="nav-section history-section">
            <div className="section-title">
              <span className="nav-icon">🕒</span>
              <span>Chat History</span>
            </div>
            <p className="history-hint">Log in to sync chat history</p>
          </div>
        </nav>

        <div className="sidebar-footer">
          {footerItems.map((item, i) => (
            <div key={i} className="footer-item">
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
            </div>
          ))}
          <div className="footer-item login-item">
            <div className="user-avatar">👤</div>
            <span className="nav-label">Log In</span>
            <span className="chevron-up">^</span>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="content-container">
        {/* Toggle Button - Only visible when sidebar is closed */}
        {!isSidebarOpen && (
          <button className="sidebar-toggle" onClick={() => setIsSidebarOpen(true)}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="3" y1="12" x2="21" y2="12"></line>
              <line x1="3" y1="6" x2="21" y2="6"></line>
              <line x1="3" y1="18" x2="21" y2="18"></line>
            </svg>
          </button>
        )}

        <header className={`header-section ${messages.length > 0 ? 'header-shrink' : ''}`}>
          <h1 className="gradient-text title-glow main-title">Aura Search</h1>
          {messages.length === 0 && <p className="subtitle">Experience Serene Discovery</p>}
        </header>

        <section className={`chat-container ${messages.length > 0 ? 'chat-visible' : ''}`}>
          {messages.map((msg, index) => (
            <div key={index} className={`message-bubble ${msg.role}`}>
              {msg.role === 'assistant' && <div className="assistant-dot pulse"></div>}
              <div className="message-content">{msg.content}</div>
            </div>
          ))}
          {isLoading && (
            <div className="message-bubble assistant loading">
              <div className="assistant-dot pulse"></div>
              <div className="loading-dots">
                <span>●</span><span>●</span><span>●</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </section>

        <section className={`interaction-area ${messages.length > 0 ? 'bottom-dock' : ''}`}>
          <form onSubmit={handleSendMessage} className="input-frame">
            <div className="input-glow"></div>
            <div className="search-icon-wrapper">
               <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
               </svg>
            </div>
            <input
              type="text"
              className="search-bar"
              placeholder={isLoading ? "Generating response..." : "Search the wilderness..."}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              disabled={isLoading}
              autoFocus
              autoComplete="off"
              id="query-input"
            />
            <div className="mic-wrapper">
              <button type="button" className="action-button mic-button" title="Voice Search">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                  <line x1="12" y1="19" x2="12" y2="23"/>
                  <line x1="8" y1="23" x2="16" y2="23"/>
                </svg>
              </button>
            </div>
            <button type="submit" className="action-button send-button" disabled={isLoading || !query.trim()}>
              <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M7 11L12 6L17 11M12 18V7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </button>
          </form>
        </section>
      </div>

      <style jsx>{`
        .main-wrapper {
          display: flex;
          min-height: 100vh;
          width: 100%;
          position: relative;
          transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .content-container {
          flex: 1;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          position: relative;
          padding: 2rem;
          transition: all 0.5s cubic-bezier(0.23, 1, 0.32, 1);
        }

        /* Sidebar Styles */
        .aura-sidebar {
          width: 280px;
          height: 100vh;
          background: rgba(10, 10, 12, 0.85);
          backdrop-filter: blur(20px);
          border-right: 1px solid rgba(255, 255, 255, 0.1);
          display: flex;
          flex-direction: column;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 100;
          transform: translateX(-100%);
          transition: transform 0.5s cubic-bezier(0.23, 1, 0.32, 1);
          padding: 1.5rem;
        }

        .aura-sidebar.open {
          transform: translateX(0);
        }

        .sidebar-active .content-container {
          padding-left: 300px;
        }

        .sidebar-toggle {
          position: fixed;
          left: 1.5rem;
          top: 1.5rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #fff;
          padding: 0.75rem;
          border-radius: 12px;
          cursor: pointer;
          z-index: 110;
          transition: all 0.3s ease;
        }

        .sidebar-toggle:hover {
          background: rgba(255, 255, 255, 0.1);
          transform: scale(1.05);
        }

        .sidebar-header {
          display: flex;
          align-items: center;
          gap: 1rem;
          margin-bottom: 2rem;
        }

        .sidebar-collapse {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: rgba(255, 255, 255, 0.6);
          padding: 0.6rem;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .sidebar-collapse:hover {
          color: #fff;
          background: rgba(255, 255, 255, 0.1);
          transform: translateX(-2px);
        }

        .new-chat-btn {
          flex: 1;
          padding: 0.85rem 1rem;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(255, 255, 255, 0.1);
          border-radius: 12px;
          color: #fff;
          display: flex;
          align-items: center;
          gap: 0.75rem;
          cursor: pointer;
          font-weight: 500;
          transition: all 0.3s ease;
        }

        .new-chat-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: rgba(255, 255, 255, 0.2);
        }

        .shortcut-hint {
          margin-left: auto;
          background: rgba(255, 255, 255, 0.1);
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 0.7rem;
          color: rgba(255, 255, 255, 0.4);
        }

        .sidebar-nav {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2rem;
          overflow-y: auto;
        }

        .nav-section {
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
        }

        .nav-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          border-radius: 12px;
          color: rgba(255, 255, 255, 0.7);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .nav-item:hover {
          background: rgba(255, 255, 255, 0.05);
          color: #fff;
        }

        .beta-tag {
          font-size: 0.6rem;
          background: rgba(123, 44, 191, 0.3);
          color: #9d4edd;
          padding: 2px 6px;
          border-radius: 4px;
          margin-left: auto;
          text-transform: uppercase;
          font-weight: 700;
        }

        .section-title {
          display: flex;
          align-items: center;
          gap: 1rem;
          color: rgba(255, 255, 255, 0.4);
          font-size: 0.85rem;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          padding: 0 1rem;
        }

        .history-hint {
          padding: 0.5rem 1rem;
          font-size: 0.85rem;
          color: rgba(255, 255, 255, 0.3);
        }

        .sidebar-footer {
          margin-top: auto;
          display: flex;
          flex-direction: column;
          gap: 0.5rem;
          padding-top: 1.5rem;
          border-top: 1px solid rgba(255, 255, 255, 0.05);
        }

        .footer-item {
          display: flex;
          align-items: center;
          gap: 1rem;
          padding: 0.75rem 1rem;
          border-radius: 12px;
          color: rgba(255, 255, 255, 0.6);
          cursor: pointer;
          font-size: 0.9rem;
        }

        .login-item {
          margin-top: 0.5rem;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.05);
        }

        .user-avatar {
          width: 28px;
          height: 28px;
          background: rgba(191, 149, 63, 0.2);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .chevron-up {
          margin-left: auto;
          opacity: 0.4;
        }

        /* Existing Styles Restored/Adjusted */
        .header-section {
          transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
          text-align: center;
          margin-bottom: 2rem;
          z-index: 10;
        }

        .header-shrink {
          position: fixed;
          top: 2rem;
          left: 50%;
          transform: translateX(-50%) scale(0.6);
          margin-bottom: 0;
        }

        .main-title {
          font-size: clamp(3rem, 10vw, 6rem);
          margin: 0;
          border-bottom: 1.5px solid rgba(255, 255, 255, 0.4);
          padding-bottom: 0.5rem;
          margin-bottom: 0.75rem;
          display: inline-block;
          letter-spacing: -0.02em;
        }

        .chat-container {
          width: 100%;
          max-width: 850px;
          flex: 1;
          overflow-y: auto;
          margin: 6rem 0 8rem 0;
          padding: 0 1.5rem;
          display: none;
          flex-direction: column;
          gap: 1.5rem;
          scrollbar-width: none;
          z-index: 5;
        }

        .chat-visible {
          display: flex;
        }

        .message-bubble {
          max-width: 85%;
          padding: 1.25rem 1.75rem;
          border-radius: 24px;
          line-height: 1.6;
          font-weight: 300;
          animation: fadeInUp 0.5s ease-out forwards;
          position: relative;
        }

        .user {
          align-self: flex-end;
          background: rgba(0, 0, 0, 0.3);
          border: 1px solid rgba(255, 255, 255, 0.1);
          color: #fff;
          border-bottom-right-radius: 4px;
          backdrop-filter: blur(10px);
        }

        .assistant {
          align-self: flex-start;
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid rgba(191, 149, 63, 0.2);
          color: rgba(255, 255, 255, 0.95);
          border-bottom-left-radius: 4px;
          padding-left: 3rem;
          backdrop-filter: blur(15px);
        }

        .assistant-dot {
          position: absolute;
          left: 1rem;
          top: 1.5rem;
          width: 8px;
          height: 8px;
          background: var(--gold-gradient);
          border-radius: 50%;
          box-shadow: 0 0 10px rgba(191, 149, 63, 0.8);
        }

        .pulse {
          animation: goldPulse 1.5s infinite alternate;
        }

        .interaction-area {
          width: 100%;
          display: flex;
          justify-content: center;
          z-index: 10;
          transition: all 0.8s cubic-bezier(0.23, 1, 0.32, 1);
        }

        .bottom-dock {
          position: fixed;
          bottom: 2rem;
        }

        .input-frame {
          width: 100%;
          max-width: 800px;
          position: relative;
        }

        .search-bar {
          padding-left: 60px !important;
          padding-right: 120px !important;
        }

        .action-button {
          width: 44px;
          height: 44px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          transition: all 0.3s ease;
          opacity: 0.9;
          position: absolute;
          top: 50%;
          transform: translateY(-50%);
        }

        .mic-button {
          width: 34px;
          height: 34px;
          right: 66px;
          background: rgba(255, 255, 255, 0.08);
          color: var(--gold-text);
          border: 1px solid rgba(191, 149, 63, 0.2);
          padding: 7px;
        }

        .send-button {
          right: 12px;
          background: var(--gold-gradient);
          color: #000;
        }

        .search-icon-wrapper {
          position: absolute;
          left: 20px;
          top: 50%;
          transform: translateY(-50%);
          color: rgba(255, 255, 255, 0.4);
          z-index: 15;
        }

        .search-icon {
          width: 20px;
          height: 20px;
        }

        @keyframes goldPulse {
          from { transform: scale(1); opacity: 1; }
          to { transform: scale(1.5); opacity: 0.5; }
        }

        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }

        /* Mobile Adjustments */
        @media (max-width: 768px) {
          .sidebar-active .content-container {
            padding-left: 2rem;
          }
          .aura-sidebar {
            width: 80%;
            max-width: 320px;
          }
        }
      `}</style>
    </main>
  );
}
