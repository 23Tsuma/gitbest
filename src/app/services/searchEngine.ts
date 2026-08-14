// ================================================================
// SEARCH ENGINE - TF-IDF + Cosine Similarity
// Local semantic search without external APIs
// ================================================================

import { KNOWLEDGE_BASE, KnowledgeItem } from "../data/knowledgeBase";

// ─── Tokenizer ──────────────────────────────────────────────
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, "")
    .split(/\s+/)
    .filter(t => t.length > 1 && !STOP_WORDS.has(t));
}

const STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for",
  "of", "with", "by", "from", "as", "is", "was", "are", "were", "be",
  "been", "being", "have", "has", "had", "do", "does", "did", "will",
  "would", "could", "should", "may", "might", "shall", "can", "need",
  "dare", "ought", "used", "what", "which", "who", "whom", "this",
  "that", "these", "those", "am", "it", "its", "my", "your", "our",
  "their", "his", "her", "its", "me", "us", "them", "he", "she", "we",
  "they", "you", "i", "not", "no", "nor", "so", "if", "then", "than",
  "too", "very", "just", "about", "over", "up", "down", "out", "off",
  "per", "via", "all", "each", "every", "both", "few", "more", "most",
  "other", "some", "such", "only", "own", "same", "here", "there",
  "when", "where", "why", "how", "any", "also", "into", "like", "get",
  "looking", "need", "want", "please", "thanks", "thank",
]);

// ─── TF-IDF Calculation ────────────────────────────────────
interface TfIdfVector {
  [term: string]: number;
}

function computeTf(text: string): Map<string, number> {
  const tokens = tokenize(text);
  const freq = new Map<string, number>();
  for (const t of tokens) {
    freq.set(t, (freq.get(t) || 0) + 1);
  }
  // Normalize by total tokens
  const total = tokens.length || 1;
  for (const [k, v] of freq) {
    freq.set(k, v / total);
  }
  return freq;
}

// Precompute document frequencies
let dfCache: Map<string, number> | null = null;
let docTfCache: Map<number, Map<string, number>> | null = null;

function computeDf(): Map<string, number> {
  if (dfCache) return dfCache;
  dfCache = new Map();
  docTfCache = new Map();
  
  const N = KNOWLEDGE_BASE.length;
  for (let i = 0; i < N; i++) {
    const terms = new Set(tokenize(KNOWLEDGE_BASE[i].content + " " + KNOWLEDGE_BASE[i].title + " " + KNOWLEDGE_BASE[i].keywords.join(" ")));
    docTfCache.set(i, computeTf(KNOWLEDGE_BASE[i].content + " " + KNOWLEDGE_BASE[i].title + " " + KNOWLEDGE_BASE[i].keywords.join(" ")));
    for (const t of terms) {
      dfCache.set(t, (dfCache.get(t) || 0) + 1);
    }
  }
  return dfCache;
}

function computeIdf(term: string, df: Map<string, number>, N: number): number {
  const docFreq = df.get(term) || 1;
  return Math.log((N + 1) / (docFreq + 1)) + 1;
}

function computeTfIdf(text: string): TfIdfVector {
  const tf = computeTf(text);
  const df = computeDf();
  const N = KNOWLEDGE_BASE.length;
  const vector: TfIdfVector = {};
  
  for (const [term, tfVal] of tf) {
    const idf = computeIdf(term, df, N);
    vector[term] = tfVal * idf;
  }
  return vector;
}

function cosineSimilarity(a: TfIdfVector, b: TfIdfVector): number {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  
  const allTerms = new Set([...Object.keys(a), ...Object.keys(b)]);
  
  for (const term of allTerms) {
    const va = a[term] || 0;
    const vb = b[term] || 0;
    dotProduct += va * vb;
    normA += va * va;
    normB += vb * vb;
  }
  
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dotProduct / denom;
}

// ─── Precomputed document vectors ──────────────────────────
let docVectors: TfIdfVector[] | null = null;

function getDocVectors(): TfIdfVector[] {
  if (docVectors) return docVectors;
  computeDf(); // ensure cache
  docVectors = [];
  for (let i = 0; i < KNOWLEDGE_BASE.length; i++) {
    const content = KNOWLEDGE_BASE[i].content + " " + KNOWLEDGE_BASE[i].title + " " + KNOWLEDGE_BASE[i].keywords.join(" ");
    docVectors.push(computeTfIdf(content));
  }
  return docVectors;
}

// ─── Main Search Function ──────────────────────────────────
export interface SearchResult {
  item: KnowledgeItem;
  score: number;
}

export function searchKnowledgeBase(query: string, topK: number = 5): SearchResult[] {
  if (!query.trim()) return [];
  
  const queryVec = computeTfIdf(query);
  const vectors = getDocVectors();
  
  const results: SearchResult[] = vectors
    .map((vec, i) => ({
      item: KNOWLEDGE_BASE[i],
      score: cosineSimilarity(queryVec, vec),
    }))
    .filter(r => r.score > 0.05)
    .sort((a, b) => b.score - a.score);
  
  return results.slice(0, topK);
}

// ─── Keyword Match Search (faster, for simple queries) ─────
export function keywordSearch(query: string): SearchResult[] {
  const q = query.toLowerCase();
  const tokens = tokenize(query);
  
  const results: SearchResult[] = KNOWLEDGE_BASE
    .map(item => {
      let score = 0;
      const searchable = (item.title + " " + item.content + " " + item.keywords.join(" ") + " " + item.tags.join(" ")).toLowerCase();
      
      // Exact phrase match gets high score
      if (searchable.includes(q)) score += 5;
      
      // Individual token matches
      for (const token of tokens) {
        if (searchable.includes(token)) score += 1;
        // Check keywords
        for (const kw of item.keywords) {
          if (kw.toLowerCase().includes(token) || token.includes(kw.toLowerCase())) score += 2;
        }
      }
      
      return { item, score };
    })
    .filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score);
  
  return results.slice(0, 5);
}

// ─── Combined Search ───────────────────────────────────────
export function search(query: string, topK: number = 5): SearchResult[] {
  const semantic = searchKnowledgeBase(query, topK * 2);
  const keyword = keywordSearch(query);
  
  // Merge and deduplicate by id
  const merged = new Map<string, SearchResult>();
  for (const r of [...semantic, ...keyword]) {
    const existing = merged.get(r.item.id);
    if (!existing || r.score > existing.score) {
      merged.set(r.item.id, r);
    }
  }
  
  return Array.from(merged.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, topK);
}

