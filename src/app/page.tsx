"use client";

import { useEffect, useState, useCallback } from "react";

interface Campaign {
  id: string;
  name: string;
  status: string;
  objective: string;
}

interface AdSet {
  id: string;
  name: string;
  status: string;
}

interface Creative {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  adName: string;
  status: string;
  thumbnailPath: string | null;
}

const CTA_OPTIONS = [
  "LEARN_MORE", "SHOP_NOW", "SIGN_UP", "SUBSCRIBE", "GET_OFFER",
  "ORDER_NOW", "BOOK_NOW", "CONTACT_US", "DOWNLOAD", "GET_QUOTE",
  "APPLY_NOW", "BUY_NOW", "WATCH_MORE", "SEE_MENU", "SEND_MESSAGE", "GET_STARTED",
];

function Card({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={`bg-zinc-900/70 border border-zinc-700/50 rounded-lg p-5 ${className}`}>
      {children}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2 block">{children}</label>;
}

function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={`w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${props.className || ""}`}
    />
  );
}

function Select(props: React.SelectHTMLAttributes<HTMLSelectElement> & { children: React.ReactNode }) {
  return (
    <select
      {...props}
      className={`w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition ${props.className || ""}`}
    >
      {props.children}
    </select>
  );
}

function Button({ variant = "primary", children, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "success" }) {
  const styles = {
    primary: "bg-blue-600 hover:bg-blue-500 text-white",
    secondary: "bg-zinc-800 hover:bg-zinc-700 text-zinc-300 border border-zinc-700",
    success: "bg-emerald-600 hover:bg-emerald-500 text-white",
  };
  return (
    <button
      {...props}
      className={`px-5 py-2.5 rounded-lg text-sm font-medium transition disabled:opacity-40 disabled:cursor-not-allowed ${styles[variant]} ${props.className || ""}`}
    >
      {children}
    </button>
  );
}

export default function UploadPage() {
  const [step, setStep] = useState(1);
  const [configured, setConfigured] = useState<boolean | null>(null);

  const [batchId, setBatchId] = useState<number | null>(null);
  const [batchName, setBatchName] = useState(`Batch ${new Date().toLocaleDateString()}`);

  const [files, setFiles] = useState<File[]>([]);
  const [uploadedCreatives, setUploadedCreatives] = useState<Creative[]>([]);
  const [uploading, setUploading] = useState(false);

  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [selectedCampaign, setSelectedCampaign] = useState("");
  const [adSets, setAdSets] = useState<AdSet[]>([]);
  const [selectedAdSet, setSelectedAdSet] = useState("");
  const [loadingCampaigns, setLoadingCampaigns] = useState(false);
  const [loadingAdSets, setLoadingAdSets] = useState(false);

  const [primaryTexts, setPrimaryTexts] = useState<string[]>([""]);
  const [headlines, setHeadlines] = useState<string[]>([""]);
  const [descriptions, setDescriptions] = useState<string[]>([""]);
  const [ctaType, setCtaType] = useState("LEARN_MORE");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [displayLink, setDisplayLink] = useState("");

  const [createNewAdSet, setCreateNewAdSet] = useState(true);
  const [newAdSetName, setNewAdSetName] = useState("");
  const [sourceAdSet, setSourceAdSet] = useState("");
  const [creatingAdSet, setCreatingAdSet] = useState(false);

  const [adSetMode, setAdSetMode] = useState<"single" | "per_creative">("single");
  const [launchAsPaused, setLaunchAsPaused] = useState(true);
  const [enhancementsEnabled, setEnhancementsEnabled] = useState(false);

  const [thumbnailUploading, setThumbnailUploading] = useState<number | null>(null);

  const [launching, setLaunching] = useState(false);
  const [launchResult, setLaunchResult] = useState<{
    status: string;
    adsCreated: number;
    adsErrored: number;
    errorLog: string[];
  } | null>(null);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => setConfigured(data.configured && data.hasToken && !!data.selectedAdAccountId));
  }, []);

  const loadCampaigns = useCallback(async () => {
    setLoadingCampaigns(true);
    const res = await fetch("/api/meta/campaigns");
    const data = await res.json();
    if (data.campaigns) setCampaigns(data.campaigns);
    setLoadingCampaigns(false);
  }, []);

  const loadAdSets = useCallback(async (campaignId: string) => {
    setLoadingAdSets(true);
    try {
      const res = await fetch(`/api/meta/adsets?campaignId=${campaignId}`);
      const data = await res.json();
      console.log("adSets loaded:", data);
      if (data.adSets) {
        setAdSets(data.adSets);
      } else {
        console.error("No adSets in response:", data);
        setAdSets([]);
      }
    } catch (err) {
      console.error("Failed to load ad sets:", err);
      setAdSets([]);
    }
    setLoadingAdSets(false);
  }, []);

  useEffect(() => {
    if (step === 3 && campaigns.length === 0) loadCampaigns();
  }, [step, campaigns.length, loadCampaigns]);

  useEffect(() => {
    if (selectedCampaign) {
      setSelectedAdSet("");
      loadAdSets(selectedCampaign);
    }
  }, [selectedCampaign, loadAdSets]);

  const handleFileDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const dropped = Array.from(e.dataTransfer.files).filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
    );
    setFiles((prev) => [...prev, ...dropped]);
  }, []);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    const selected = Array.from(e.target.files).filter(
      (f) => f.type.startsWith("image/") || f.type.startsWith("video/")
    );
    setFiles((prev) => [...prev, ...selected]);
  }, []);

  const removeFile = (idx: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  };

  const createBatchAndUpload = async () => {
    setUploading(true);
    const batchRes = await fetch("/api/batch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: batchName }),
    });
    const { batch } = await batchRes.json();
    setBatchId(batch.id);

    const formData = new FormData();
    formData.append("batchId", String(batch.id));
    files.forEach((f) => formData.append("files", f));

    const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
    const uploadData = await uploadRes.json();
    setUploadedCreatives(uploadData.creatives || []);
    setUploading(false);
    setStep(2);
  };

  const updateAdName = async (creativeId: number, newName: string) => {
    setUploadedCreatives((prev) =>
      prev.map((c) => (c.id === creativeId ? { ...c, adName: newName } : c))
    );
    await fetch("/api/creative", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: creativeId, adName: newName }),
    });
  };

  const uploadThumbnail = async (creativeId: number, file: File) => {
    setThumbnailUploading(creativeId);
    const formData = new FormData();
    formData.append("creativeId", String(creativeId));
    formData.append("thumbnail", file);
    const res = await fetch("/api/creative/thumbnail", { method: "POST", body: formData });
    if (res.ok) {
      setUploadedCreatives((prev) =>
        prev.map((c) => (c.id === creativeId ? { ...c, thumbnailPath: file.name } : c))
      );
    }
    setThumbnailUploading(null);
  };

  const addField = (setter: React.Dispatch<React.SetStateAction<string[]>>) => {
    setter((prev) => [...prev, ""]);
  };

  const updateField = (setter: React.Dispatch<React.SetStateAction<string[]>>, idx: number, val: string) => {
    setter((prev) => prev.map((v, i) => (i === idx ? val : v)));
  };

  const removeField = (setter: React.Dispatch<React.SetStateAction<string[]>>, idx: number) => {
    setter((prev) => prev.filter((_, i) => i !== idx));
  };

  const saveBatchSettings = async () => {
    if (!batchId) return;
    const campaign = campaigns.find((c) => c.id === selectedCampaign);
    const adSet = adSets.find((a) => a.id === selectedAdSet);
    await fetch("/api/batch", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: batchId,
        campaignId: selectedCampaign,
        campaignName: campaign?.name || "",
        adSetId: selectedAdSet,
        adSetName: adSetMode === "per_creative" ? newAdSetName : (adSet?.name || newAdSetName),
        primaryTexts: primaryTexts.filter((t) => t.trim()),
        headlines: headlines.filter((t) => t.trim()),
        descriptions: descriptions.filter((t) => t.trim()),
        ctaType,
        websiteUrl,
        displayLink,
        launchAsPaused,
        enhancementsEnabled,
        adSetMode,
      }),
    });
  };

  const handleLaunch = async () => {
    await saveBatchSettings();
    setLaunching(true);
    setLaunchResult(null);
    const res = await fetch("/api/launch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ batchId }),
    });
    const data = await res.json();
    setLaunchResult(data);
    setLaunching(false);
  };

  if (configured === null) {
    return <div className="flex items-center justify-center h-64 text-zinc-500">Loading...</div>;
  }

  if (configured === false) {
    return (
      <div className="max-w-lg mt-16">
        <h2 className="text-2xl font-semibold mb-3">Setup Required</h2>
        <p className="text-zinc-400 mb-6 text-sm leading-relaxed">
          Connect your Meta account before uploading ads. You&apos;ll need your access token, ad account, and Facebook page.
        </p>
        <a href="/settings" className="inline-block px-5 py-2.5 bg-blue-600 hover:bg-blue-500 rounded-lg text-sm font-medium transition">
          Go to Settings →
        </a>
      </div>
    );
  }

  const steps = ["Upload Creatives", "Ad Copy & URL", "Campaign & Launch"];

  return (
    <div className="max-w-3xl">
      <h2 className="text-xl font-semibold mb-6">Upload Ads</h2>

      {/* Step indicator */}
      <div className="flex items-center gap-1 mb-8">
        {steps.map((label, i) => (
          <div key={label} className="flex items-center">
            <div
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition ${
                step === i + 1
                  ? "bg-blue-600/20 text-blue-400 border border-blue-500/30"
                  : step > i + 1
                  ? "bg-emerald-600/10 text-emerald-400 border border-emerald-500/20"
                  : "bg-zinc-800/50 text-zinc-500 border border-zinc-800"
              }`}
            >
              <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${
                step === i + 1 ? "bg-blue-600 text-white" : step > i + 1 ? "bg-emerald-600 text-white" : "bg-zinc-700 text-zinc-400"
              }`}>
                {step > i + 1 ? "✓" : i + 1}
              </span>
              <span>{label}</span>
            </div>
            {i < steps.length - 1 && (
              <div className={`w-8 h-px mx-1 ${step > i + 1 ? "bg-emerald-600/40" : "bg-zinc-800"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step 1: Upload */}
      {step === 1 && (
        <div className="space-y-4">
          <Card>
            <Label>Batch Name</Label>
            <Input value={batchName} onChange={(e) => setBatchName(e.target.value)} />
          </Card>

          <Card>
            <Label>Creatives</Label>
            <div
              onDrop={handleFileDrop}
              onDragOver={(e) => e.preventDefault()}
              className="border-2 border-dashed border-zinc-700 rounded-lg p-10 text-center hover:border-blue-500/50 hover:bg-blue-500/5 transition-all cursor-pointer mt-2"
            >
              <div className="text-3xl mb-3">📁</div>
              <p className="text-zinc-300 text-sm mb-1">Drag & drop images or videos</p>
              <p className="text-zinc-600 text-xs mb-3">JPG, PNG, MP4, MOV</p>
              <label className="inline-block px-4 py-2 bg-zinc-700 hover:bg-zinc-600 rounded-lg text-sm cursor-pointer transition">
                Browse Files
                <input type="file" multiple accept="image/*,video/*" onChange={handleFileSelect} className="hidden" />
              </label>
            </div>
          </Card>

          {files.length > 0 && (
            <Card>
              <Label>{files.length} file{files.length !== 1 ? "s" : ""} selected</Label>
              <div className="space-y-1.5 max-h-64 overflow-y-auto mt-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between bg-zinc-800 rounded-lg px-3 py-2.5">
                    <div className="flex items-center gap-3">
                      <span className="text-sm">{f.type.startsWith("video/") ? "📹" : "🖼️"}</span>
                      <span className="text-sm text-zinc-200 truncate max-w-sm">{f.name}</span>
                      <span className="text-xs text-zinc-500">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                    </div>
                    <button onClick={() => removeFile(i)} className="text-zinc-500 hover:text-red-400 transition text-sm px-1">✕</button>
                  </div>
                ))}
              </div>
            </Card>
          )}

          <Button onClick={createBatchAndUpload} disabled={files.length === 0 || uploading}>
            {uploading ? "Uploading..." : files.length === 0 ? "Select files to continue" : `Upload ${files.length} file${files.length !== 1 ? "s" : ""} →`}
          </Button>
        </div>
      )}

      {/* Step 2: Ad Copy */}
      {step === 2 && (
        <div className="space-y-4">
          {/* Uploaded creatives summary */}
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <span className="w-5 h-5 rounded-full bg-emerald-600 flex items-center justify-center text-[10px] text-white font-bold">✓</span>
              <span className="text-sm text-emerald-400">{uploadedCreatives.length} creative{uploadedCreatives.length !== 1 ? "s" : ""} uploaded</span>
            </div>
            <div className="space-y-2">
              {uploadedCreatives.map((c) => (
                <div key={c.id} className="flex items-center gap-3 bg-zinc-800 rounded-lg px-3 py-2.5">
                  <span className="text-sm shrink-0">{c.fileType === "video" ? "📹" : "🖼️"}</span>
                  <span className="text-xs text-zinc-500 truncate w-40 shrink-0">{c.fileName}</span>
                  <span className="text-zinc-700">→</span>
                  <Input
                    value={c.adName}
                    onChange={(e) => updateAdName(c.id, e.target.value)}
                    className="!py-1.5 !text-xs"
                  />
                  {c.fileType === "video" && (
                    <>
                      {c.thumbnailPath ? (
                        <span className="text-xs text-emerald-400 shrink-0">✓ Thumb</span>
                      ) : (
                        <label className="text-xs text-blue-400 hover:text-blue-300 cursor-pointer shrink-0 transition">
                          {thumbnailUploading === c.id ? "..." : "+ Thumb"}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => { if (e.target.files?.[0]) uploadThumbnail(c.id, e.target.files[0]); }}
                          />
                        </label>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>
          </Card>

          {/* Primary Text */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <Label>Primary Text</Label>
              <button onClick={() => addField(setPrimaryTexts)} className="text-xs text-blue-400 hover:text-blue-300 transition">+ Add variation</button>
            </div>
            <div className="space-y-2">
              {primaryTexts.map((t, i) => (
                <div key={i} className="flex gap-2">
                  <textarea
                    value={t}
                    onChange={(e) => updateField(setPrimaryTexts, i, e.target.value)}
                    rows={2}
                    placeholder="Enter primary text..."
                    className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                  />
                  {primaryTexts.length > 1 && (
                    <button onClick={() => removeField(setPrimaryTexts, i)} className="text-zinc-500 hover:text-red-400 self-start mt-2 transition">✕</button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-600 mt-2">Add up to 5 variations. Multiple variations are used in Per Creative mode only.</p>
          </Card>

          {/* Headlines */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <Label>Headlines</Label>
              <button onClick={() => addField(setHeadlines)} className="text-xs text-blue-400 hover:text-blue-300 transition">+ Add variation</button>
            </div>
            <div className="space-y-2">
              {headlines.map((t, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={t} onChange={(e) => updateField(setHeadlines, i, e.target.value)} placeholder="Enter headline..." />
                  {headlines.length > 1 && (
                    <button onClick={() => removeField(setHeadlines, i)} className="text-zinc-500 hover:text-red-400 transition">✕</button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-600 mt-2">Multiple variations are used in Per Creative mode only.</p>
          </Card>

          {/* Descriptions */}
          <Card>
            <div className="flex items-center justify-between mb-3">
              <Label>Descriptions</Label>
              <button onClick={() => addField(setDescriptions)} className="text-xs text-blue-400 hover:text-blue-300 transition">+ Add variation</button>
            </div>
            <div className="space-y-2">
              {descriptions.map((t, i) => (
                <div key={i} className="flex gap-2">
                  <Input value={t} onChange={(e) => updateField(setDescriptions, i, e.target.value)} placeholder="Enter description..." />
                  {descriptions.length > 1 && (
                    <button onClick={() => removeField(setDescriptions, i)} className="text-zinc-500 hover:text-red-400 transition">✕</button>
                  )}
                </div>
              ))}
            </div>
            <p className="text-xs text-zinc-600 mt-2">Multiple variations are used in Per Creative mode only.</p>
          </Card>

          {/* URL + CTA */}
          <Card>
            <Label>Destination & CTA</Label>
            <div className="space-y-3 mt-2">
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Website URL *</label>
                <Input value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} placeholder="https://yoursite.com/landing-page" />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Display Link (optional)</label>
                <Input value={displayLink} onChange={(e) => setDisplayLink(e.target.value)} placeholder="yoursite.com" />
              </div>
              <div>
                <label className="text-xs text-zinc-500 mb-1 block">Call to Action</label>
                <Select value={ctaType} onChange={(e) => setCtaType(e.target.value)}>
                  {CTA_OPTIONS.map((cta) => (
                    <option key={cta} value={cta}>{cta.replace(/_/g, " ")}</option>
                  ))}
                </Select>
              </div>
            </div>
          </Card>

          <div className="flex gap-3">
            <Button variant="secondary" onClick={() => setStep(1)}>← Back</Button>
            <Button
              onClick={() => {
                if (!websiteUrl.trim() || !primaryTexts.some((t) => t.trim()) || !headlines.some((t) => t.trim())) {
                  alert("Fill in at least one primary text, one headline, and the website URL.");
                  return;
                }
                setStep(3);
              }}
            >
              Next: Select Campaign →
            </Button>
          </div>
        </div>
      )}

      {/* Step 3: Campaign & Launch */}
      {step === 3 && (
        <div className="space-y-4">
          <Card>
            <Label>Campaign</Label>
            {loadingCampaigns ? (
              <p className="text-sm text-zinc-500 mt-2">Loading campaigns...</p>
            ) : (
              <Select value={selectedCampaign} onChange={(e) => setSelectedCampaign(e.target.value)} className="mt-2">
                <option value="">Select a campaign</option>
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>{c.name} ({c.status})</option>
                ))}
              </Select>
            )}
          </Card>

          <Card>
            <Label>Ad Set Mode</Label>
            <div className="space-y-3 mt-2">
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="adSetMode"
                  value="single"
                  checked={adSetMode === "single"}
                  onChange={() => setAdSetMode("single")}
                  className="w-4 h-4 mt-0.5 accent-blue-500"
                />
                <div>
                  <span className="text-sm text-zinc-200 group-hover:text-white transition font-medium">Single ad set</span>
                  <p className="text-xs text-zinc-500 mt-0.5">All ads in one ad set. Best for broad testing — Meta distributes spend across creatives.</p>
                </div>
              </label>
              <label className="flex items-start gap-3 cursor-pointer group">
                <input
                  type="radio"
                  name="adSetMode"
                  value="per_creative"
                  checked={adSetMode === "per_creative"}
                  onChange={() => setAdSetMode("per_creative")}
                  className="w-4 h-4 mt-0.5 accent-blue-500"
                />
                <div>
                  <span className="text-sm text-zinc-200 group-hover:text-white transition font-medium">Per creative</span>
                  <p className="text-xs text-zinc-500 mt-0.5">One ad set per creative. Each gets its own budget and supports multiple text variations that Meta rotates.</p>
                </div>
              </label>
            </div>
          </Card>

          {selectedCampaign && (
            <Card>
              {adSetMode === "per_creative" ? (
                <>
                  <Label>Ad Set</Label>
                  <p className="text-xs text-zinc-500 mb-3">
                    Select a source ad set to copy targeting & budget from. One new ad set will be created per creative.
                  </p>
                  {loadingAdSets ? (
                    <p className="text-sm text-zinc-500 mt-2">Loading ad sets...</p>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-zinc-500 mb-1 block">Copy settings from</label>
                        <Select value={sourceAdSet} onChange={(e) => { setSourceAdSet(e.target.value); setSelectedAdSet(e.target.value); }}>
                          <option value="">Select source ad set</option>
                          {adSets.map((a) => (
                            <option key={a.id} value={a.id}>{a.name} ({a.status})</option>
                          ))}
                        </Select>
                      </div>
                      <div>
                        <label className="text-xs text-zinc-500 mb-1 block">Base ad set name</label>
                        <Input value={newAdSetName} onChange={(e) => setNewAdSetName(e.target.value)} placeholder="e.g. Angle 3" />
                        {newAdSetName.trim() && uploadedCreatives.length > 0 && (
                          <p className="text-xs text-zinc-500 mt-1.5">
                            Preview: &quot;{newAdSetName} - {uploadedCreatives[0]?.adName || uploadedCreatives[0]?.fileName?.replace(/\.[^.]+$/, "") || "creative"}&quot;{uploadedCreatives.length > 1 && `, "${newAdSetName} - ${uploadedCreatives[1]?.adName || uploadedCreatives[1]?.fileName?.replace(/\.[^.]+$/, "") || "creative"}", ...`}
                          </p>
                        )}
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <Label>Ad Set</Label>
                    <button
                      onClick={() => { setCreateNewAdSet(!createNewAdSet); setSelectedAdSet(""); }}
                      className="text-xs text-blue-400 hover:text-blue-300 transition"
                    >
                      {createNewAdSet ? "Use existing ad set" : "+ Create new ad set"}
                    </button>
                  </div>
                  <p className="text-xs text-zinc-500 mb-3">
                    {createNewAdSet
                      ? "Create a new ad set by copying targeting & budget from an existing one."
                      : "Add ads to an existing standard ad set."}
                  </p>
                  {loadingAdSets ? (
                    <p className="text-sm text-zinc-500 mt-2">Loading ad sets...</p>
                  ) : createNewAdSet ? (
                    <div className="space-y-3">
                      <div>
                        <label className="text-xs text-zinc-500 mb-1 block">Copy settings from</label>
                        <Select value={sourceAdSet} onChange={(e) => setSourceAdSet(e.target.value)}>
                          <option value="">Select source ad set</option>
                          {adSets.map((a) => (
                            <option key={a.id} value={a.id}>{a.name} ({a.status})</option>
                          ))}
                        </Select>
                      </div>
                      <div>
                        <label className="text-xs text-zinc-500 mb-1 block">New ad set name</label>
                        <Input value={newAdSetName} onChange={(e) => setNewAdSetName(e.target.value)} placeholder="e.g. Angle 3 - New Creatives" />
                      </div>
                      <Button
                        variant="secondary"
                        disabled={!sourceAdSet || !newAdSetName.trim() || creatingAdSet}
                        onClick={async () => {
                          setCreatingAdSet(true);
                          try {
                            const res = await fetch("/api/meta/adsets", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ name: newAdSetName, campaignId: selectedCampaign, sourceAdSetId: sourceAdSet }),
                            });
                            const data = await res.json();
                            if (data.adSet?.id) {
                              setSelectedAdSet(data.adSet.id);
                              setAdSets((prev) => [...prev, { id: data.adSet.id, name: newAdSetName, status: "PAUSED" }]);
                              setCreateNewAdSet(false);
                            } else {
                              alert(data.error || "Failed to create ad set");
                            }
                          } catch {
                            alert("Failed to create ad set");
                          }
                          setCreatingAdSet(false);
                        }}
                      >
                        {creatingAdSet ? "Creating..." : "Create Ad Set"}
                      </Button>
                    </div>
                  ) : (
                    <Select value={selectedAdSet} onChange={(e) => setSelectedAdSet(e.target.value)}>
                      <option value="">Select an ad set</option>
                      {adSets.map((a) => (
                        <option key={a.id} value={a.id}>{a.name} ({a.status})</option>
                      ))}
                    </Select>
                  )}
                </>
              )}
            </Card>
          )}

          <Card>
            <Label>Launch Options</Label>
            <div className="space-y-3 mt-2">
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" checked={launchAsPaused} onChange={(e) => setLaunchAsPaused(e.target.checked)} className="w-4 h-4 rounded" />
                <span className="text-sm text-zinc-200 group-hover:text-white transition">Launch as paused</span>
                <span className="text-xs text-zinc-500">Review in Ads Manager before activating</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer group">
                <input type="checkbox" checked={enhancementsEnabled} onChange={(e) => setEnhancementsEnabled(e.target.checked)} className="w-4 h-4 rounded" />
                <span className="text-sm text-zinc-200 group-hover:text-white transition">Enable creative enhancements</span>
                <span className="text-xs text-zinc-500">Meta AI auto-adjusts your creative</span>
              </label>
            </div>
          </Card>

          {/* Summary */}
          <Card className="border-zinc-700">
            <Label>Summary</Label>
            <div className="grid grid-cols-2 gap-y-2 gap-x-8 mt-2 text-sm">
              <span className="text-zinc-500">Ad set mode</span>
              <span className="text-zinc-200">{adSetMode === "single" ? "Single ad set" : "Per creative"}</span>
              <span className="text-zinc-500">Creatives</span>
              <span className="text-zinc-200">{uploadedCreatives.length}{adSetMode === "per_creative" ? ` (${uploadedCreatives.length} ad sets)` : ""}</span>
              <span className="text-zinc-500">Text variations</span>
              <span className="text-zinc-200">
                {primaryTexts.filter((t) => t.trim()).length} primary, {headlines.filter((t) => t.trim()).length} headline{headlines.filter((t) => t.trim()).length !== 1 ? "s" : ""}, {descriptions.filter((t) => t.trim()).length} description{descriptions.filter((t) => t.trim()).length !== 1 ? "s" : ""}
              </span>
              <span className="text-zinc-500">CTA</span>
              <span className="text-zinc-200">{ctaType.replace(/_/g, " ")}</span>
              <span className="text-zinc-500">URL</span>
              <span className="text-zinc-200 truncate">{websiteUrl || "—"}</span>
              <span className="text-zinc-500">Enhancements</span>
              <span className="text-zinc-200">{enhancementsEnabled ? "On" : "Off"}</span>
              <span className="text-zinc-500">Launch status</span>
              <span className="text-zinc-200">{launchAsPaused ? "Paused" : "Active"}</span>
            </div>
          </Card>

          {launchResult && (
            <Card className={launchResult.status === "complete" ? "border-emerald-800 bg-emerald-950/30" : "border-red-800 bg-red-950/30"}>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{launchResult.status === "complete" ? "✅" : "⚠️"}</span>
                <span className="text-sm font-medium">
                  {launchResult.status === "complete" ? "Launch Complete" : "Finished with Errors"}
                </span>
              </div>
              <p className="text-sm text-zinc-300">
                {launchResult.adsCreated} ad{launchResult.adsCreated !== 1 ? "s" : ""} created
                {launchResult.adsErrored > 0 && `, ${launchResult.adsErrored} error${launchResult.adsErrored !== 1 ? "s" : ""}`}
              </p>
              {launchResult.errorLog.length > 0 && (
                <div className="mt-3 space-y-1">
                  {launchResult.errorLog.map((err, i) => (
                    <p key={i} className="text-xs text-red-400 font-mono">{err}</p>
                  ))}
                </div>
              )}
            </Card>
          )}

          <div className="flex gap-3">
            {launchResult?.status === "complete" ? (
              <Button variant="primary" onClick={() => { setStep(1); setFiles([]); setUploadedCreatives([]); setBatchId(null); setLaunchResult(null); setSelectedAdSet(""); setSelectedCampaign(""); setPrimaryTexts([""]); setHeadlines([""]); setDescriptions([""]); setWebsiteUrl(""); setDisplayLink(""); }}>
                ✨ Upload Another Batch
              </Button>
            ) : (
              <>
                <Button variant="secondary" onClick={() => setStep(2)}>← Back</Button>
                <Button variant="success" onClick={handleLaunch} disabled={!selectedAdSet || launching}>
                  {launching ? "Launching..." : `🚀 Launch ${uploadedCreatives.length} Ad${uploadedCreatives.length !== 1 ? "s" : ""}`}
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
