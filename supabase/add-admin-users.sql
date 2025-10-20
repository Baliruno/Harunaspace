-- Add admin roles for specific users
-- Run this in the Lovable Cloud SQL Editor

-- First, check if these users exist and get their IDs
-- Then insert admin roles for them

-- For sentongoharunaa@gmail.com
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE email = 'sentongoharunaa@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- For admin@harunaenterprisesltd.com
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE email = 'admin@harunaenterprisesltd.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- Verify the roles were added
SELECT u.email, ur.role
FROM auth.users u
JOIN public.user_roles ur ON u.id = ur.user_id
WHERE u.email IN ('sentongoharunaa@gmail.com', 'admin@harunaenterprisesltd.com');
