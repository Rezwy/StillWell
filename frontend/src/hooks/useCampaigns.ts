"use client";

import { useCallback, useEffect, useState } from "react";
import {
  CAMPAIGNS_STORAGE_KEY,
  INITIAL_CAMPAIGNS,
  PATRONAGE_STORAGE_KEY,
  slugifyCampaignTitle,
  type Campaign,
  type CampaignCategory,
  type PatronageRecord,
} from "@/lib/campaigns";

export interface CreateCampaignInput {
  title: string;
  summary: string;
  description: string;
  category: CampaignCategory;
  recipientLabel: string;
  recipientAddress: `0x${string}`;
  recipientViewingKey?: `0x${string}`;
  targetUsd?: number;
}

export function useCampaigns() {
  const [campaigns, setCampaigns] = useState<Campaign[]>(INITIAL_CAMPAIGNS);
  const [records, setRecords] = useState<PatronageRecord[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const savedCampaigns = window.localStorage.getItem(CAMPAIGNS_STORAGE_KEY);
      if (savedCampaigns) {
        const parsed = JSON.parse(savedCampaigns) as Campaign[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setCampaigns(parsed);
        }
      }
      const savedRecords = window.localStorage.getItem(PATRONAGE_STORAGE_KEY);
      if (savedRecords) {
        const parsed = JSON.parse(savedRecords) as PatronageRecord[];
        if (Array.isArray(parsed)) {
          setRecords(parsed);
        }
      }
    } catch {
      // Ignore malformed localStorage state and keep defaults
    } finally {
      setHydrated(true);
    }
  }, []);

  const persistCampaigns = useCallback((next: Campaign[]) => {
    setCampaigns(next);
    try {
      window.localStorage.setItem(CAMPAIGNS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota exceeded or unavailable
    }
  }, []);

  const persistRecords = useCallback((next: PatronageRecord[]) => {
    setRecords(next);
    try {
      window.localStorage.setItem(PATRONAGE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Storage quota exceeded or unavailable
    }
  }, []);

  const createCampaign = useCallback(
    (input: CreateCampaignInput): Campaign => {
      const baseSlug = slugifyCampaignTitle(input.title);
      const existing = new Set(campaigns.map((c) => c.slug));
      let slug = baseSlug;
      let counter = 2;
      while (existing.has(slug)) {
        slug = `${baseSlug}-${counter}`;
        counter += 1;
      }

      const created: Campaign = {
        slug,
        title: input.title.trim(),
        summary: input.summary.trim(),
        description: input.description.trim() || input.summary.trim(),
        category: input.category,
        recipientLabel: input.recipientLabel.trim(),
        recipientAddress: input.recipientAddress,
        recipientViewingKey: input.recipientViewingKey,
        targetUsd: input.targetUsd,
        raisedUsd: 0,
        yieldPrincipalUsd: 0,
        patronCount: 0,
        aspVerified: true,
        createdAt: new Date().toISOString(),
      };

      persistCampaigns([created, ...campaigns]);
      return created;
    },
    [campaigns, persistCampaigns],
  );

  const recordPatronage = useCallback(
    (entry: Omit<PatronageRecord, "id" | "createdAt">) => {
      const newRecord: PatronageRecord = {
        ...entry,
        id:
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `rec-${Date.now()}`,
        createdAt: new Date().toISOString(),
      };

      persistRecords([newRecord, ...records]);

      const updatedCampaigns = campaigns.map((campaign) => {
        if (campaign.slug !== entry.campaignSlug) return campaign;
        return {
          ...campaign,
          raisedUsd:
            entry.mode === "yield"
              ? campaign.raisedUsd
              : campaign.raisedUsd + entry.amountUsdEstimate,
          yieldPrincipalUsd:
            entry.mode === "yield"
              ? campaign.yieldPrincipalUsd + entry.amountUsdEstimate
              : campaign.yieldPrincipalUsd,
          patronCount: campaign.patronCount + 1,
        };
      });
      persistCampaigns(updatedCampaigns);
      return newRecord;
    },
    [campaigns, persistCampaigns, persistRecords, records],
  );

  const getCampaignBySlug = useCallback(
    (slug: string) => campaigns.find((c) => c.slug === slug),
    [campaigns],
  );

  return {
    campaigns,
    records,
    hydrated,
    createCampaign,
    recordPatronage,
    getCampaignBySlug,
  };
}
