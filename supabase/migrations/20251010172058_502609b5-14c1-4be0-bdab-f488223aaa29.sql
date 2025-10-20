-- Allow managers to view profiles of tenants in their properties
CREATE POLICY "Managers can view tenant profiles in their properties"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM units u
    WHERE u.current_tenant_id = profiles.id
      AND is_property_manager(auth.uid(), u.property_id)
  )
);