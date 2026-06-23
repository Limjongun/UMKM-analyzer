"use client";

import { useEffect, useState } from "react";
import { fetchWithAuth } from "@/lib/api";
import { formatRupiahShort } from "@/lib/utils";
import Topbar from "@/components/dashboard/Topbar";
import { 
  TrendingUp, Activity, Crosshair, Target,
  Plus, Play, Pause, CheckCircle2, MoreVertical, LayoutGrid, X, RefreshCw, Settings as SettingsIcon
} from "lucide-react";

export default function AdsClient() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>({
    totalSpend: 0, totalRevenue: 0, totalConversions: 0, globalRoas: 0, globalCpa: 0
  });
  const [loading, setLoading] = useState(true);

  // Modals
  const [showAddModal, setShowAddModal] = useState(false);
  const [showMetricsModal, setShowMetricsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [activeCampaign, setActiveCampaign] = useState<any>(null);

  // Sync state
  const [isSyncing, setIsSyncing] = useState(false);

  // Form states
  const [formName, setFormName] = useState("");
  const [formPlatform, setFormPlatform] = useState("META");
  const [formBudget, setFormBudget] = useState(0);
  const [formExternalId, setFormExternalId] = useState("");

  const [formSpent, setFormSpent] = useState(0);
  const [formImpressions, setFormImpressions] = useState(0);
  const [formClicks, setFormClicks] = useState(0);

  // Settings
  const [metaAccessToken, setMetaAccessToken] = useState("");
  const [metaAdAccountId, setMetaAdAccountId] = useState("");

  const [googleDeveloperToken, setGoogleDeveloperToken] = useState("");
  const [googleClientId, setGoogleClientId] = useState("");
  const [googleClientSecret, setGoogleClientSecret] = useState("");
  const [googleRefreshToken, setGoogleRefreshToken] = useState("");
  const [googleCustomerId, setGoogleCustomerId] = useState("");

  const [tiktokAccessToken, setTikTokAccessToken] = useState("");
  const [tiktokAdvertiserId, setTikTokAdvertiserId] = useState("");

  const fetchData = async () => {
    try {
      setLoading(true);
      const [adsRes, sumRes, settingsRes] = await Promise.all([
        fetchWithAuth("http://localhost:4000/api/ads"),
        fetchWithAuth("http://localhost:4000/api/ads/summary"),
        fetchWithAuth("http://localhost:4000/api/ads/settings")
      ]);
      setCampaigns(await adsRes.json());
      setSummary(await sumRes.json());
      
      const settings = await settingsRes.json();
      setMetaAccessToken(settings.metaAccessToken || "");
      setMetaAdAccountId(settings.metaAdAccountId || "");
      setGoogleDeveloperToken(settings.googleDeveloperToken || "");
      setGoogleClientId(settings.googleClientId || "");
      setGoogleClientSecret(settings.googleClientSecret || "");
      setGoogleRefreshToken(settings.googleRefreshToken || "");
      setGoogleCustomerId(settings.googleCustomerId || "");
      setTikTokAccessToken(settings.tiktokAccessToken || "");
      setTikTokAdvertiserId(settings.tiktokAdvertiserId || "");
    } catch (error) {
      console.error("Failed to fetch ads", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData(); }, []);

  const handleAddCampaign = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchWithAuth("http://localhost:4000/api/ads", {
        method: "POST",
        body: JSON.stringify({ name: formName, platform: formPlatform, budget: formBudget, externalId: formExternalId })
      });
      setShowAddModal(false);
      setFormName(""); setFormBudget(0); setFormExternalId("");
      fetchData();
    } catch (e) {
      alert("Gagal menambah kampanye.");
    }
  };

  const handleUpdateMetrics = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchWithAuth(`http://localhost:4000/api/ads/${activeCampaign.id}/metrics`, {
        method: "PATCH",
        body: JSON.stringify({ spent: formSpent, impressions: formImpressions, clicks: formClicks })
      });
      setShowMetricsModal(false);
      setActiveCampaign(null);
      fetchData();
    } catch (e) {
      alert("Gagal update metrik.");
    }
  };

  const toggleStatus = async (id: string, currentStatus: string) => {
    let newStatus = "ACTIVE";
    if (currentStatus === "ACTIVE") newStatus = "PAUSED";
    else if (currentStatus === "PAUSED") newStatus = "ACTIVE";
    else return;

    try {
      await fetchWithAuth(`http://localhost:4000/api/ads/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus })
      });
      fetchData();
    } catch (e) {
      alert("Gagal merubah status.");
    }
  };

  const markCompleted = async (id: string) => {
    if (!confirm("Tandai kampanye sebagai selesai?")) return;
    try {
      await fetchWithAuth(`http://localhost:4000/api/ads/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "COMPLETED" })
      });
      fetchData();
    } catch (e) {
      alert("Gagal merubah status.");
    }
  };

  const openMetricsModal = (c: any) => {
    setActiveCampaign(c);
    setFormSpent(c.spent);
    setFormImpressions(c.impressions);
    setFormClicks(c.clicks);
    setShowMetricsModal(true);
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await fetchWithAuth("http://localhost:4000/api/ads/settings", {
        method: "POST",
        body: JSON.stringify({ 
          metaAccessToken, metaAdAccountId,
          googleDeveloperToken, googleClientId, googleClientSecret, googleRefreshToken, googleCustomerId,
          tiktokAccessToken, tiktokAdvertiserId
        })
      });
      setShowSettingsModal(false);
      alert("Pengaturan integrasi disimpan!");
    } catch (e) {
      alert("Gagal menyimpan pengaturan.");
    }
  };

  const handleSync = async () => {
    setIsSyncing(true);
    try {
      const res = await fetchWithAuth("http://localhost:4000/api/ads/sync", { method: "POST" });
      const data = await res.json();
      
      if (data.error) {
        alert("Sync Error: " + data.error);
      } else {
        let msg = data.message;
        if (data.errors && data.errors.length > 0) {
          msg += `\nNamun ada error pada campaign tertentu: \n${data.errors.map((e: any) => e.error).join("\n")}`;
        }
        alert(msg);
        fetchData();
      }
    } catch (e) {
      alert("Gagal melakukan sync ke Meta API.");
    } finally {
      setIsSyncing(false);
    }
  };

  const PlatformIcon = (platform: string) => {
    switch (platform) {
      case "META": return <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-xs">M</div>;
      case "GOOGLE": return <div className="w-8 h-8 rounded-full bg-red-100 text-red-600 flex items-center justify-center font-bold text-xs">G</div>;
      case "TIKTOK": return <div className="w-8 h-8 rounded-full bg-black text-white flex items-center justify-center font-bold text-xs">T</div>;
      default: return <LayoutGrid size={16} />;
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#F3F7F8]">
      <Topbar title="Ads Manager" subtitle="Pantau dan kelola kampanye iklan dari berbagai platform" />
      
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* KPI Row */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-blue-50 rounded-full opacity-50" />
            <div className="text-gray-500 text-xs font-semibold mb-2 flex items-center gap-2">
              <Activity size={14} className="text-blue-500" />
              Global ROAS
            </div>
            <div className="flex items-end gap-3">
              <div className={`text-3xl font-black ${summary.globalRoas >= 3 ? "text-green-500" : summary.globalRoas < 1 ? "text-red-500" : "text-gray-800"}`}>
                {summary.globalRoas.toFixed(2)}x
              </div>
            </div>
            <p className="text-[10px] text-gray-400 mt-2">Target sehat: &gt; 3.00x</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-orange-50 rounded-full opacity-50" />
            <div className="text-gray-500 text-xs font-semibold mb-2 flex items-center gap-2">
              <TrendingUp size={14} className="text-orange-500" />
              Total Ad Spend
            </div>
            <div className="text-2xl font-black text-gray-800">
              {formatRupiahShort(summary.totalSpend)}
            </div>
            <p className="text-[10px] text-gray-400 mt-2">Seluruh platform aktif</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-emerald-50 rounded-full opacity-50" />
            <div className="text-gray-500 text-xs font-semibold mb-2 flex items-center gap-2">
              <Target size={14} className="text-emerald-500" />
              Total Ad Revenue
            </div>
            <div className="text-2xl font-black text-emerald-600">
              {formatRupiahShort(summary.totalRevenue)}
            </div>
            <p className="text-[10px] text-gray-400 mt-2">Pendapatan tertaut kampanye</p>
          </div>

          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm relative overflow-hidden">
            <div className="absolute -right-4 -top-4 w-16 h-16 bg-purple-50 rounded-full opacity-50" />
            <div className="text-gray-500 text-xs font-semibold mb-2 flex items-center gap-2">
              <Crosshair size={14} className="text-purple-500" />
              Avg. Cost per Action (CPA)
            </div>
            <div className="text-2xl font-black text-gray-800">
              {formatRupiahShort(summary.globalCpa)}
            </div>
            <p className="text-[10px] text-gray-400 mt-2">Berdasarkan {summary.totalConversions} konversi (pesanan)</p>
          </div>
        </div>

        {/* Campaign List */}
        <div className="bg-white border border-gray-100 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between bg-white">
            <div>
              <h3 className="font-bold text-gray-800 text-base">Campaign Manager</h3>
              <p className="text-xs text-gray-400">Kelola kampanye dan sinkronisasi otomatis via Meta API.</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setShowSettingsModal(true)}
                className="bg-gray-100 hover:bg-gray-200 text-gray-600 px-3 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2"
                title="Integrasi API"
              >
                <SettingsIcon size={14} /> Integrasi
              </button>
              <button
                onClick={handleSync}
                disabled={isSyncing}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 shadow-lg shadow-blue-500/20"
              >
                <RefreshCw size={14} className={isSyncing ? "animate-spin" : ""} /> {isSyncing ? "Syncing..." : "Sync Meta"}
              </button>
              <button
                onClick={() => setShowAddModal(true)}
                className="bg-[#0EA5A0] hover:bg-[#0b8e89] text-white px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2"
              >
                <Plus size={14} /> Buat Kampanye
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-gray-50/50 text-[11px] uppercase tracking-wider text-gray-500 font-semibold border-b border-gray-100">
                  <th className="p-4 w-10">St</th>
                  <th className="p-4">Kampanye</th>
                  <th className="p-4 text-right">Budget</th>
                  <th className="p-4 text-right">Spent</th>
                  <th className="p-4 text-center">CTR</th>
                  <th className="p-4 text-center">Conversions</th>
                  <th className="p-4 text-right">Revenue</th>
                  <th className="p-4 text-center">ROAS</th>
                  <th className="p-4 text-center">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {campaigns.map((c) => (
                  <tr key={c.id} className="hover:bg-gray-50/50 transition group">
                    <td className="p-4">
                      {c.status === "ACTIVE" && <div className="w-2.5 h-2.5 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]" title="Active" />}
                      {c.status === "PAUSED" && <div className="w-2.5 h-2.5 rounded-full bg-orange-400" title="Paused" />}
                      {c.status === "COMPLETED" && <div className="w-2.5 h-2.5 rounded-full bg-gray-300" title="Completed" />}
                    </td>
                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        {PlatformIcon(c.platform)}
                        <div>
                          <div className="font-bold text-sm text-gray-800">{c.name}</div>
                          <div className="text-[10px] text-gray-400 uppercase tracking-wider">{c.platform}</div>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="text-sm text-gray-600 font-medium">{formatRupiahShort(c.budget)}</div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="text-sm font-bold text-gray-800">{formatRupiahShort(c.spent)}</div>
                      <div className="w-full bg-gray-100 rounded-full h-1.5 mt-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full ${c.spent >= c.budget ? 'bg-red-500' : 'bg-[#0EA5A0]'}`} 
                          style={{ width: `${Math.min(100, (c.spent / (c.budget || 1)) * 100)}%` }} 
                        />
                      </div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="text-sm font-bold text-gray-700">{c.ctr.toFixed(2)}%</div>
                      <div className="text-[10px] text-gray-400">{c.clicks.toLocaleString()} clicks</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="text-sm font-bold text-gray-700">{c.conversions}</div>
                      <div className="text-[10px] text-gray-400">CPA: {formatRupiahShort(c.cpa)}</div>
                    </td>
                    <td className="p-4 text-right">
                      <div className="text-sm font-bold text-emerald-600">{formatRupiahShort(c.revenue)}</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className={`inline-flex items-center justify-center px-2 py-1 rounded border text-xs font-bold
                        ${c.roas >= 3 ? "bg-green-50 border-green-200 text-green-700" : 
                          c.roas >= 1 ? "bg-orange-50 border-orange-200 text-orange-700" : 
                          c.spent > 0 ? "bg-red-50 border-red-200 text-red-700" : "bg-gray-50 border-gray-200 text-gray-500"}`}
                      >
                        {c.spent > 0 ? `${c.roas.toFixed(2)}x` : "-"}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition">
                        <button onClick={() => openMetricsModal(c)} className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg text-xs font-semibold" title="Update Metrics">
                          Update
                        </button>
                        {c.status !== "COMPLETED" && (
                          <button onClick={() => toggleStatus(c.id, c.status)} className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg" title={c.status === "ACTIVE" ? "Pause" : "Play"}>
                            {c.status === "ACTIVE" ? <Pause size={14} /> : <Play size={14} />}
                          </button>
                        )}
                        {c.status !== "COMPLETED" && (
                          <button onClick={() => markCompleted(c.id)} className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg" title="Selesai">
                            <CheckCircle2 size={14} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {campaigns.length === 0 && !loading && (
                  <tr>
                    <td colSpan={9} className="p-8 text-center text-sm text-gray-400">Belum ada kampanye iklan. Tambahkan kampanye pertama Anda.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add Campaign Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Buat Kampanye Baru</h3>
                <p className="text-xs text-gray-400">Pilih platform dan tetapkan anggaran</p>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-gray-400 hover:bg-gray-100 p-2 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleAddCampaign} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Platform Iklan</label>
                <select required value={formPlatform} onChange={(e) => setFormPlatform(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0] bg-white">
                  <option value="META">Meta Ads (Facebook & Instagram)</option>
                  <option value="GOOGLE">Google Ads</option>
                  <option value="TIKTOK">TikTok Ads</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Nama Kampanye</label>
                <input required type="text" placeholder="Misal: Promo Kemerdekaan" value={formName} onChange={(e) => setFormName(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
              </div>
              {(formPlatform === "META" || formPlatform === "GOOGLE" || formPlatform === "TIKTOK") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">ID Kampanye (External ID)</label>
                  <input type="text" placeholder="ID Kampanye (untuk Auto-Sync)" value={formExternalId} onChange={(e) => setFormExternalId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  <p className="text-[10px] text-gray-400 mt-1">Kosongkan jika hanya ingin input manual tanpa fitur Sync.</p>
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Anggaran / Budget (Rp)</label>
                <input required type="number" min="0" placeholder="0" value={formBudget} onChange={(e) => setFormBudget(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
              </div>
              <button type="submit" className="w-full bg-[#0EA5A0] hover:bg-[#0b8e89] text-white rounded-xl py-3 text-sm font-bold transition shadow-lg shadow-teal-500/20 mt-4">
                Buat Kampanye
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Update Metrics Modal */}
      {showMetricsModal && activeCampaign && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Update Metrik: {activeCampaign.name}</h3>
                <p className="text-xs text-gray-400">Sesuaikan performa iklan secara manual</p>
              </div>
              <button onClick={() => setShowMetricsModal(false)} className="text-gray-400 hover:bg-gray-100 p-2 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleUpdateMetrics} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Total Spent / Terpakai (Rp)</label>
                <input required type="number" min="0" value={formSpent} onChange={(e) => setFormSpent(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Impressions</label>
                  <input required type="number" min="0" value={formImpressions} onChange={(e) => setFormImpressions(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">Clicks</label>
                  <input required type="number" min="0" value={formClicks} onChange={(e) => setFormClicks(Number(e.target.value))} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                </div>
              </div>
              <div className="bg-blue-50 text-blue-700 text-xs p-3 rounded-lg mt-2">
                <strong>Catatan:</strong> Metrik <em>Conversions</em> dan <em>Revenue</em> dihitung secara otomatis berdasarkan Pesanan yang ditandai bersumber dari kampanye ini.
              </div>
              <button type="submit" className="w-full bg-[#0EA5A0] hover:bg-[#0b8e89] text-white rounded-xl py-3 text-sm font-bold transition shadow-lg shadow-teal-500/20 mt-4">
                Simpan Perubahan
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Settings Modal */}
      {showSettingsModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl w-full max-w-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white z-10">
              <div>
                <h3 className="font-bold text-gray-900 text-lg">Integrasi Platform Iklan</h3>
                <p className="text-xs text-gray-400">Masukkan kredensial API untuk fitur Auto-Sync dari Meta & Google</p>
              </div>
              <button onClick={() => setShowSettingsModal(false)} className="text-gray-400 hover:bg-gray-100 p-2 rounded-xl"><X size={20} /></button>
            </div>
            <form onSubmit={handleSaveSettings} className="p-6 overflow-y-auto">
              <div className="bg-orange-50 border border-orange-100 p-3 rounded-lg text-xs text-orange-800 mb-6">
                <strong>Perhatian:</strong> Simpan token Anda dengan aman. Token ini digunakan khusus untuk menarik data Spend dan metrik performa secara otomatis saat tombol Sync ditekan.
              </div>

              {/* Meta Settings */}
              <div className="mb-8">
                <h4 className="font-bold text-blue-700 mb-3 flex items-center gap-2 border-b pb-2">
                  <div className="w-6 h-6 rounded bg-blue-100 flex items-center justify-center text-xs">M</div> Meta Ads (Facebook & Instagram)
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Meta Access Token (ads_read)</label>
                    <input type="text" placeholder="EAAI..." value={metaAccessToken} onChange={(e) => setMetaAccessToken(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Meta Ad Account ID</label>
                    <input type="text" placeholder="act_..." value={metaAdAccountId} onChange={(e) => setMetaAdAccountId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                </div>
              </div>

              {/* Google Settings */}
              <div className="mb-8">
                <h4 className="font-bold text-red-600 mb-3 flex items-center gap-2 border-b pb-2">
                  <div className="w-6 h-6 rounded bg-red-100 flex items-center justify-center text-xs">G</div> Google Ads (Search & Display)
                </h4>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Developer Token</label>
                    <input type="text" value={googleDeveloperToken} onChange={(e) => setGoogleDeveloperToken(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Client ID</label>
                    <input type="text" value={googleClientId} onChange={(e) => setGoogleClientId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Client Secret</label>
                    <input type="text" value={googleClientSecret} onChange={(e) => setGoogleClientSecret(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Refresh Token</label>
                    <input type="text" value={googleRefreshToken} onChange={(e) => setGoogleRefreshToken(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Customer ID (Tanpa Strip)</label>
                    <input type="text" placeholder="Contoh: 1234567890" value={googleCustomerId} onChange={(e) => setGoogleCustomerId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                </div>
              </div>

              {/* TikTok Settings */}
              <div className="mb-4">
                <h4 className="font-bold text-black mb-3 flex items-center gap-2 border-b pb-2">
                  <div className="w-6 h-6 rounded bg-black text-white flex items-center justify-center text-xs">T</div> TikTok Ads
                </h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Access Token</label>
                    <input type="text" placeholder="Tiktok Access Token" value={tiktokAccessToken} onChange={(e) => setTikTokAccessToken(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">Advertiser ID</label>
                    <input type="text" placeholder="ID Akun Pengiklan" value={tiktokAdvertiserId} onChange={(e) => setTikTokAdvertiserId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#0EA5A0]" />
                  </div>
                </div>
              </div>
              
              <div className="sticky bottom-0 bg-white pt-4 pb-2 border-t mt-6">
                <button type="submit" className="w-full bg-[#0EA5A0] hover:bg-[#0b8e89] text-white rounded-xl py-3 text-sm font-bold transition shadow-lg shadow-teal-500/20">
                  Simpan Integrasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
