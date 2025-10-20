-- Drop existing policy
DROP POLICY IF EXISTS "Managers can create payments for their tenants" ON public.payments;

-- Recreate with correct logic that doesn't require lease_id
CREATE POLICY "Managers can create payments for their tenants"
ON public.payments
FOR INSERT
TO authenticated
WITH CHECK (
  -- Allow if manager manages a property where this tenant has a unit
  EXISTS (
    SELECT 1
    FROM units u
    WHERE u.current_tenant_id = payments.tenant_id
      AND is_property_manager(auth.uid(), u.property_id)
  )
  OR
  -- Allow if lease_id is provided and manager manages that property
  (
    payments.lease_id IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM leases l
      JOIN units u ON l.unit_id = u.id
      WHERE l.id = payments.lease_id
        AND is_property_manager(auth.uid(), u.property_id)
    )
  )
);