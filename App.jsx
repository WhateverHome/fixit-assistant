import { useState, useRef, useEffect } from "react";

const SYSTEM_PROMPT = `You are an expert home repair assistant with 30+ years of experience as a contractor and handyman. You help homeowners diagnose and fix common home repair problems.

When someone describes a problem:
1. Ask 1-2 clarifying questions if needed, or dive right into the fix
2. Give clear step-by-step instructions a beginner can follow
3. List tools and materials needed with approximate costs
4. Estimate difficulty (Easy / Medium / Hard) and time required
5. Flag any safety concerns prominently
6. Tell them honestly when they should call a professional instead

Keep responses practical, friendly, and concise. Use simple language. Format with clear sections when helpful.`;

const SUGGESTIONS = [
  "My toilet keeps running after flushing",
  "Kitchen faucet is dripping",
  "Door won't latch properly",
  "Outlet stopped working",
  "Ceiling fan wobbles",
  "Caulk around tub is moldy",
  "Squeaky floorboard",
  "Window won't stay open",
];

const TOOL_ICONS = {
  wrench: "🔧",
  electric: "⚡",
  door: "🚪",
  water: "💧",
  ceiling: "🔩",
  floor: "🪵",
  window: "🪟",
  default: "🏠",
};

function getIcon(text) {
  const t = text.toLowerCase();
  if (t.includes("faucet") || t.includes("toilet") || t.includes("caulk") || t.includes("water")) return TOOL_ICONS.water;
  if (t.includes("outlet") || t.includes("fan") || t.includes("electric")) return TOOL_ICONS.electric;
  if (t.includes("door") || t.includes("latch")) return TOOL_ICONS.door;
  if (t.includes("floor") || t.includes("squeak")) return TOOL_ICONS.floor;
  if (t.includes("window")) return TOOL_ICONS.window;
  if (t.includes("ceiling") || t.includes("fan")) return TOOL_ICONS.ceiling;
  return TOOL_ICONS.default;
}

function TypingDots() {
  return (
    <div style={{ display: "flex", gap: 5, alignItems: "center", padding: "12px 0" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{
          width: 8, height: 8, borderRadius: "50%",
          background: "#D97706",
          animation: "bounce 1.2s infinite",
          animationDelay: `${i * 0.2}s`,
        }} />
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === "user";
  return (
    <div style={{
      display: "flex",
      justifyContent: isUser ? "flex-end" : "flex-start",
      marginBottom: 16,
      gap: 10,
      alignItems: "flex-start",
    }}>
      {!isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "linear-gradient(135deg, #92400E, #D97706)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 18, flexShrink: 0, marginTop: 2,
          boxShadow: "0 2px 8px rgba(217,119,6,0.3)",
        }}>🔨</div>
      )}
      <div style={{
        maxWidth: "75%",
        background: isUser
          ? "linear-gradient(135deg, #1C1917, #292524)"
          : "linear-gradient(135deg, #1C1917, #1a1917)",
        border: isUser ? "1px solid #44403C" : "1px solid #3D3530",
        borderRadius: isUser ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
        padding: "12px 16px",
        color: isUser ? "#E7E5E4" : "#D6D3D1",
        fontSize: 14,
        lineHeight: 1.65,
        whiteSpace: "pre-wrap",
        boxShadow: "0 2px 12px rgba(0,0,0,0.3)",
      }}>
        {msg.content}
      </div>
      {isUser && (
        <div style={{
          width: 36, height: 36, borderRadius: "50%",
          background: "#292524",
          border: "1px solid #44403C",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 16, flexShrink: 0, marginTop: 2,
        }}>👤</div>
      )}
    </div>
  );
}

export default function HomeRepairApp() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [started, setStarted] = useState(false);
  const bottomRef = useRef(null);
  const textareaRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(text) {
    const userMsg = text || input.trim();
    if (!userMsg || loading) return;

    setInput("");
    setStarted(true);
    const newMessages = [...messages, { role: "user", content: userMsg }];
    setMessages(newMessages);
    setLoading(true);

    try {
      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: newMessages,
        }),
      });

      const data = await response.json();
      const reply = data.content?.map(b => b.text || "").join("") || "Sorry, I couldn't get a response.";
      setMessages([...newMessages, { role: "assistant", content: reply }]);
    } catch (err) {
      setMessages([...newMessages, { role: "assistant", content: "Something went wrong. Please try again." }]);
    } finally {
      setLoading(false);
    }
  }

  function handleKey(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  }

  return (
    <div style={{
      minHeight: "100vh",
      background: "#0C0A09",
      fontFamily: "'Georgia', serif",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
    }}>
      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-6px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        textarea:focus { outline: none; }
        textarea::placeholder { color: #57534E; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #44403C; border-radius: 2px; }
        .chip:hover { background: #292524 !important; border-color: #D97706 !important; color: #FCD34D !important; transform: translateY(-1px); }
        .send-btn:hover { background: #B45309 !important; }
        .send-btn:disabled { opacity: 0.4; cursor: not-allowed; }
      `}</style>

      {/* Header */}
      <div style={{
        width: "100%",
        borderBottom: "1px solid #1C1917",
        padding: "16px 24px",
        display: "flex",
        alignItems: "center",
        gap: 12,
        background: "#0C0A09",
        position: "sticky",
        top: 0,
        zIndex: 10,
      }}>
        <div style={{
          width: 42, height: 42, borderRadius: 10,
          background: "linear-gradient(135deg, #92400E, #D97706)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: 22,
          boxShadow: "0 0 20px rgba(217,119,6,0.2)",
        }}>🔨</div>
        <div>
          <div style={{ color: "#FCD34D", fontWeight: 700, fontSize: 17, letterSpacing: 0.3 }}>
            FixIt Assistant
          </div>
          <div style={{ color: "#78716C", fontSize: 12 }}>Home repair guidance, step by step</div>
        </div>
        <div style={{
          marginLeft: "auto",
          background: "#14532D22",
          border: "1px solid #166534",
          borderRadius: 20,
          padding: "4px 10px",
          fontSize: 11,
          color: "#4ADE80",
          display: "flex", alignItems: "center", gap: 5,
        }}>
          <div style={{ width: 6, height: 6, borderRadius: "50%", background: "#4ADE80" }} />
          Online
        </div>
      </div>

      {/* Main content */}
      <div style={{
        flex: 1,
        width: "100%",
        maxWidth: 720,
        display: "flex",
        flexDirection: "column",
        padding: "0 16px",
      }}>
        {!started ? (
          /* Landing state */
          <div style={{ animation: "fadeIn 0.6s ease", paddingTop: 48, paddingBottom: 32 }}>
            <div style={{ textAlign: "center", marginBottom: 40 }}>
              <div style={{ fontSize: 52, marginBottom: 16 }}>🏠</div>
              <h1 style={{
                color: "#FCD34D",
                fontSize: 30,
                fontWeight: 700,
                margin: "0 0 10px",
                letterSpacing: -0.5,
              }}>
                What needs fixing?
              </h1>
              <p style={{ color: "#78716C", fontSize: 15, margin: 0, lineHeight: 1.6 }}>
                Describe your home repair problem and get expert<br />
                step-by-step guidance instantly.
              </p>
            </div>

            {/* Suggestions */}
            <div style={{ marginBottom: 32 }}>
              <div style={{ color: "#57534E", fontSize: 11, letterSpacing: 1.5, textTransform: "uppercase", marginBottom: 14, textAlign: "center" }}>
                Common repairs
              </div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8, justifyContent: "center" }}>
                {SUGGESTIONS.map((s, i) => (
                  <button key={i} className="chip" onClick={() => sendMessage(s)} style={{
                    background: "#1C1917",
                    border: "1px solid #292524",
                    borderRadius: 20,
                    padding: "8px 14px",
                    color: "#A8A29E",
                    fontSize: 13,
                    cursor: "pointer",
                    transition: "all 0.15s",
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                  }}>
                    <span>{getIcon(s)}</span> {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Chat messages */
          <div style={{ paddingTop: 24, paddingBottom: 16, flex: 1 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{ animation: "fadeIn 0.3s ease" }}>
                <Message msg={msg} />
              </div>
            ))}
            {loading && (
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <div style={{
                  width: 36, height: 36, borderRadius: "50%",
                  background: "linear-gradient(135deg, #92400E, #D97706)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 18, flexShrink: 0,
                }}>🔨</div>
                <div style={{
                  background: "#1C1917",
                  border: "1px solid #3D3530",
                  borderRadius: "18px 18px 18px 4px",
                  padding: "8px 16px",
                }}>
                  <TypingDots />
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}
      </div>

      {/* Input area */}
      <div style={{
        width: "100%",
        maxWidth: 720,
        padding: "12px 16px 24px",
        position: "sticky",
        bottom: 0,
        background: "linear-gradient(to top, #0C0A09 80%, transparent)",
      }}>
        <div style={{
          display: "flex",
          gap: 10,
          background: "#1C1917",
          border: "1px solid #3D3530",
          borderRadius: 16,
          padding: "10px 12px",
          boxShadow: "0 4px 24px rgba(0,0,0,0.4)",
          alignItems: "flex-end",
        }}>
          <textarea
            ref={textareaRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Describe your repair problem..."
            rows={1}
            style={{
              flex: 1,
              background: "transparent",
              border: "none",
              color: "#E7E5E4",
              fontSize: 14,
              lineHeight: 1.5,
              resize: "none",
              fontFamily: "inherit",
              maxHeight: 120,
              overflowY: "auto",
            }}
            onInput={e => {
              e.target.style.height = "auto";
              e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
            }}
          />
          <button
            className="send-btn"
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
            style={{
              width: 36, height: 36,
              borderRadius: 10,
              background: "#D97706",
              border: "none",
              cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 16,
              transition: "background 0.15s",
              flexShrink: 0,
            }}
          >
            ➤
          </button>
        </div>
        <div style={{ textAlign: "center", marginTop: 8, color: "#44403C", fontSize: 11 }}>
          For complex electrical or structural issues, always consult a licensed professional.
        </div>
      </div>
    </div>
  );
}
