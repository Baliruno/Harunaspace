-- Promote specific emails to admin (idempotent)
INSERT INTO public.user_roles (user_id, role)
SELECT id, 'admin'::public.app_role
FROM auth.users
WHERE email IN ('sentongoharunaa@gmail.com','admin@harunaenterprisesltd.com')
ON CONFLICT (user_id, role) DO NOTHING;

-- Verify
-- SELECT u.email, ur.role FROM auth.users u
-- JOIN public.user_roles ur ON ur.user_id = u.id
-- WHERE u.email IN ('sentongoharunaa@gmail.com','admin@harunaenterprisesltd.com');