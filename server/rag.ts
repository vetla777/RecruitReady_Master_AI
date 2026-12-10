import fs from 'fs';
import path from 'path';
import mammoth from 'mammoth';
import JSZip from 'jszip';
import { extractText } from 'unpdf';
import WordExtractor from 'word-extractor';
import { getWritableDataDir, readJsonStorage, writeJsonStorage } from './storage.ts';

export interface KnowledgeChunk {
  id: string;
  docId: string;
  docName: string;
  slotNumber: number | null;
  fileType: string;
  referenceLabel: string; // e.g., "Page 3" or "Slide 5" or "Section 2"
  pageOrSlideNumber: number;
  text: string;
  isLegalOrCompliance: boolean;
  uploadedAt: string;
}

export interface TrainingDocument {
  id: string;
  slotNumber: number | null; // 1, 2, 3 for the 3 primary training slots, or null for additional
  sourceOrigin: 'bundled' | 'uploaded';
  name: string;
  fileType: string;
  sizeBytes: number;
  uploadedAt: string;
  lastReviewedYear: number;
  markedOutdated: boolean;
  requiresVerification: boolean;
  verificationReason: string;
  sectionCount: number;
  pageOrSlideCount: number;
  summary: string;
}

export interface RetrievedChunk extends KnowledgeChunk {
  score: number;
  markedOutdated: boolean;
  requiresVerification: boolean;
  verificationReason: string;
}

const DATA_DIR = getWritableDataDir();
const UPLOAD_DIR = path.resolve(DATA_DIR, 'uploads');
const BUNDLED_DIR = path.resolve(process.cwd(), 'training_docs');
const KB_INDEX_PATH = path.resolve(DATA_DIR, 'kb-index.json');

function ensureDirs() {
  try {
    if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
    if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
  } catch {
    // Handled via in-memory fallback
  }
}

interface StoredKB {
  documents: TrainingDocument[];
  chunks: KnowledgeChunk[];
}

function readKB(): StoredKB {
  const parsed = readJsonStorage<StoredKB>(KB_INDEX_PATH, { documents: [], chunks: [] });
  return {
    documents: Array.isArray(parsed.documents) ? parsed.documents : [],
    chunks: Array.isArray(parsed.chunks) ? parsed.chunks : [],
  };
}

function writeKB(kb: StoredKB) {
  writeJsonStorage(KB_INDEX_PATH, kb);
}

const COMPLIANCE_KEYWORDS = [
  'h1b', 'h-1b', 'h4', 'h-4', 'opt', 'cpt', 'stem opt', 'f1', 'f-1', 'i-94', 'i94',
  'i-797', 'i797', 'i-9', 'i9', 'i-20', 'ead', 'uscis', 'dol', 'lca', 'irs',
  'w2', 'w-2', '1099', 'c2c', 'corp-to-corp', 'green card', 'perm', 'e-verify',
  'tax', 'compliance', 'visa', 'immigration', 'work authorization', 'tn visa', 'l1', 'l-1',
];

const OUTDATED_YEAR_PATTERNS = [
  /\b201[0-9]\b/g,
  /\b202[0-3]\b/g,
];

function detectComplianceAndOutdated(fullText: string): {
  isCompliance: boolean;
  requiresVerification: boolean;
  reason: string;
  detectedOldYears: string[];
} {
  const lower = fullText.toLowerCase();
  const isCompliance = COMPLIANCE_KEYWORDS.some((kw) => lower.includes(kw));
  const years = new Set<string>();
  for (const pat of OUTDATED_YEAR_PATTERNS) {
    const matches = fullText.match(pat);
    if (matches) {
      for (const m of matches) years.add(m);
    }
  }
  const detectedOldYears = Array.from(years).sort();

  const reasons: string[] = [];
  if (isCompliance) {
    reasons.push('Contains immigration, visa, tax, or employment compliance rules—verify against current USCIS, DOL, and IRS guidance.');
  }
  if (detectedOldYears.length > 0) {
    reasons.push(`References older years (${detectedOldYears.slice(0, 4).join(', ')}). Fee schedules, cap-gap rules, or filing thresholds may have changed.`);
  }

  return {
    isCompliance,
    requiresVerification: isCompliance || detectedOldYears.length > 0,
    reason: reasons.join(' '),
    detectedOldYears,
  };
}

function decodeXmlEntities(str: string): string {
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)))
    .replace(/\s+/g, ' ')
    .trim();
}

function splitLongText(text: string, maxChars = 1100): string[] {
  const clean = text.replace(/\r\n/g, '\n').replace(/[ \t]+/g, ' ').trim();
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];

  const paragraphs = clean.split(/\n{2,}/);
  const parts: string[] = [];
  let buffer = '';

  for (const para of paragraphs) {
    if ((buffer + '\n\n' + para).trim().length <= maxChars) {
      buffer = buffer ? `${buffer}\n\n${para}` : para;
    } else {
      if (buffer) parts.push(buffer.trim());
      if (para.length <= maxChars) {
        buffer = para;
      } else {
        // Split by sentence
        const sentences = para.split(/(?<=[.!?])\s+/);
        let sBuf = '';
        for (const s of sentences) {
          if ((sBuf + ' ' + s).trim().length <= maxChars) {
            sBuf = sBuf ? `${sBuf} ${s}` : s;
          } else {
            if (sBuf) parts.push(sBuf.trim());
            sBuf = s.length > maxChars ? s.slice(0, maxChars) : s;
          }
        }
        buffer = sBuf;
      }
    }
  }
  if (buffer) parts.push(buffer.trim());
  return parts;
}

interface ExtractedUnit {
  referenceLabel: string;
  pageOrSlideNumber: number;
  text: string;
}

async function extractPdfUnits(buffer: Buffer): Promise<ExtractedUnit[]> {
  const result = await extractText(new Uint8Array(buffer), { mergePages: false });
  const pages = Array.isArray(result.text) ? result.text : [String(result.text ?? '')];
  const units: ExtractedUnit[] = [];
  pages.forEach((pageText, idx) => {
    const trimmed = (pageText || '').trim();
    if (trimmed.length > 0) {
      units.push({
        referenceLabel: `Page ${idx + 1}`,
        pageOrSlideNumber: idx + 1,
        text: trimmed,
      });
    }
  });
  return units;
}

async function extractPptxUnits(buffer: Buffer): Promise<ExtractedUnit[]> {
  const zip = await JSZip.loadAsync(buffer);
  const slideFiles = Object.keys(zip.files)
    .filter((name) => /^ppt\/slides\/slide(\d+)\.xml$/i.test(name))
    .sort((a, b) => {
      const numA = Number(a.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      const numB = Number(b.match(/slide(\d+)\.xml/i)?.[1] ?? 0);
      return numA - numB;
    });

  const units: ExtractedUnit[] = [];
  for (const slidePath of slideFiles) {
    const slideNum = Number(slidePath.match(/slide(\d+)\.xml/i)?.[1] ?? 1);
    const xml = await zip.files[slidePath].async('text');
    const textMatches = xml.match(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g) ?? [];
    const slideText = textMatches
      .map((tag) => decodeXmlEntities(tag.replace(/<[^>]+>/g, '')))
      .filter(Boolean)
      .join(' ');

    // Also include speaker notes if present
    const notePath = `ppt/notesSlides/notesSlide${slideNum}.xml`;
    let notesText = '';
    if (zip.files[notePath]) {
      const noteXml = await zip.files[notePath].async('text');
      const noteMatches = noteXml.match(/<a:t[^>]*>([\s\S]*?)<\/a:t>/g) ?? [];
      notesText = noteMatches
        .map((tag) => decodeXmlEntities(tag.replace(/<[^>]+>/g, '')))
        .filter(Boolean)
        .join(' ');
    }

    const combined = notesText ? `${slideText}\nSpeaker Notes: ${notesText}` : slideText;
    if (combined.trim()) {
      units.push({
        referenceLabel: `Slide ${slideNum}`,
        pageOrSlideNumber: slideNum,
        text: combined.trim(),
      });
    }
  }
  return units;
}

async function extractDocxUnits(buffer: Buffer): Promise<ExtractedUnit[]> {
  const result = await mammoth.extractRawText({ buffer });
  const rawText = (result.value || '').trim();
  if (!rawText) return [];

  // Check if explicit page breaks exist in XML or paginate cleanly every ~2400 chars (~1 standard page)
  const sections = splitLongText(rawText, 2200);
  return sections.map((sec, idx) => ({
    referenceLabel: `Page ${idx + 1}`,
    pageOrSlideNumber: idx + 1,
    text: sec,
  }));
}

async function extractDocUnits(buffer: Buffer): Promise<ExtractedUnit[]> {
  const extractor = new WordExtractor();
  const doc = await extractor.extract(buffer);
  const body = (doc.getBody() || '').trim();
  if (!body) return [];
  const sections = splitLongText(body, 2200);
  return sections.map((sec, idx) => ({
    referenceLabel: `Page ${idx + 1}`,
    pageOrSlideNumber: idx + 1,
    text: sec,
  }));
}

async function extractLegacyPptUnits(buffer: Buffer): Promise<ExtractedUnit[]> {
  // Legacy binary PPT (.ppt) stores text in UTF-16LE (TextCharsAtom) and ASCII (TextBytesAtom)
  const utf16Runs: string[] = [];
  let current = '';
  for (let i = 0; i + 1 < buffer.length; i += 2) {
    const code = buffer.readUInt16LE(i);
    if ((code >= 32 && code <= 126) || code === 10 || code === 13) {
      current += String.fromCharCode(code);
    } else {
      if (current.trim().length >= 16) {
        utf16Runs.push(current.trim());
      }
      current = '';
    }
  }
  if (current.trim().length >= 16) utf16Runs.push(current.trim());

  const asciiRuns = (buffer.toString('latin1').match(/[A-Za-z0-9.,;:'"()\/\-?!%$&\s]{24,}/g) ?? [])
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter((s) => /[a-zA-Z]{3,}/.test(s) && !s.includes('Root Entry') && !s.includes('PowerPoint Document'));

  const combined = Array.from(new Set([...utf16Runs, ...asciiRuns])).join('\n\n');
  if (!combined.trim()) return [];
  const slides = splitLongText(combined, 1400);
  return slides.map((sec, idx) => ({
    referenceLabel: `Slide ${idx + 1} (Estimated)`,
    pageOrSlideNumber: idx + 1,
    text: sec,
  }));
}

export async function ingestTrainingDocument(params: {
  originalName: string;
  buffer: Buffer;
  slotNumber: number | null;
  sourceOrigin?: 'bundled' | 'uploaded';
}): Promise<{ document: TrainingDocument; chunks: KnowledgeChunk[] }> {
  ensureDirs();
  const origin = params.sourceOrigin ?? 'uploaded';
  const ext = path.extname(params.originalName).toLowerCase();
  const allowedExts = ['.pdf', '.docx', '.doc', '.pptx', '.ppt'];
  if (!allowedExts.includes(ext)) {
    throw new Error(`Unsupported file extension "${ext}". Allowed formats: DOC, DOCX, PPT, PPTX, PDF.`);
  }

  let units: ExtractedUnit[] = [];
  if (ext === '.pdf') {
    units = await extractPdfUnits(params.buffer);
  } else if (ext === '.pptx') {
    units = await extractPptxUnits(params.buffer);
  } else if (ext === '.docx') {
    units = await extractDocxUnits(params.buffer);
  } else if (ext === '.doc') {
    units = await extractDocUnits(params.buffer);
  } else if (ext === '.ppt') {
    units = await extractLegacyPptUnits(params.buffer);
  }

  if (units.length === 0) {
    throw new Error(`No readable text content could be extracted from "${params.originalName}". If it is a scanned image PDF, please upload a text-based PDF, DOCX, or PPTX.`);
  }

  const docId = `${origin}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  if (origin === 'uploaded') {
    const safeBaseName = path.basename(params.originalName).replace(/[^a-zA-Z0-9._-]/g, '_');
    const storedFilePath = path.resolve(UPLOAD_DIR, `${docId}_${safeBaseName}`);
    if (!storedFilePath.startsWith(UPLOAD_DIR + path.sep)) {
      throw new Error('Invalid file storage path.');
    }
    try {
      fs.writeFileSync(storedFilePath, params.buffer);
    } catch {
      // Allow in-memory indexed chunks even if disk upload dir is read-only
    }
  }

  const uploadedAt = new Date().toISOString();
  const fullText = units.map((u) => u.text).join('\n');
  const complianceCheck = detectComplianceAndOutdated(fullText);

  const chunks: KnowledgeChunk[] = [];
  for (const unit of units) {
    const subChunks = splitLongText(unit.text, 950);
    subChunks.forEach((chunkText, subIdx) => {
      chunks.push({
        id: `${docId}_u${unit.pageOrSlideNumber}_${subIdx}`,
        docId,
        docName: params.originalName,
        slotNumber: params.slotNumber,
        fileType: ext.replace('.', '').toUpperCase(),
        referenceLabel: unit.referenceLabel,
        pageOrSlideNumber: unit.pageOrSlideNumber,
        text: chunkText,
        isLegalOrCompliance: COMPLIANCE_KEYWORDS.some((kw) => chunkText.toLowerCase().includes(kw)),
        uploadedAt,
      });
    });
  }

  const docRecord: TrainingDocument = {
    id: docId,
    slotNumber: params.slotNumber,
    sourceOrigin: origin,
    name: params.originalName,
    fileType: ext.replace('.', '').toUpperCase(),
    sizeBytes: params.buffer.length,
    uploadedAt,
    lastReviewedYear: new Date().getFullYear(),
    markedOutdated: complianceCheck.detectedOldYears.length > 0,
    requiresVerification: complianceCheck.requiresVerification,
    verificationReason: complianceCheck.reason,
    sectionCount: chunks.length,
    pageOrSlideCount: units.length,
    summary: fullText.slice(0, 260).replace(/\s+/g, ' ').trim() + (fullText.length > 260 ? '...' : ''),
  };

  const kb = readKB();
  // If uploading into a numbered slot (1, 2, or 3), replace existing document in that slot cleanly
  if (params.slotNumber !== null) {
    const existingIds = new Set(kb.documents.filter((d) => d.slotNumber === params.slotNumber).map((d) => d.id));
    kb.documents = kb.documents.filter((d) => d.slotNumber !== params.slotNumber);
    kb.chunks = kb.chunks.filter((c) => !existingIds.has(c.docId));
  }

  kb.documents.push(docRecord);
  kb.chunks.push(...chunks);
  writeKB(kb);

  return { document: docRecord, chunks };
}

export async function syncBundledDocuments(): Promise<{ loadedCount: number; errors: string[] }> {
  ensureDirs();
  const allowedExts = new Set(['.pdf', '.docx', '.doc', '.pptx', '.ppt']);
  if (!fs.existsSync(BUNDLED_DIR)) {
    return { loadedCount: 0, errors: [] };
  }

  const files = fs
    .readdirSync(BUNDLED_DIR)
    .filter((file) => allowedExts.has(path.extname(file).toLowerCase()))
    .sort((a, b) => a.localeCompare(b));

  const kb = readKB();
  const activeFileSet = new Set(files);

  // Remove stale bundled records if files were removed from training_docs/
  const staleIds = new Set(
    kb.documents
      .filter((d) => d.sourceOrigin === 'bundled' && !activeFileSet.has(d.name))
      .map((d) => d.id)
  );
  if (staleIds.size > 0) {
    kb.documents = kb.documents.filter((d) => !staleIds.has(d.id));
    kb.chunks = kb.chunks.filter((c) => !staleIds.has(c.docId));
    writeKB(kb);
  }

  let loadedCount = 0;
  const errors: string[] = [];

  for (let i = 0; i < files.length; i++) {
    const fileName = files[i];
    const resolved = path.resolve(BUNDLED_DIR, fileName);
    if (!resolved.startsWith(BUNDLED_DIR + path.sep)) continue;

    const stat = fs.statSync(resolved);
    const slotNumber = i < 3 ? i + 1 : null;
    const currentKb = readKB();

    // Skip if identical bundled file already indexed in the matching slot
    const alreadyIndexed = currentKb.documents.find(
      (d) =>
        d.sourceOrigin === 'bundled' &&
        d.name === fileName &&
        d.sizeBytes === stat.size &&
        d.slotNumber === slotNumber
    );
    // Also skip overriding if user explicitly uploaded a runtime replacement into that slot
    const hasRuntimeOverride =
      slotNumber !== null &&
      currentKb.documents.some((d) => d.slotNumber === slotNumber && d.sourceOrigin !== 'bundled');

    if (alreadyIndexed || hasRuntimeOverride) {
      if (alreadyIndexed) loadedCount += 1;
      continue;
    }

    try {
      const buffer = fs.readFileSync(resolved);
      await ingestTrainingDocument({
        originalName: fileName,
        buffer,
        slotNumber,
        sourceOrigin: 'bundled',
      });
      loadedCount += 1;
    } catch (err) {
      errors.push(`${fileName}: ${err instanceof Error ? err.message : 'Extraction error'}`);
    }
  }

  return { loadedCount, errors };
}

export function listTrainingDocuments(): { documents: TrainingDocument[]; totalChunks: number } {
  const kb = readKB();
  const normalizedDocs = kb.documents.map((d) => ({
    ...d,
    sourceOrigin: d.sourceOrigin ?? ('uploaded' as const),
  }));
  return { documents: normalizedDocs, totalChunks: kb.chunks.length };
}

export function getDocumentSections(docId: string): KnowledgeChunk[] {
  const kb = readKB();
  return kb.chunks.filter((c) => c.docId === docId);
}

export function toggleDocumentOutdated(docId: string, markedOutdated: boolean): TrainingDocument | null {
  const kb = readKB();
  const doc = kb.documents.find((d) => d.id === docId);
  if (!doc) return null;
  doc.markedOutdated = markedOutdated;
  if (markedOutdated && !doc.verificationReason) {
    doc.verificationReason = 'Marked by trainer as outdated or requiring verification against current standards.';
  }
  doc.requiresVerification = doc.markedOutdated || doc.requiresVerification;
  writeKB(kb);
  return doc;
}

export function deleteTrainingDocument(docId: string): boolean {
  const kb = readKB();
  const before = kb.documents.length;
  kb.documents = kb.documents.filter((d) => d.id !== docId);
  kb.chunks = kb.chunks.filter((c) => c.docId !== docId);
  if (kb.documents.length === before) return false;
  writeKB(kb);

  // Clean stored binary file if present
  try {
    ensureDirs();
    if (fs.existsSync(UPLOAD_DIR)) {
      for (const file of fs.readdirSync(UPLOAD_DIR)) {
        if (file.startsWith(`${docId}_`)) {
          const target = path.resolve(UPLOAD_DIR, file);
          if (target.startsWith(UPLOAD_DIR + path.sep) && fs.existsSync(target)) {
            fs.unlinkSync(target);
          }
        }
      }
    }
  } catch {
    // Ignore cleanup errors on read-only FS
  }
  return true;
}

const STOP_WORDS = new Set([
  'the', 'is', 'are', 'was', 'were', 'what', 'when', 'where', 'which', 'who', 'whom',
  'how', 'why', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of',
  'with', 'by', 'from', 'about', 'into', 'like', 'can', 'could', 'should', 'would',
  'do', 'does', 'did', 'have', 'has', 'had', 'this', 'that', 'these', 'those', 'me',
  'my', 'you', 'your', 'explain', 'simple', 'english', 'tell', 'give', 'example',
]);

export function retrieveRelevantChunks(query: string, topK = 5): RetrievedChunk[] {
  const kb = readKB();
  if (kb.chunks.length === 0 || !query.trim()) return [];

  const docMap = new Map<string, TrainingDocument>();
  for (const doc of kb.documents) docMap.set(doc.id, doc);

  const tokens = query
    .toLowerCase()
    .replace(/[^a-z0-9.\-+#\s]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length >= 2 && !STOP_WORDS.has(t));

  if (tokens.length === 0) return [];

  const scored: RetrievedChunk[] = [];
  for (const chunk of kb.chunks) {
    const textLower = chunk.text.toLowerCase();
    let score = 0;

    for (const token of tokens) {
      if (textLower.includes(token)) {
        // Exact word boundary bonus
        const escaped = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const matches = textLower.match(new RegExp(`\\b${escaped}\\b`, 'g'));
        const count = matches ? matches.length : 1;
        score += 3 + Math.min(count, 4);
      }
    }

    // Phrase overlap bonus
    const cleanQuery = query.toLowerCase().trim();
    if (cleanQuery.length >= 5 && textLower.includes(cleanQuery)) {
      score += 8;
    }

    if (score > 0) {
      const doc = docMap.get(chunk.docId);
      scored.push({
        ...chunk,
        score,
        markedOutdated: doc?.markedOutdated ?? false,
        requiresVerification: doc?.requiresVerification ?? chunk.isLegalOrCompliance,
        verificationReason: doc?.verificationReason ?? '',
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, topK);
}
