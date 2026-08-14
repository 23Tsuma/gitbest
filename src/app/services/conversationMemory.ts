// ================================================================
// CONVERSATION MEMORY - Session-based context tracking
// ================================================================

export interface ConversationContext {
  // Current property being discussed
  currentPropertyId?: number;
  currentPropertyName?: string;
  
  // User preferences gathered during conversation
  preferences: {
    budget?: { min?: number; max?: number; currency?: string };
    guests?: number;
    checkIn?: string;
    checkOut?: string;
    amenities?: string[];
    propertyType?: string;
    location?: string;
    language?: string;
  };
  
  // Last few messages (for context)
  recentMessages: { role: "user" | "assistant"; content: string }[];
  
  // Whether user wants to book
  bookingIntent: boolean;
  
  // Session metadata
  sessionId: string;
  startedAt: number;
  lastActivityAt: number;
}

// ─── In-memory session store ─────────────────────────────
const sessions = new Map<string, ConversationContext>();

// Cleanup old sessions (older than 30 minutes)
function cleanupSessions() {
  const now = Date.now();
  const maxAge = 30 * 60 * 1000; // 30 minutes
  for (const [id, session] of sessions) {
    if (now - session.lastActivityAt > maxAge) {
      sessions.delete(id);
    }
  }
}

// Run cleanup every 5 minutes
setInterval(cleanupSessions, 5 * 60 * 1000);

// ─── Session Management ──────────────────────────────────
export function createSession(sessionId?: string): ConversationContext {
  cleanupSessions();
  
  const session: ConversationContext = {
    preferences: {},
    recentMessages: [],
    bookingIntent: false,
    sessionId: sessionId || `session_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    startedAt: Date.now(),
    lastActivityAt: Date.now(),
  };
  
  sessions.set(session.sessionId, session);
  return session;
}

export function getSession(sessionId: string): ConversationContext | undefined {
  return sessions.get(sessionId);
}

export function getOrCreateSession(sessionId?: string): ConversationContext {
  if (sessionId) {
    const existing = getSession(sessionId);
    if (existing) return existing;
  }
  return createSession(sessionId);
}

// ─── Context Updates ─────────────────────────────────────
export function updateSession(sessionId: string, updates: Partial<ConversationContext>): ConversationContext | undefined {
  const session = sessions.get(sessionId);
  if (!session) return undefined;
  
  Object.assign(session, updates);
  session.lastActivityAt = Date.now();
  return session;
}

export function addMessage(sessionId: string, role: "user" | "assistant", content: string): void {
  const session = sessions.get(sessionId);
  if (!session) return;
  
  session.recentMessages.push({ role, content });
  
  // Keep only last 10 messages
  if (session.recentMessages.length > 10) {
    session.recentMessages = session.recentMessages.slice(-10);
  }
  
  session.lastActivityAt = Date.now();
}

export function updatePreferences(sessionId: string, preferences: Partial<ConversationContext["preferences"]>): void {
  const session = sessions.get(sessionId);
  if (!session) return;
  
  Object.assign(session.preferences, preferences);
  session.lastActivityAt = Date.now();
}

// ─── Context Retrieval ──────────────────────────────────
export function getConversationContext(sessionId: string): string {
  const session = sessions.get(sessionId);
  if (!session) return "No prior conversation.";
  
  const parts: string[] = [];
  
  if (session.currentPropertyName) {
    parts.push(`Currently discussing: ${session.currentPropertyName}`);
  }
  
  const prefs = session.preferences;
  const prefParts: string[] = [];
  if (prefs.guests) prefParts.push(`${prefs.guests} guests`);
  if (prefs.budget?.max) prefParts.push(`budget under KES ${prefs.budget.max.toLocaleString()}`);
  if (prefs.budget?.min) prefParts.push(`min budget KES ${prefs.budget.min.toLocaleString()}`);
  if (prefs.propertyType) prefParts.push(`looking for ${prefs.propertyType}`);
  if (prefs.amenities?.length) prefParts.push(`amenities: ${prefs.amenities.join(", ")}`);
  if (prefs.checkIn) prefParts.push(`check-in: ${prefs.checkIn}`);
  if (prefs.checkOut) prefParts.push(`check-out: ${prefs.checkOut}`);
  
  if (prefParts.length > 0) {
    parts.push(`User preferences: ${prefParts.join(", ")}`);
  }
  
  if (session.bookingIntent) {
    parts.push("User has expressed intent to book.");
  }
  
  return parts.length > 0 ? parts.join(". ") : "No specific context yet.";
}

export function detectPropertyReference(message: string, sessionId: string): { propertyName?: string; propertyId?: number } {
  const session = sessions.get(sessionId);
  
  // Check if message references "it", "this", "the villa", etc.
  const referenceWords = /\b(it|this|that|there|the property|the villa|the cottage|the place|the stay)\b/i;
  
  if (referenceWords.test(message) && session?.currentPropertyName) {
    return {
      propertyName: session.currentPropertyName,
      propertyId: session.currentPropertyId,
    };
  }
  
  return {};
}
