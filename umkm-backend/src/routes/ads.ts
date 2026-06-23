import { Router, Response } from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, AuthRequest, requireBusiness } from "../middleware/auth";
import axios from "axios";

const prisma = new PrismaClient();
const router = Router();

// GET /api/ads - Get all campaigns with computed metrics
router.get("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    // Fetch campaigns and include orders to compute revenue and conversions
    const campaigns = await prisma.adCampaign.findMany({
      where: { businessId },
      include: {
        orders: {
          select: { totalAmount: true, status: true }
        }
      },
      orderBy: { createdAt: 'desc' }
    });

    const enriched = campaigns.map(c => {
      // Calculate real conversions and revenue based on completed orders (or you can include all non-cancelled)
      const validOrders = c.orders.filter(o => o.status !== "DIBATALKAN");
      const computedConversions = validOrders.length;
      const computedRevenue = validOrders.reduce((sum, o) => sum + o.totalAmount, 0);

      const ctr = c.impressions > 0 ? (c.clicks / c.impressions) * 100 : 0;
      const cpc = c.clicks > 0 ? c.spent / c.clicks : 0;
      const cpa = computedConversions > 0 ? c.spent / computedConversions : 0;
      const roas = c.spent > 0 ? computedRevenue / c.spent : 0;

      return {
        ...c,
        conversions: computedConversions,
        revenue: computedRevenue,
        ctr, cpc, cpa, roas
      };
    });

    res.json(enriched);
  } catch (error) {
    console.error("Error fetching campaigns:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// GET /api/ads/summary - Get global ads KPIs
router.get("/summary", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    
    const campaigns = await prisma.adCampaign.findMany({
      where: { businessId },
      include: {
        orders: { select: { totalAmount: true, status: true } }
      }
    });

    let totalSpend = 0;
    let totalRevenue = 0;
    let totalConversions = 0;

    campaigns.forEach(c => {
      totalSpend += c.spent;
      const validOrders = c.orders.filter(o => o.status !== "DIBATALKAN");
      totalConversions += validOrders.length;
      totalRevenue += validOrders.reduce((sum, o) => sum + o.totalAmount, 0);
    });

    const globalRoas = totalSpend > 0 ? totalRevenue / totalSpend : 0;
    const globalCpa = totalConversions > 0 ? totalSpend / totalConversions : 0;

    res.json({
      totalSpend,
      totalRevenue,
      totalConversions,
      globalRoas,
      globalCpa,
      totalCampaigns: campaigns.length,
      activeCampaigns: campaigns.filter(c => c.status === "ACTIVE").length
    });
  } catch (error) {
    console.error("Error fetching ads summary:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// POST /api/ads - Create campaign
router.post("/", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const businessId = req.user!.businessId!;
    const { name, platform, budget, externalId } = req.body;

    if (!platform || !name || !budget) {
      res.status(400).json({ error: "Platform, name, and budget are required" });
      return;
    }

    const campaign = await prisma.adCampaign.create({
      data: {
        businessId,
        platform,
        name,
        budget: Number(budget),
        status: "ACTIVE",
        externalId: externalId || null
      }
    });

    res.status(201).json(campaign);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/ads/:id/metrics - Update metrics manually
router.patch("/:id/metrics", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { spent, impressions, clicks } = req.body;
    
    const existing = await prisma.adCampaign.findFirst({
      where: { id: req.params.id, businessId: req.user!.businessId! }
    });
    if (!existing) { res.status(404).json({ message: "Campaign not found" }); return; }

    const updated = await prisma.adCampaign.update({
      where: { id: req.params.id },
      data: {
        spent: spent !== undefined ? Number(spent) : existing.spent,
        impressions: impressions !== undefined ? Number(impressions) : existing.impressions,
        clicks: clicks !== undefined ? Number(clicks) : existing.clicks,
      }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// PATCH /api/ads/:id/status - Update status
router.patch("/:id/status", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { status } = req.body;
    if (!["ACTIVE", "PAUSED", "COMPLETED"].includes(status)) {
      res.status(400).json({ error: "Invalid status" });
      return;
    }

    const existing = await prisma.adCampaign.findFirst({
      where: { id: req.params.id, businessId: req.user!.businessId! }
    });
    if (!existing) { res.status(404).json({ message: "Campaign not found" }); return; }

    const data: any = { status };
    if (status === "COMPLETED" && existing.status !== "COMPLETED") {
      data.endDate = new Date();
    }

    const updated = await prisma.adCampaign.update({
      where: { id: req.params.id },
      data
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: "Internal server error" });
  }
});

// DELETE /api/ads/:id
router.delete("/:id", authenticate, requireBusiness, async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const existing = await prisma.adCampaign.findFirst({
      where: { id: req.params.id, businessId: req.user!.businessId! }
    });
    if (!existing) { res.status(404).json({ message: "Campaign not found" }); return; }

    await prisma.adCampaign.delete({ where: { id: req.params.id } });
    res.json({ message: "Campaign deleted" });
  } catch (error) {
    res.status(500).json({ error: "Failed to update status" });
  }
});

// GET /api/ads/settings
router.get("/settings", authenticate, requireBusiness, async (req: any, res: any) => {
  try {
    const business = await prisma.business.findUnique({
      where: { id: req.user.businessId },
      select: { 
        metaAccessToken: true, 
        metaAdAccountId: true,
        googleDeveloperToken: true,
        googleClientId: true,
        googleClientSecret: true,
        googleRefreshToken: true,
        googleCustomerId: true,
        tiktokAccessToken: true,
        tiktokAdvertiserId: true,
      }
    });
    res.json(business || {});
  } catch (error) {
    res.status(500).json({ error: "Failed to load settings" });
  }
});

// POST /api/ads/settings
router.post("/settings", authenticate, requireBusiness, async (req: any, res: any) => {
  try {
    const { 
      metaAccessToken, metaAdAccountId,
      googleDeveloperToken, googleClientId, googleClientSecret, googleRefreshToken, googleCustomerId,
      tiktokAccessToken, tiktokAdvertiserId
    } = req.body;
    
    const business = await prisma.business.update({
      where: { id: req.user.businessId },
      data: { 
        metaAccessToken, metaAdAccountId,
        googleDeveloperToken, googleClientId, googleClientSecret, googleRefreshToken, googleCustomerId,
        tiktokAccessToken, tiktokAdvertiserId
      }
    });
    res.json({ message: "Settings saved" });
  } catch (error) {
    res.status(500).json({ error: "Failed to save settings" });
  }
});

// POST /api/ads/sync
router.post("/sync", authenticate, requireBusiness, async (req: any, res: any) => {
  try {
    const business = await prisma.business.findUnique({
      where: { id: req.user.businessId }
    });

    const campaigns = await prisma.adCampaign.findMany({
      where: { businessId: req.user.businessId, externalId: { not: null } }
    });

    if (campaigns.length === 0) {
      return res.json({ message: "No campaigns with external IDs found to sync." });
    }

    let updatedCount = 0;
    const errors: any[] = [];

    // --- META SYNC ---
    const metaCampaigns = campaigns.filter((c: any) => c.platform === "META");
    if (metaCampaigns.length > 0) {
      if (!business?.metaAccessToken) {
        errors.push({ error: "Meta Access Token is missing." });
      } else {
        for (const c of metaCampaigns) {
          try {
            const url = `https://graph.facebook.com/v19.0/${c.externalId}/insights?fields=spend,impressions,clicks&access_token=${business.metaAccessToken}`;
            const response = await axios.get(url);
            
            const data = response.data.data;
            if (data && data.length > 0) {
              const insight = data[0];
              await prisma.adCampaign.update({
                where: { id: c.id },
                data: {
                  spent: Number(insight.spend || 0),
                  impressions: Number(insight.impressions || 0),
                  clicks: Number(insight.clicks || 0),
                }
              });
              updatedCount++;
            }
          } catch (err: any) {
            errors.push({
              campaignId: c.externalId,
              error: err.response?.data?.error?.message || err.message
            });
          }
        }
      }
    }

    // --- GOOGLE SYNC ---
    const googleCampaigns = campaigns.filter((c: any) => c.platform === "GOOGLE");
    if (googleCampaigns.length > 0) {
      const { googleDeveloperToken, googleClientId, googleClientSecret, googleRefreshToken, googleCustomerId } = business || {};
      
      if (!googleDeveloperToken || !googleClientId || !googleClientSecret || !googleRefreshToken || !googleCustomerId) {
        errors.push({ error: "Google Ads credentials are incomplete." });
      } else {
        try {
          // 1. Get Access Token using Refresh Token
          const tokenRes = await axios.post("https://oauth2.googleapis.com/token", null, {
            params: {
              client_id: googleClientId,
              client_secret: googleClientSecret,
              refresh_token: googleRefreshToken,
              grant_type: "refresh_token"
            }
          });
          const accessToken = tokenRes.data.access_token;

          // 2. Query Google Ads API for each campaign
          for (const c of googleCampaigns) {
            try {
              const query = `SELECT metrics.impressions, metrics.clicks, metrics.cost_micros FROM campaign WHERE campaign.id = '${c.externalId}'`;
              const adsRes = await axios.post(`https://googleads.googleapis.com/v16/customers/${googleCustomerId}/googleAds:searchStream`, 
                { query }, 
                {
                  headers: {
                    "Authorization": `Bearer ${accessToken}`,
                    "developer-token": googleDeveloperToken,
                    "login-customer-id": googleCustomerId
                  }
                }
              );

              let spent = 0, impressions = 0, clicks = 0;
              // process stream
              if (adsRes.data && adsRes.data.length > 0) {
                const results = adsRes.data[0].results;
                if (results && results.length > 0) {
                  const m = results[0].metrics;
                  spent = m.costMicros ? Number(m.costMicros) / 1000000 : 0;
                  impressions = Number(m.impressions || 0);
                  clicks = Number(m.clicks || 0);
                }
              }

              await prisma.adCampaign.update({
                where: { id: c.id },
                data: { spent, impressions, clicks }
              });
              updatedCount++;

            } catch (err: any) {
              errors.push({
                campaignId: c.externalId,
                error: err.response?.data?.[0]?.error?.message || err.message
              });
            }
          }
        } catch (err: any) {
          errors.push({ error: "Google OAuth failed: " + (err.response?.data?.error_description || err.message) });
        }
      }
    }

    // --- TIKTOK SYNC ---
    const tiktokCampaigns = campaigns.filter((c: any) => c.platform === "TIKTOK");
    if (tiktokCampaigns.length > 0) {
      const { tiktokAccessToken, tiktokAdvertiserId } = business || {};
      if (!tiktokAccessToken || !tiktokAdvertiserId) {
        errors.push({ error: "TikTok Ads credentials are incomplete." });
      } else {
        try {
          // TikTok API /report/integrated/get/
          for (const c of tiktokCampaigns) {
            try {
              const res = await axios.get("https://business-api.tiktok.com/open_api/v1.3/report/integrated/get/", {
                headers: { "Access-Token": tiktokAccessToken },
                params: {
                  advertiser_id: tiktokAdvertiserId,
                  report_type: "BASIC",
                  data_level: "AUCTION_CAMPAIGN",
                  dimensions: `["campaign_id"]`,
                  metrics: `["spend", "impressions", "clicks"]`,
                  filtering: `[{"field_name":"campaign_id","filter_type":"IN","filter_value":"[${c.externalId}]"}]`
                }
              });

              let spent = 0, impressions = 0, clicks = 0;
              if (res.data?.code === 0 && res.data?.data?.list?.length > 0) {
                const metrics = res.data.data.list[0].metrics;
                spent = Number(metrics.spend || 0);
                impressions = Number(metrics.impressions || 0);
                clicks = Number(metrics.clicks || 0);
                
                await prisma.adCampaign.update({
                  where: { id: c.id },
                  data: { spent, impressions, clicks }
                });
                updatedCount++;
              }
            } catch (err: any) {
              errors.push({
                campaignId: c.externalId,
                error: err.response?.data?.message || err.message
              });
            }
          }
        } catch (err: any) {
          errors.push({ error: "TikTok Sync failed: " + err.message });
        }
      }
    }

    res.json({ message: `Successfully synced ${updatedCount} campaigns.`, errors });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to sync APIs" });
  }
});

export default router;
