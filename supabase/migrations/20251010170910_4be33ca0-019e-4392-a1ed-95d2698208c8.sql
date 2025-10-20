-- Allow managers to insert units in their properties
CREATE POLICY "Managers can add units in their properties"
ON public.units
FOR INSERT
TO authenticated
WITH CHECK (is_property_manager(auth.uid(), property_id));