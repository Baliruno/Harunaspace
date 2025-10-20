-- Add current_tenant_id to units table for denormalization
ALTER TABLE public.units ADD COLUMN current_tenant_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

-- Update the trigger function to maintain current_tenant_id
CREATE OR REPLACE FUNCTION public.update_unit_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $function$
BEGIN
  IF NEW.status = 'active' THEN
    UPDATE public.units 
    SET status = 'occupied', current_tenant_id = NEW.tenant_id 
    WHERE id = NEW.unit_id;
  ELSIF NEW.status IN ('expired', 'terminated') THEN
    UPDATE public.units 
    SET status = 'vacant', current_tenant_id = NULL 
    WHERE id = NEW.unit_id;
  END IF;
  RETURN NEW;
END;
$function$;

-- Backfill current_tenant_id for existing active leases
UPDATE public.units u
SET current_tenant_id = l.tenant_id
FROM public.leases l
WHERE l.unit_id = u.id 
  AND l.status = 'active'
  AND u.current_tenant_id IS NULL;

-- Drop and recreate the problematic RLS policies without recursion
DROP POLICY IF EXISTS "Tenants can view their own unit" ON public.units;
CREATE POLICY "Tenants can view their own unit" 
ON public.units 
FOR SELECT 
USING (auth.uid() = current_tenant_id);

DROP POLICY IF EXISTS "Tenants can view their property" ON public.properties;
CREATE POLICY "Tenants can view their property" 
ON public.properties 
FOR SELECT 
USING (
  EXISTS (
    SELECT 1 
    FROM public.units u 
    WHERE u.property_id = properties.id 
      AND u.current_tenant_id = auth.uid()
  )
);