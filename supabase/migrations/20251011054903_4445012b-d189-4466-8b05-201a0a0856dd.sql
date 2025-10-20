-- Add billing period columns to payments table
ALTER TABLE public.payments 
ADD COLUMN IF NOT EXISTS billing_period_start date,
ADD COLUMN IF NOT EXISTS billing_period_end date;

-- Create index for faster queries on billing period
CREATE INDEX IF NOT EXISTS idx_payments_billing_period 
ON public.payments(tenant_id, billing_period_end DESC);