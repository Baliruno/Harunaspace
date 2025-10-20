-- Delete payment records made before October 16th, 2025
DELETE FROM public.payments
WHERE payment_date < '2025-10-16'::date;

-- Note: The payments table does not have a 'created_by' field to track
-- which manager recorded the payment, so we cannot filter by the manager's email