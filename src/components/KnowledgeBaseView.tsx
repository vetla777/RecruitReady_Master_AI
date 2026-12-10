import React, { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, Eye, FileText, RefreshCw, ShieldAlert, Trash2, Upload } from 'lucide-react';

interface TrainingDoc {
  id: string;
  slotNumber: number | null;
  sourceOrigin?: 'bundled' | 'uploaded';
  name: string;
  fileType: string;
  sizeBytes: number;
  uploadedAt: string;
  markedOutdated: boolean;
  requiresVerification: boolean;
  verificationReason: string;
  sectionCount: number;
  pageOrSlideCount: number;
  summary: string;
}

interface DocSection {
  id: string;
  referenceLabel: string;
  text: string;
  isLegalOrCompliance: boolean;
}

interface KnowledgeBaseViewProps {
  onAskAboutDoc: (docName: string) => void;
}

export function KnowledgeBaseView({ onAskAboutDoc }: KnowledgeBaseViewProps) {
  const [documents, setDocuments] = useState<TrainingDoc[]>([]);
  const [totalChunks, setTotalChunks] = useState(0);
  const [loading, setLoading] = useState(true);
  const [uploadingSlot, setUploadingSlot] = useState<number | 'extra' | null>(null);
  const [rescanning, setRescanning] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [inspectedDoc, setInspectedDoc] = useState<TrainingDoc | null>(null);
  const [sections, setSections] = useState<DocSection[]>([]);
  const [loadingSections, setLoadingSections] = useState(false);

  const fetchDocs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/kb/documents');
      const data = await res.json();
      setDocuments(Array.isArray(data.documents) ? data.documents : []);
      setTotalChunks(Number(data.totalChunks || 0));
    } catch {
      setErrorMsg('Unable to load knowledge base documents.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDocs();
  }, [fetchDocs]);

  const handleUpload = async (file: File, slotNumber: number | null) => {
    setErrorMsg(null);
    setUploadingSlot(slotNumber ?? 'extra');
    try {
      const form = new FormData();
      form.append('file', file);
      if (slotNumber !== null) {
        form.append('slotNumber', String(slotNumber));
      }
      const res = await fetch('/api/kb/upload', {
        method: 'POST',
        body: form,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorMsg(data.error || 'Upload failed.');
      } else {
        await fetchDocs();
      }
    } catch {
      setErrorMsg('Network error uploading document.');
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleInspect = async (doc: TrainingDoc) => {
    setInspectedDoc(doc);
    setLoadingSections(true);
    try {
      const res = await fetch(`/api/kb/documents/${encodeURIComponent(doc.id)}/sections`);
      const data = await res.json();
      setSections(Array.isArray(data.sections) ? data.sections : []);
    } catch {
      setSections([]);
    } finally {
      setLoadingSections(false);
    }
  };

  const handleToggleOutdated = async (doc: TrainingDoc) => {
    try {
      await fetch(`/api/kb/documents/${encodeURIComponent(doc.id)}/outdated`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ markedOutdated: !doc.markedOutdated }),
      });
      await fetchDocs();
    } catch {
      setErrorMsg('Could not update document verification status.');
    }
  };

  const handleDelete = async (docId: string) => {
    try {
      await fetch(`/api/kb/documents/${encodeURIComponent(docId)}`, { method: 'DELETE' });
      if (inspectedDoc?.id === docId) {
        setInspectedDoc(null);
        setSections([]);
      }
      await fetchDocs();
    } catch {
      setErrorMsg('Failed to remove document.');
    }
  };

  const handleRescanBundled = async () => {
    setErrorMsg(null);
    setRescanning(true);
    try {
      const res = await fetch('/api/kb/rescan', { method: 'POST' });
      const data = await res.json();
      setDocuments(Array.isArray(data.documents) ? data.documents : []);
      setTotalChunks(Number(data.totalChunks || 0));
      if (Array.isArray(data.errors) && data.errors.length > 0) {
        setErrorMsg(data.errors.join(' | '));
      }
    } catch {
      setErrorMsg('Unable to rescan bundled training_docs folder.');
    } finally {
      setRescanning(false);
    }
  };

  const slotDocs = [1, 2, 3].map((slot) => documents.find((d) => d.slotNumber === slot) ?? null);
  const extraDocs = documents.filter((d) => d.slotNumber === null);

  return (
    <div className="space-y-6">
      <div className="bg-white border border-slate-200 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-slate-900">Training Knowledge Base (RAG)</h1>
          <p className="text-sm text-slate-600 max-w-3xl">
            Upload your three primary US IT recruitment training manuals (DOC, DOCX, PPT, PPTX, or PDF), or commit them to <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">training_docs/</code> in your Git repo so Render and Koyeb auto-index them on every startup.
          </p>
        </div>
        <div className="flex items-center gap-5 shrink-0">
          <button
            onClick={handleRescanBundled}
            disabled={rescanning}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 disabled:opacity-50 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${rescanning ? 'animate-spin' : ''}`} />
            <span>{rescanning ? 'Scanning...' : 'Rescan Repo Docs'}</span>
          </button>
          <div className="text-right">
            <div className="text-2xl font-semibold text-slate-900 tabular-nums">{documents.length}</div>
            <div className="text-xs text-slate-500 tabular-nums">{totalChunks} indexed sections</div>
          </div>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-900 flex items-center justify-between gap-3">
          <span>{errorMsg}</span>
          <button onClick={() => setErrorMsg(null)} className="text-xs font-medium underline">
            Dismiss
          </button>
        </div>
      )}

      {/* Three Primary Training Document Slots */}
      <section className="space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Primary Training Documents (3 Core Slots)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {slotDocs.map((doc, idx) => {
            const slotNum = idx + 1;
            const isUploading = uploadingSlot === slotNum;
            return (
              <div key={slotNum} className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4">
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span>
                      Slot {slotNum}
                      {doc ? ` · ${doc.sourceOrigin === 'bundled' ? 'Repo Bundled' : 'Session Upload'}` : ''}
                    </span>
                    {doc ? <span>{doc.fileType} · {doc.pageOrSlideCount} pages/slides</span> : <span>Empty</span>}
                  </div>

                  {doc ? (
                    <>
                      <div className="text-sm font-semibold text-slate-900 break-words">{doc.name}</div>
                      <p className="text-xs text-slate-600 line-clamp-3">{doc.summary}</p>
                      <div className="text-xs text-slate-500 tabular-nums">
                        {doc.sectionCount} searchable sections · {(doc.sizeBytes / 1024).toFixed(1)} KB
                      </div>
                      {(doc.markedOutdated || doc.requiresVerification) && (
                        <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-xs text-amber-900 flex items-start gap-2">
                          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-700" />
                          <span>
                            {doc.markedOutdated ? 'Marked Outdated: ' : 'Verification Notice: '}
                            {doc.verificationReason || 'Verify legal/immigration/tax items against official USCIS/DOL/IRS sources.'}
                          </span>
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="py-6 text-center border border-dashed border-slate-300 rounded-lg px-3">
                      <FileText className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                      <div className="text-sm font-medium text-slate-800">Upload Training Document {slotNum}</div>
                      <div className="text-xs text-slate-500 mt-1">Accepts .pdf, .docx, .doc, .pptx, .ppt</div>
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-slate-100">
                  <label className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 bg-blue-700 text-white text-xs font-medium rounded-lg hover:bg-blue-800 cursor-pointer transition-colors">
                    <Upload className="w-3.5 h-3.5" />
                    <span>{isUploading ? 'Extracting...' : doc ? 'Replace Document' : 'Upload File'}</span>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.ppt,.pptx"
                      className="hidden"
                      disabled={isUploading}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleUpload(file, slotNum);
                        e.target.value = '';
                      }}
                    />
                  </label>

                  {doc && (
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <button
                        onClick={() => handleInspect(doc)}
                        className="inline-flex items-center gap-1 text-slate-700 hover:text-slate-900 font-medium"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Sections</span>
                      </button>
                      <button
                        onClick={() => handleToggleOutdated(doc)}
                        className="inline-flex items-center gap-1 text-amber-700 hover:text-amber-900 font-medium"
                      >
                        <ShieldAlert className="w-3.5 h-3.5" />
                        <span>{doc.markedOutdated ? 'Unmark Outdated' : 'Flag Outdated'}</span>
                      </button>
                      <button
                        onClick={() => handleDelete(doc.id)}
                        className="inline-flex items-center gap-1 text-red-700 hover:text-red-900 font-medium"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Additional Reference Documents */}
      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">Additional Reference Manuals</h2>
            <p className="text-xs text-slate-500">Optional extra guides, client playbooks, or updated compliance PDFs.</p>
          </div>
          <label className="inline-flex items-center gap-2 px-3.5 py-2 border border-slate-300 bg-white text-slate-800 text-xs font-medium rounded-lg hover:bg-slate-50 cursor-pointer whitespace-nowrap">
            <Upload className="w-3.5 h-3.5" />
            <span>{uploadingSlot === 'extra' ? 'Indexing...' : 'Add Extra Document'}</span>
            <input
              type="file"
              accept=".pdf,.doc,.docx,.ppt,.pptx"
              className="hidden"
              disabled={uploadingSlot === 'extra'}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleUpload(file, null);
                e.target.value = '';
              }}
            />
          </label>
        </div>

        {loading ? (
          <div className="text-sm text-slate-500">Loading document index...</div>
        ) : extraDocs.length === 0 ? (
          <div className="text-sm text-slate-500">No additional reference documents uploaded.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {extraDocs.map((doc) => (
              <div key={doc.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-slate-900">{doc.name}</div>
                  <div className="text-xs text-slate-500">
                    {doc.fileType} · {doc.pageOrSlideCount} pages/slides · {doc.sectionCount} chunks
                    {doc.requiresVerification ? ' · Compliance verification active' : ''}
                  </div>
                </div>
                <div className="flex items-center gap-3 text-xs shrink-0">
                  <button onClick={() => onAskAboutDoc(doc.name)} className="text-blue-700 font-medium hover:underline">
                    Ask AI
                  </button>
                  <button onClick={() => handleInspect(doc)} className="text-slate-700 font-medium hover:underline">
                    View Chunks
                  </button>
                  <button onClick={() => handleDelete(doc.id)} className="text-red-700 font-medium hover:underline">
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Section Inspector */}
      {inspectedDoc && (
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-200 pb-3">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Indexed Sections: {inspectedDoc.name}
              </h2>
              <p className="text-xs text-slate-500">
                Each retrieved section preserves its exact page or slide citation for Recruiter Tutor AI.
              </p>
            </div>
            <button
              onClick={() => setInspectedDoc(null)}
              className="px-3 py-1.5 text-xs font-medium border border-slate-300 rounded-md hover:bg-slate-50"
            >
              Close Inspector
            </button>
          </div>

          {loadingSections ? (
            <div className="text-sm text-slate-500">Loading extracted sections...</div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {sections.map((sec) => (
                <div key={sec.id} className="p-3.5 border border-slate-200 rounded-lg space-y-1">
                  <div className="flex items-center justify-between text-xs text-slate-500">
                    <span className="font-mono font-medium text-blue-700">{sec.referenceLabel}</span>
                    {sec.isLegalOrCompliance && (
                      <span className="text-amber-700 font-medium">Compliance / Gov Verification Preferred</span>
                    )}
                  </div>
                  <p className="text-sm text-slate-700 whitespace-pre-line">{sec.text}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
