export type PlanQuota = {
  plan: "free" | "pro";
  remaining: number | null;
  used: number;
  limit: number | null;
  hasCustomer: boolean;
};

export type ConsumeResult = PlanQuota & { allowed: boolean };
