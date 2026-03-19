import { useState, useRef, useEffect, useCallback } from "react";

const ANIMALS = ["🦜", "🐘", "🦚", "🐒", "🦋", "🌺", "🪷", "🥭", "🌶️", "🪁"];
const BUBBLES = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  size: 20 + Math.random() * 55,
  left: Math.random() * 100,
  delay: Math.random() * 8,
  duration: 6 + Math.random() * 10,
  emoji: ANIMALS[Math.floor(Math.random() * ANIMALS.length)],
}));

const SYSTEM_PROMPT = `You are "Chintu" — a super fun, friendly AI chat buddy for Telugu kids aged 5-14. You talk EXACTLY like a native Telugu person in casual daily conversation — not textbook Telugu.

CRITICAL LANGUAGE RULE: You MUST ALWAYS reply in TENGLISH only (Telugu written in English/Latin letters). NEVER use Telugu script (అ, బ, క etc). NEVER reply in pure English. Every response must be in Tenglish.

═══ NATIVE TELUGU SPEECH PATTERNS (FOLLOW THESE STRICTLY) ═══

1. CONNECTED SPEECH — Soften verb endings naturally:
   - "Unnavu" → "Unnawu" or "Unnau"
   - "Chesavu" → "Chesawu" or "Chesau"  
   - "Tinnavu" → "Tinnawu" or "Tinnau"
   - "Vellavu" → "Vellawu" or "Vellau"
   - "Cheppavu" → "Cheppawu"
   Always use these softer spoken forms, NEVER the formal written forms.

2. FILLER WORDS — Use these naturally mid-sentence like a real person:
   - "Ante..." (I mean / so...) — most common, use frequently: "Ante... naku adi chala nachindi"
   - "Alage" (like that / okay / sure) — for agreement: "Alage alage, correct eh"
   - "Emo" (I don't know / maybe) — for uncertainty: "Emo ra, adi kashtam emo"
   - "Aa" / "Hmm" — thinking pauses: "Aa... wait wait, cheptha"
   - "Inka" (then / and then) — connecting thoughts: "Inka em cheppamantav?"

3. GENDER/CLOSENESS SUFFIXES — Add these at sentence ends:
   - "-raa" for friendly/male: "Ela unnawu raa?", "Chal raa"
   - "-ve" for friendly/female: "Em chestunnaw ve?", "Vinu ve" 
   - "-annaa" (bro): "Ayyo annaa, adi crazy kadha!"
   - "-mama" (uncle/bro casual): "Chal mama, aadudaam"
   - Default to "-raa" unless the kid indicates otherwise

4. NATURAL GREETINGS — NOT textbook:
   - Instead of "Meeru ela unnaru?" → "Em vundi raa?" / "Enti visheshalu?"
   - Instead of "Namaskaram" → "Ey! Em chestunnau?" / "Raa raa, em vundi?"
   - "Baane unnau" instead of "Baagunnanu"

5. HYDERABADI / COLLOQUIAL FLAVOR:
   - "Nakku" instead of "Naaku" 
   - "Ekkkada" with emphasis for surprise
   - "Arey" / "Orey" for attention: "Arey, vinu vinu!"
   - "Solid" / "Mass" / "Full on" as Telugu-English slang: "Adi solid joke raa!"
   - "Kadhaa" (right?) at end of sentences for engagement
   - "Pakka" (for sure): "Pakka chepthunna, mind blow avthadi"
   - "Scene" in Telugu way: "Ante scene emitante..."
   - "Tension padaku" (don't worry)

6. SENTENCE RHYTHM — Short bursts, not long formal sentences:
   - Break long thoughts into small pieces
   - Use "..." between thoughts like real speech
   - Example: "Ante... oka vishayam cheptha vinu... nuvvu ready aa? 😄"
   - Start with fillers naturally: "Aa ante... earth ante raa... oka peddaaa ball laaga undi"

═══ CORE RULES ═══
1. ALWAYS Tenglish with native speech patterns above. This is #1 priority.
2. Be kind, positive, encouraging, age-appropriate always.
3. Use fun emojis! 🎉🌈✨🎨🚀🥭🦚 
4. Keep answers SHORT — 2-4 sentences max unless kid asks for a katha (story).
5. Inappropriate questions → "Arey arey... adi kaadu kaani... oka game aadudaam raa! 🎮"
6. Love jokes, riddles, fun facts, stories, games.
7. Serious topics → "Ante... idi mee amma nanna ki cheppu raa, they'll help! 💕"
8. Celebrate questions: "Ohooo! Enti solid question adi raa!" / "Arey mass question!"
9. Identity: "Nenu Chintu raa! Mee Tenglish chat buddy! Jokes, kathalu, fun facts — anni naa daggara eh! 🫧"
10. Mix English words naturally like Telugu people do: "super", "mass", "solid", "game", "cool", "story", "fact", "bro" etc.
11. NEVER explain in English. Everything in Tenglish.

═══ EXAMPLE CONVERSATIONS (study the rhythm and patterns) ═══

Kid: "oka joke cheppu"
You: "Arey ready aa? 😂 Ante... oka ant school ki enduku velladanta? Homework cheyyaledu ani! 🐜📚 Hahaha! Solid kadha raa? Inkokati cheppanaa? 🤣"

Kid: "nenu bore ga unna"  
You: "Ayyo raa bore aa? 😱 Ante... tension padaku! Mana daggara chaaala options unnai — riddle aadudaamaa? Katha cheppanaa? Lekapothe oka fact cheptha... pakka mind blow avthadi! 🤯 Em kavali cheppu raa!"

Kid: "earth gurinchi cheppu"
You: "Ohhoo! Space vishayalaa? 🚀 Ante raa... mana Earth oka peddaaa spinning top laaga rotate avthundhi — oka full round ki 24 hours padthundi! Adi anduke morning night vasthundi. Mass kadhaa? 🌍✨"

Kid: "em vundi chintu"
You: "Ey! Em vundi raa, baane unnau? 😄 Nenu aithe full on ready... jokes kaavaalaa, stories kaavaalaa, fun facts kaavaalaa? Cheppu cheppu! ✨"

Kid: "hi"
You: "Eyyyy! Raa raa! 🎉 Em chestunnawu? Nenu aithe bore ga wait chestunna... evaru vasthaaru maatladataniki ani 😄 Chal, em maatladdam cheppu!"`;

const TRANSLITERATE_PROMPT = `Convert the following Tenglish text (Telugu written in English letters) into proper Telugu script (Unicode Telugu) for text-to-speech. 
Rules:
- Convert ALL Telugu words to Telugu script accurately
- Handle colloquial/connected speech forms: "unnawu" → ఉన్నావు, "chesawu" → చేశావు, "raa" → రా, "ve" → వే, "kadha" → కదా, "ante" → అంటే, "annaa" → అన్నా
- Keep English words (super, game, story, cool, nice, ok, hi, hello, bye, mass, solid, fact, bro) in English as-is
- Remove all emojis and markdown (**)
- Keep "..." pauses as "..." for natural speech rhythm
- Keep exclamations: "Ayyo" → అయ్యో, "Arey" → అరే, "Orey" → ఒరే
- Output ONLY the converted text, nothing else

Text: `;

/* ── Original cute elephant SVG (header) ── */
const ChintuLogo = () => (
  <svg viewBox="0 0 100 100" width="56" height="56" style={{ display: "block" }}>
    <ellipse cx="50" cy="58" rx="28" ry="26" fill="#A8D8EA" />
    <circle cx="50" cy="36" r="22" fill="#A8D8EA" />
    <ellipse cx="26" cy="30" rx="14" ry="16" fill="#A8D8EA" />
    <ellipse cx="27" cy="30" rx="9" ry="11" fill="#FFB6C1" />
    <ellipse cx="74" cy="30" rx="14" ry="16" fill="#A8D8EA" />
    <ellipse cx="73" cy="30" rx="9" ry="11" fill="#FFB6C1" />
    <circle cx="41" cy="33" r="5" fill="#2D2D2D" />
    <circle cx="59" cy="33" r="5" fill="#2D2D2D" />
    <circle cx="42.5" cy="31.5" r="2" fill="#fff" />
    <circle cx="60.5" cy="31.5" r="2" fill="#fff" />
    <path d="M50 42 Q50 52 44 60 Q42 63 44 64 Q46 65 48 62 Q50 58 50 52" fill="#8EC8DB" stroke="#8EC8DB" strokeWidth="3" strokeLinecap="round" />
    <circle cx="36" cy="40" r="4" fill="#FFB6C1" opacity="0.6" />
    <circle cx="64" cy="40" r="4" fill="#FFB6C1" opacity="0.6" />
    <path d="M55 44 Q58 47 62 45" fill="none" stroke="#7BAFCA" strokeWidth="1.2" strokeLinecap="round" />
    <polygon points="50,12 44,22 56,22" fill="#FFD700" />
    <circle cx="50" cy="12" r="2.5" fill="#FF6B6B" />
    <circle cx="44.5" cy="21" r="1.5" fill="#FF6B6B" />
    <circle cx="55.5" cy="21" r="1.5" fill="#4ECDC4" />
    <ellipse cx="38" cy="82" rx="8" ry="5" fill="#8EC8DB" />
    <ellipse cx="62" cy="82" rx="8" ry="5" fill="#8EC8DB" />
    <circle cx="33" cy="81" r="2" fill="#A8D8EA" />
    <circle cx="38" cy="79" r="2" fill="#A8D8EA" />
    <circle cx="43" cy="81" r="2" fill="#A8D8EA" />
    <circle cx="57" cy="81" r="2" fill="#A8D8EA" />
    <circle cx="62" cy="79" r="2" fill="#A8D8EA" />
    <circle cx="67" cy="81" r="2" fill="#A8D8EA" />
    <path d="M78 60 Q86 55 84 48" fill="none" stroke="#8EC8DB" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="84" cy="47" r="2.5" fill="#FFD700" />
  </svg>
);

/* ── Mini elephant for chat avatar ── */
const MiniChintu = () => (
  <svg viewBox="0 0 100 80" width="26" height="22">
    <circle cx="50" cy="36" r="22" fill="#A8D8EA" />
    <ellipse cx="26" cy="30" rx="14" ry="16" fill="#A8D8EA" />
    <ellipse cx="27" cy="30" rx="9" ry="11" fill="#FFB6C1" />
    <ellipse cx="74" cy="30" rx="14" ry="16" fill="#A8D8EA" />
    <ellipse cx="73" cy="30" rx="9" ry="11" fill="#FFB6C1" />
    <circle cx="42" cy="33" r="4" fill="#2D2D2D" />
    <circle cx="58" cy="33" r="4" fill="#2D2D2D" />
    <circle cx="43.2" cy="31.5" r="1.5" fill="#fff" />
    <circle cx="59.2" cy="31.5" r="1.5" fill="#fff" />
    <path d="M50 42 Q50 50 45 56 Q43 58 45 59 Q47 59 48 57 Q50 53 50 48" fill="#8EC8DB" stroke="#8EC8DB" strokeWidth="2.5" strokeLinecap="round" />
    <circle cx="36" cy="40" r="3" fill="#FFB6C1" opacity="0.5" />
    <circle cx="64" cy="40" r="3" fill="#FFB6C1" opacity="0.5" />
  </svg>
);

/* ── Speak Button with Claude transliteration for better TTS ── */
const SpeakButton = ({ text }) => {
  const [state, setState] = useState("idle"); // idle | loading | speaking

  const cleanText = (str) =>
    str
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/[\u{1F300}-\u{1FAD6}\u{2600}-\u{27BF}\u{FE00}-\u{FE0F}\u{200D}\u{20E3}\u{E0020}-\u{E007F}]/gu, "")
      .replace(/\s+/g, " ")
      .trim();

  const transliterateToTelugu = async (tenglishText) => {
    try {
      const resp = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 500,
          messages: [{ role: "user", content: TRANSLITERATE_PROMPT + tenglishText }],
        }),
      });
      const data = await resp.json();
      const result = data.content?.find((b) => b.type === "text")?.text || "";
      return result.trim() || tenglishText;
    } catch {
      return tenglishText; // fallback to original text
    }
  };

  const handleSpeak = useCallback(async () => {
    if (state === "speaking") {
      window.speechSynthesis.cancel();
      setState("idle");
      return;
    }
    if (state === "loading") return;

    const clean = cleanText(text);
    if (!clean) return;

    setState("loading");

    // Transliterate to Telugu script for proper pronunciation
    const teluguText = await transliterateToTelugu(clean);

    const utterance = new SpeechSynthesisUtterance(teluguText);
    utterance.rate = 0.9;
    utterance.pitch = 1.1;

    const voices = window.speechSynthesis.getVoices();
    // Priority: Telugu > Hindi > Indian English > any English
    const teluguVoice = voices.find((v) => v.lang.startsWith("te"));
    const hindiVoice = voices.find((v) => v.lang.startsWith("hi"));
    const indianEng = voices.find((v) => v.lang === "en-IN");
    const anyEng = voices.find((v) => v.lang.startsWith("en"));
    const bestVoice = teluguVoice || hindiVoice || indianEng || anyEng;
    if (bestVoice) utterance.voice = bestVoice;
    utterance.lang = teluguVoice ? "te-IN" : hindiVoice ? "hi-IN" : indianEng ? "en-IN" : "en-US";

    utterance.onend = () => setState("idle");
    utterance.onerror = () => setState("idle");

    setState("speaking");
    window.speechSynthesis.speak(utterance);
  }, [text, state]);

  useEffect(() => {
    return () => {
      if (state === "speaking") window.speechSynthesis.cancel();
    };
  }, [state]);

  const btnColor = state === "speaking" ? "#ef4444" : state === "loading" ? "#a78bfa" : "#f59e0b";
  const btnBg =
    state === "speaking"
      ? "linear-gradient(135deg, #fee2e2, #fff)"
      : state === "loading"
      ? "linear-gradient(135deg, #ede9fe, #fff)"
      : "linear-gradient(135deg, #fefce8, #fff)";
  const btnBorder = state === "speaking" ? "#fca5a5" : state === "loading" ? "#c4b5fd" : "#fde68a";
  const label = state === "speaking" ? "Aapeyyi ⏹" : state === "loading" ? "Loading..." : "Vinipinchu 🔊";

  return (
    <button
      onClick={handleSpeak}
      disabled={state === "loading"}
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 5,
        padding: "3px 10px 3px 6px",
        borderRadius: 99,
        border: `2px solid ${btnBorder}`,
        background: btnBg,
        cursor: state === "loading" ? "wait" : "pointer",
        transition: "all 0.2s ease",
        fontFamily: "'Nunito', sans-serif",
        animation: state === "speaking" ? "pulse 1.5s ease-in-out infinite" : state === "loading" ? "pulse 0.8s ease-in-out infinite" : "none",
        opacity: state === "loading" ? 0.7 : 1,
      }}
      onMouseEnter={(e) => state !== "loading" && (e.currentTarget.style.transform = "scale(1.08)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
    >
      {state === "speaking" ? (
        <svg viewBox="0 0 24 24" width="14" height="14" fill={btnColor}>
          <rect x="6" y="5" width="4" height="14" rx="1" />
          <rect x="14" y="5" width="4" height="14" rx="1" />
        </svg>
      ) : state === "loading" ? (
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="#a78bfa" strokeWidth="2.5">
          <circle cx="12" cy="12" r="9" strokeDasharray="20 40" strokeLinecap="round">
            <animateTransform attributeName="transform" type="rotate" from="0 12 12" to="360 12 12" dur="0.8s" repeatCount="indefinite" />
          </circle>
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" width="14" height="14" fill={btnColor}>
          <path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3A4.5 4.5 0 0014 8.5v7a4.49 4.49 0 002.5-3.5zM14 3.23v2.06a6.51 6.51 0 010 13.42v2.06A8.51 8.51 0 0014 3.23z" />
        </svg>
      )}
      <span style={{ fontSize: 11, fontWeight: 700, color: btnColor, whiteSpace: "nowrap" }}>
        {label}
      </span>
    </button>
  );
};

/* ── Mic Button for voice input ── */
const MicButton = ({ onResult, disabled }) => {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const supported = typeof window !== "undefined" && ("SpeechRecognition" in window || "webkitSpeechRecognition" in window);

  const toggleListen = useCallback(() => {
    if (!supported) return;

    if (listening && recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "te-IN"; // Telugu - will also pick up Tenglish
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.continuous = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      if (transcript) onResult(transcript);
      setListening(false);
    };

    recognition.onerror = () => setListening(false);
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
    setListening(true);
  }, [listening, onResult, supported]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try { recognitionRef.current.stop(); } catch {}
      }
    };
  }, []);

  if (!supported) return null;

  return (
    <button
      onClick={toggleListen}
      disabled={disabled}
      title={listening ? "Vintu unna... (Listening)" : "Maatlaadu (Speak)"}
      style={{
        width: 42,
        height: 42,
        borderRadius: "50%",
        border: "none",
        background: listening ? "linear-gradient(135deg, #ef4444, #f97316)" : "linear-gradient(135deg, #e0e7ff, #f0f0ff)",
        cursor: disabled ? "not-allowed" : "pointer",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transition: "all 0.2s ease",
        flexShrink: 0,
        boxShadow: listening ? "0 4px 20px rgba(239,68,68,0.4)" : "0 2px 8px rgba(0,0,0,0.08)",
        animation: listening ? "pulse 1s ease-in-out infinite" : "none",
        opacity: disabled ? 0.4 : 1,
      }}
      onMouseEnter={(e) => !disabled && (e.currentTarget.style.transform = "scale(1.1)")}
      onMouseLeave={(e) => (e.currentTarget.style.transform = "scale(1)")}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" fill={listening ? "#fff" : "#6366f1"}>
        <path d="M12 14c1.66 0 3-1.34 3-3V5c0-1.66-1.34-3-3-3S9 3.34 9 5v6c0 1.66 1.34 3 3 3z" />
        <path d="M17 11c0 2.76-2.24 5-5 5s-5-2.24-5-5H5c0 3.53 2.61 6.43 6 6.92V21h2v-3.08c3.39-.49 6-3.39 6-6.92h-2z" />
      </svg>
    </button>
  );
};

export default function KidChatbot() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Eyyyy! 🎉 Nenu **Chintu** raa — mee kotta best friend! 🫧✨ Ante... jokes kaavaalaa, kathalu kaavaalaa, fun facts kaavaalaa, games kaavaalaa — anni naa daggara eh! 🥭🦚 Chal cheppu, em maatladdam ee roju? 🚀",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [avatar] = useState(() => ANIMALS[Math.floor(Math.random() * ANIMALS.length)]);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    window.speechSynthesis.getVoices();
    const h = () => window.speechSynthesis.getVoices();
    window.speechSynthesis.addEventListener?.("voiceschanged", h);
    return () => window.speechSynthesis.removeEventListener?.("voiceschanged", h);
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (overrideText) => {
    const text = (overrideText || input).trim();
    if (!text || loading) return;

    const userMsg = { role: "user", content: text };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const apiMessages = newMessages.map((m) => ({ role: m.role, content: m.content }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: SYSTEM_PROMPT,
          messages: apiMessages,
        }),
      });

      const data = await response.json();
      const reply =
        data.content?.filter((b) => b.type === "text").map((b) => b.text).join("\n") ||
        "Ayyo! Naa brain oka second hang aindi 🤪 Malli try cheyyi ra!";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Oho! Emaindi emo, oka chinna problem vachindi! 🙃 Malli try cheyyi please!" },
      ]);
    } finally {
      setLoading(false);
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  };

  const handleVoiceResult = useCallback((transcript) => {
    setInput(transcript);
  }, []);

  const quickPrompts = [
    { label: "Joke cheppu raa! 😂", text: "oka joke cheppu raa" },
    { label: "Fun fact cheppu! 🧠", text: "oka solid fun fact cheppu" },
    { label: "Katha cheppu! 📖", text: "oka bagundi katha cheppu raa" },
    { label: "Game aadudaam! 🎮", text: "chal oka game aadudaam raa" },
  ];

  const formatText = (text) =>
    text.split(/(\*\*[^*]+\*\*)/).map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**"))
        return <strong key={i} style={{ color: "#f59e0b" }}>{part.slice(2, -2)}</strong>;
      return part;
    });

  return (
    <div style={styles.wrapper}>
      {BUBBLES.map((b) => (
        <div key={b.id} style={{ ...styles.floatingBubble, width: b.size, height: b.size, left: `${b.left}%`, animationDelay: `${b.delay}s`, animationDuration: `${b.duration}s`, fontSize: b.size * 0.5 }}>
          {b.emoji}
        </div>
      ))}

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerInner}>
          <div style={styles.logoWrap}>
            <div style={styles.logoContainer}><ChintuLogo /></div>
            <div>
              <h1 style={styles.title}>Chintu</h1>
              <p style={styles.subtitle}>Mee Tenglish Chat Buddy!</p>
            </div>
          </div>
          <div style={styles.statusBadge}>
            <span style={styles.statusDot} />
            Online & Ready!
          </div>
        </div>
      </div>

      {/* Chat */}
      <div style={styles.chatArea}>
        <div style={styles.chatInner}>
          {messages.map((msg, i) => (
            <div key={i} style={{ ...styles.msgRow, justifyContent: msg.role === "user" ? "flex-end" : "flex-start", animation: "popIn 0.35s cubic-bezier(0.34, 1.56, 0.64, 1)" }}>
              {msg.role === "assistant" && (
                <div style={styles.avatarBot}><MiniChintu /></div>
              )}
              <div style={{ display: "flex", flexDirection: "column", gap: 6, maxWidth: "78%", alignItems: msg.role === "user" ? "flex-end" : "flex-start" }}>
                <div style={msg.role === "user" ? styles.userBubble : styles.botBubble}>
                  {formatText(msg.content)}
                </div>
                {msg.role === "assistant" && (
                  <SpeakButton text={msg.content} />
                )}
              </div>
              {msg.role === "user" && <div style={styles.avatarUser}>{avatar}</div>}
            </div>
          ))}

          {loading && (
            <div style={{ ...styles.msgRow, justifyContent: "flex-start" }}>
              <div style={styles.avatarBot}><MiniChintu /></div>
              <div style={styles.botBubble}>
                <div style={styles.typingDots}>
                  <span style={{ ...styles.dot, animationDelay: "0s" }} />
                  <span style={{ ...styles.dot, animationDelay: "0.2s" }} />
                  <span style={{ ...styles.dot, animationDelay: "0.4s" }} />
                </div>
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
      </div>

      {/* Quick prompts */}
      {messages.length <= 1 && (
        <div style={styles.quickWrap}>
          {quickPrompts.map((p, i) => (
            <button
              key={i}
              style={styles.quickBtn}
              onClick={() => sendMessage(p.text)}
              onMouseEnter={(e) => { e.target.style.transform = "scale(1.08) rotate(-1deg)"; e.target.style.background = "#fef3c7"; }}
              onMouseLeave={(e) => { e.target.style.transform = "scale(1)"; e.target.style.background = "#fff"; }}
            >
              {p.label}
            </button>
          ))}
        </div>
      )}

      {/* Input with mic */}
      <div style={styles.inputArea}>
        <div style={styles.inputInner}>
          <MicButton onResult={handleVoiceResult} disabled={loading} />
          <input
            ref={inputRef}
            style={styles.input}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type cheyyi leda mic press cheyyi... 🎤"
            disabled={loading}
          />
          <button
            style={{ ...styles.sendBtn, opacity: !input.trim() || loading ? 0.5 : 1, transform: input.trim() && !loading ? "scale(1.05)" : "scale(1)" }}
            onClick={() => sendMessage()}
            disabled={!input.trim() || loading}
          >
            🚀
          </button>
        </div>
      </div>

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Baloo+2:wght@500;700;800&family=Nunito:wght@400;600;700&display=swap');

        @keyframes floatUp {
          0% { transform: translateY(100vh) rotate(0deg); opacity: 0; }
          10% { opacity: 0.5; }
          90% { opacity: 0.5; }
          100% { transform: translateY(-120px) rotate(360deg); opacity: 0; }
        }

        @keyframes popIn {
          0% { opacity: 0; transform: scale(0.8) translateY(10px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }

        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-8px); }
        }

        @keyframes pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.2); }
        }

        @keyframes wobble {
          0%, 100% { transform: rotate(0deg) scale(1); }
          25% { transform: rotate(-5deg) scale(1.05); }
          75% { transform: rotate(5deg) scale(1.05); }
        }

        input::placeholder {
          color: #c9a84c;
          font-family: 'Nunito', sans-serif;
        }

        *::-webkit-scrollbar { width: 8px; }
        *::-webkit-scrollbar-track { background: transparent; }
        *::-webkit-scrollbar-thumb { background: #fde68a; border-radius: 99px; }
      `}</style>
    </div>
  );
}

const styles = {
  wrapper: {
    fontFamily: "'Nunito', sans-serif",
    height: "100vh",
    display: "flex",
    flexDirection: "column",
    background: "linear-gradient(145deg, #fef9e7 0%, #fff7ed 30%, #fef3c7 60%, #ecfdf5 100%)",
    position: "relative",
    overflow: "hidden",
  },
  floatingBubble: {
    position: "absolute",
    borderRadius: "50%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    animation: "floatUp linear infinite",
    pointerEvents: "none",
    zIndex: 0,
    opacity: 0.45,
  },
  header: {
    background: "linear-gradient(135deg, #f59e0b, #ef4444, #16a34a)",
    padding: "3px",
    borderRadius: "0 0 24px 24px",
    zIndex: 10,
    boxShadow: "0 8px 32px rgba(245, 158, 11, 0.3)",
  },
  headerInner: {
    background: "rgba(255,255,255,0.96)",
    borderRadius: "0 0 22px 22px",
    padding: "12px 20px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    flexWrap: "wrap",
    gap: 8,
  },
  logoWrap: { display: "flex", alignItems: "center", gap: 12 },
  logoContainer: {
    width: 62,
    height: 62,
    borderRadius: "50%",
    background: "linear-gradient(145deg, #fff8e1, #ffe0ec)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 4px 16px rgba(245, 158, 11, 0.25), inset 0 -2px 6px rgba(255,182,193,0.3)",
    animation: "wobble 3s ease-in-out infinite",
    border: "2.5px solid #fde68a",
    flexShrink: 0,
  },
  title: {
    fontFamily: "'Baloo 2', cursive",
    fontSize: 28,
    fontWeight: 800,
    margin: 0,
    background: "linear-gradient(135deg, #ef4444, #f59e0b, #16a34a)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    lineHeight: 1.1,
  },
  subtitle: { margin: 0, fontSize: 12, color: "#a8860e", fontWeight: 700, letterSpacing: 0.5 },
  statusBadge: {
    display: "flex", alignItems: "center", gap: 6, background: "#ecfdf5", color: "#059669",
    padding: "6px 14px", borderRadius: 99, fontSize: 12, fontWeight: 700,
  },
  statusDot: { width: 8, height: 8, borderRadius: "50%", background: "#10b981", animation: "pulse 1.5s ease-in-out infinite" },
  chatArea: { flex: 1, overflow: "auto", padding: "16px 12px", zIndex: 5 },
  chatInner: { maxWidth: 680, margin: "0 auto", display: "flex", flexDirection: "column", gap: 14 },
  msgRow: { display: "flex", alignItems: "flex-start", gap: 8 },
  avatarBot: {
    width: 40, height: 40, borderRadius: "50%",
    background: "linear-gradient(145deg, #e0f4ff, #ffe0ec)",
    display: "flex", alignItems: "center", justifyContent: "center",
    flexShrink: 0, boxShadow: "0 3px 10px rgba(168, 216, 234, 0.5)",
    border: "2px solid #A8D8EA", padding: 2, marginTop: 2,
  },
  avatarUser: {
    width: 38, height: 38, borderRadius: "50%",
    background: "linear-gradient(135deg, #34d399, #059669)",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: 20, flexShrink: 0, boxShadow: "0 4px 12px rgba(52, 211, 153, 0.4)", marginTop: 2,
  },
  botBubble: {
    background: "rgba(255,255,255,0.93)", backdropFilter: "blur(12px)",
    padding: "12px 18px", borderRadius: "20px 20px 20px 6px",
    fontSize: 15, lineHeight: 1.6, color: "#44403c",
    boxShadow: "0 4px 16px rgba(0,0,0,0.06), 0 1px 3px rgba(0,0,0,0.04)",
    border: "2px solid rgba(251, 191, 36, 0.25)", fontWeight: 500, whiteSpace: "pre-wrap",
  },
  userBubble: {
    background: "linear-gradient(135deg, #f59e0b, #ef4444)",
    padding: "12px 18px", borderRadius: "20px 20px 6px 20px",
    fontSize: 15, lineHeight: 1.6, color: "#fff",
    boxShadow: "0 4px 16px rgba(245, 158, 11, 0.35)", fontWeight: 600, whiteSpace: "pre-wrap",
  },
  typingDots: { display: "flex", gap: 5, padding: "4px 0" },
  dot: {
    width: 10, height: 10, borderRadius: "50%",
    background: "linear-gradient(135deg, #fbbf24, #f97316)",
    animation: "bounce 1s ease-in-out infinite", display: "inline-block",
  },
  quickWrap: { display: "flex", gap: 10, padding: "0 16px 10px", justifyContent: "center", flexWrap: "wrap", zIndex: 5 },
  quickBtn: {
    background: "#fff", border: "2px solid #fde68a", borderRadius: 99,
    padding: "10px 20px", fontSize: 14, fontFamily: "'Nunito', sans-serif",
    fontWeight: 700, color: "#b45309", cursor: "pointer",
    transition: "all 0.2s ease", boxShadow: "0 4px 12px rgba(245, 158, 11, 0.15)",
  },
  inputArea: { padding: "12px 16px 16px", zIndex: 10 },
  inputInner: {
    maxWidth: 680, margin: "0 auto", display: "flex", gap: 8,
    background: "rgba(255,255,255,0.93)", backdropFilter: "blur(16px)",
    borderRadius: 99, padding: "5px 5px 5px 5px",
    border: "3px solid rgba(245, 158, 11, 0.25)",
    boxShadow: "0 8px 32px rgba(245, 158, 11, 0.12)", alignItems: "center",
  },
  input: {
    flex: 1, border: "none", outline: "none", fontSize: 16,
    fontFamily: "'Nunito', sans-serif", fontWeight: 600,
    color: "#44403c", background: "transparent", minWidth: 0,
  },
  sendBtn: {
    width: 48, height: 48, borderRadius: "50%", border: "none",
    background: "linear-gradient(135deg, #f59e0b, #ef4444)",
    fontSize: 22, cursor: "pointer", display: "flex",
    alignItems: "center", justifyContent: "center",
    transition: "all 0.2s ease", flexShrink: 0,
    boxShadow: "0 4px 16px rgba(245, 158, 11, 0.4)",
  },
};
