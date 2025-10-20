-- Add admin roles for specific users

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