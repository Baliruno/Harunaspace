-- Assign admin role to baliruno144arafat@gmail.com
INSERT INTO public.user_roles (user_id, role)
VALUES ('e553797e-e984-4aaa-98f2-0f8f1600baea', 'admin')
ON CONFLICT (user_id, role) DO NOTHING;