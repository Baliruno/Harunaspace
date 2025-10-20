-- Add end_date column to expenses table for tracking billing periods
ALTER TABLE public.expenses 
ADD COLUMN end_date date;

-- Add comment to clarify the purpose
COMMENT ON COLUMN public.expenses.end_date IS 'End date for recurring expenses like utilities or maintenance periods';