"use client";

import { useEffect, useState } from "react";

interface AdAccount {
  id: string;
  name: string;
  account_id: string;
  currency: string;
}

interface Page {
  id: string;
  name: string;
}

function Card({ children }: { children: React.ReactNode }) {
  return <div className="bg-zinc-900/70 border border-zinc-700/50 rounded-lg p-5">{children}</div>;
}

function Label({ children }: { children: React.ReactNode }) {
  return <label className="text-xs font-medium text-zinc-400 uppercase tracking-wider mb-2 block">{children}</label>;
}

export default function SettingsPage() {
  const [token, setToken] = useState("");
  const [tokenPreview, setTokenPreview] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<AdAccount[]>([]);
  const [pages, setPages] = useState<Page[]>([]);
  const [selectedAccount, setSelectedAccount] = useState("");
  const [selectedPage, setSelectedPage] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState<"success" | "error">("success");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/settings")
      .then((r) => r.json())
      .then((data) => {
        if (data.configured) {
          setTokenPreview(data.tokenPreview);
          setSelectedAccount(data.selectedAdAccountId || "");
          setSelectedPage(data.selectedPageId || "");
        }
        setLoading(false);
      });
  }, []);

  const showMessage = (text: string, type: "success" | "error" = "success") => {
    setMessage(text);
    setMessageType(type);
    setTimeout(() => setMessage(""), 4000);
  };

  const saveToken = async () => {
    if (!token.trim()) return;
    setSaving(true);
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ metaAccessToken: token }),
    });
    if (res.ok) {
      setTokenPreview(`...${token.slice(-8)}`);
      setToken("");
      showMessage("Token saved. Loading accounts...");
      loadAccounts();
      loadPages();
    } else {
      showMessage("Failed to save token", "error");
    }
    setSaving(false);
  };

  const loadAccounts = async () => {
    const res = await fetch("/api/meta/accounts");
    const data = await res.json();
    if (data.accounts) setAccounts(data.accounts);
    else showMessage(data.error || "Failed to load accounts", "error");
  };

  const loadPages = async () => {
    const res = await fetch("/api/meta/pages");
    const data = await res.json();
    if (data.pages) setPages(data.pages);
  };

  const saveAccount = async () => {
    if (!selectedAccount) return;
    const acct = accounts.find((a) => a.id === selectedAccount);
    const page = pages.find((p) => p.id === selectedPage);
    setSaving(true);
    await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        selectedAdAccountId: selectedAccount,
        selectedAdAccountName: acct?.name || "",
        selectedPageId: selectedPage || undefined,
        selectedPageName: page?.name || undefined,
      }),
    });
    showMessage("Settings saved!");
    setSaving(false);
  };

  useEffect(() => {
    if (tokenPreview) {
      loadAccounts();
      loadPages();
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tokenPreview]);

  if (loading) return <div className="flex items-center justify-center h-64 text-zinc-500">Loading...</div>;

  return (
    <div className="max-w-2xl">
      <h2 className="text-xl font-semibold mb-6">Settings</h2>

      <div className="space-y-4">
        {/* Access Token */}
        <Card>
          <Label>Meta Access Token</Label>
          {tokenPreview && (
            <p className="text-xs text-zinc-500 mb-3">
              Current token: <span className="font-mono text-zinc-400">{tokenPreview}</span>
            </p>
          )}
          <div className="flex gap-2">
            <input
              type="text"
              value={token}
              onChange={(e) => setToken(e.target.value.trim())}
              placeholder={tokenPreview ? "Enter new token to replace" : "Paste your access token"}
              className="flex-1 bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:ring-2 focus:ring-blue-500 transition font-mono text-xs"
            />
            <button
              onClick={saveToken}
              disabled={saving || !token.trim()}
              className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition"
            >
              Save
            </button>
          </div>
          <p className="text-xs text-zinc-600 mt-3">
            Get your token from the{" "}
            <a href="https://developers.facebook.com/tools/explorer/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-blue-300 transition">
              Meta Graph API Explorer ↗
            </a>
          </p>
        </Card>

        {/* Ad Account */}
        {accounts.length > 0 && (
          <Card>
            <Label>Ad Account</Label>
            <select
              value={selectedAccount}
              onChange={(e) => setSelectedAccount(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition mt-1"
            >
              <option value="">Select an ad account</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>{a.name} ({a.account_id}) — {a.currency}</option>
              ))}
            </select>
          </Card>
        )}

        {/* Page */}
        {pages.length > 0 && (
          <Card>
            <Label>Facebook Page</Label>
            <select
              value={selectedPage}
              onChange={(e) => setSelectedPage(e.target.value)}
              className="w-full bg-zinc-800 border border-zinc-700 rounded-lg px-3 py-2.5 text-sm text-zinc-100 focus:outline-none focus:ring-2 focus:ring-blue-500 transition mt-1"
            >
              <option value="">Select a page</option>
              {pages.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <p className="text-xs text-zinc-600 mt-2">Your ads will be published from this page.</p>
          </Card>
        )}

        {(accounts.length > 0 || pages.length > 0) && (
          <button
            onClick={saveAccount}
            disabled={saving}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg text-sm font-medium transition"
          >
            Save Settings
          </button>
        )}

        {message && (
          <div className={`text-sm px-4 py-3 rounded-lg ${messageType === "success" ? "bg-emerald-950/30 border border-emerald-800 text-emerald-400" : "bg-red-950/30 border border-red-800 text-red-400"}`}>
            {message}
          </div>
        )}
      </div>
    </div>
  );
}
