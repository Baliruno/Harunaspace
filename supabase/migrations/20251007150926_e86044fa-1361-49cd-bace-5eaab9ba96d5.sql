-- =============================================
-- HARUNA PROPERTY MANAGEMENT SYSTEM
-- Complete Database Schema with Security
-- =============================================

-- 1. CREATE ENUMS
-- =============================================

CREATE TYPE public.app_role AS ENUM ('admin', 'manager', 'tenant', 'support_staff');

CREATE TYPE public.property_type AS ENUM ('apartment', 'commercial', 'market', 'office');

CREATE TYPE public.unit_status AS ENUM ('vacant', 'occupied', 'maintenance');

CREATE TYPE public.lease_status AS ENUM ('active', 'expired', 'terminated');

CREATE TYPE public.payment_status AS ENUM ('paid', 'pending', 'overdue', 'failed');

CREATE TYPE public.payment_method AS ENUM ('mobile-money', 'card', 'bank-transfer', 'cash');

CREATE TYPE public.maintenance_priority AS ENUM ('low', 'medium', 'high', 'emergency');

CREATE TYPE public.maintenance_status AS ENUM ('pending', 'in-progress', 'completed', 'cancelled');

CREATE TYPE public.document_type AS ENUM ('lease', 'receipt', 'invoice', 'report', 'policy', 'contract');

CREATE TYPE public.expense_category AS ENUM ('maintenance', 'utilities', 'insurance', 'management', 'other');

-- 2. CREATE TABLES
-- =============================================

-- Profiles Table (linked to auth.users)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- User Roles Table (CRITICAL for security)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(user_id, role)
);

-- Properties Table
CREATE TABLE public.properties (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  location TEXT NOT NULL,
  description TEXT,
  property_type public.property_type NOT NULL DEFAULT 'apartment',
  image_url TEXT,
  total_units INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Units Table
CREATE TABLE public.units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  unit_number TEXT NOT NULL,
  unit_type TEXT NOT NULL,
  floor TEXT,
  size_sqft NUMERIC,
  bedrooms INTEGER,
  bathrooms NUMERIC,
  monthly_rent NUMERIC NOT NULL,
  status public.unit_status NOT NULL DEFAULT 'vacant',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(property_id, unit_number)
);

-- Property Managers Assignment
CREATE TABLE public.property_managers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  manager_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(property_id, manager_id)
);

-- Leases Table
CREATE TABLE public.leases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  monthly_rent NUMERIC NOT NULL,
  security_deposit NUMERIC NOT NULL DEFAULT 0,
  status public.lease_status NOT NULL DEFAULT 'active',
  lease_document_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payments Table
CREATE TABLE public.payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  lease_id UUID NOT NULL REFERENCES public.leases(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount NUMERIC NOT NULL,
  payment_date TIMESTAMPTZ NOT NULL DEFAULT now(),
  payment_method public.payment_method NOT NULL,
  status public.payment_status NOT NULL DEFAULT 'pending',
  transaction_reference TEXT,
  receipt_url TEXT,
  due_date DATE NOT NULL,
  payment_for_month TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Payment Reminders Table
CREATE TABLE public.payment_reminders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  due_date DATE NOT NULL,
  amount NUMERIC NOT NULL,
  sent_at TIMESTAMPTZ,
  status TEXT NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Maintenance Requests Table
CREATE TABLE public.maintenance_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  unit_id UUID NOT NULL REFERENCES public.units(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  priority public.maintenance_priority NOT NULL DEFAULT 'medium',
  status public.maintenance_status NOT NULL DEFAULT 'pending',
  assigned_to UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  completed_at TIMESTAMPTZ,
  estimated_cost NUMERIC,
  actual_cost NUMERIC,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Maintenance Attachments Table
CREATE TABLE public.maintenance_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  maintenance_request_id UUID NOT NULL REFERENCES public.maintenance_requests(id) ON DELETE CASCADE,
  file_url TEXT NOT NULL,
  file_type TEXT NOT NULL,
  uploaded_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Maintenance Updates Table
CREATE TABLE public.maintenance_updates (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  maintenance_request_id UUID NOT NULL REFERENCES public.maintenance_requests(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  note TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Conversations Table
CREATE TABLE public.conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Conversation Participants Table
CREATE TABLE public.conversation_participants (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  is_pinned BOOLEAN NOT NULL DEFAULT false,
  UNIQUE(conversation_id, user_id)
);

-- Messages Table
CREATE TABLE public.messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversations(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  read_by JSONB DEFAULT '[]'::jsonb
);

-- Announcements Table
CREATE TABLE public.announcements (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  is_important BOOLEAN NOT NULL DEFAULT false,
  target_role TEXT DEFAULT 'all',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Documents Table
CREATE TABLE public.documents (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  description TEXT,
  document_type public.document_type NOT NULL,
  file_url TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  related_to_type TEXT,
  related_to_id UUID,
  uploaded_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  accessible_by_role TEXT[],
  accessible_by_user UUID[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Expenses Table
CREATE TABLE public.expenses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id UUID NOT NULL REFERENCES public.properties(id) ON DELETE CASCADE,
  category public.expense_category NOT NULL,
  amount NUMERIC NOT NULL,
  description TEXT NOT NULL,
  expense_date DATE NOT NULL,
  receipt_url TEXT,
  created_by UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 3. CREATE SECURITY DEFINER FUNCTIONS
-- =============================================

-- Check if user has specific role
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

-- Get user's primary role
CREATE OR REPLACE FUNCTION public.get_user_role(_user_id UUID)
RETURNS public.app_role
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role
  FROM public.user_roles
  WHERE user_id = _user_id
  ORDER BY 
    CASE role
      WHEN 'admin' THEN 1
      WHEN 'manager' THEN 2
      WHEN 'support_staff' THEN 3
      WHEN 'tenant' THEN 4
    END
  LIMIT 1
$$;

-- Get properties managed by user
CREATE OR REPLACE FUNCTION public.get_user_properties(_user_id UUID)
RETURNS SETOF UUID
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT property_id
  FROM public.property_managers
  WHERE manager_id = _user_id
$$;

-- Check if user is property manager
CREATE OR REPLACE FUNCTION public.is_property_manager(_user_id UUID, _property_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.property_managers
    WHERE manager_id = _user_id
      AND property_id = _property_id
  )
$$;

-- 4. CREATE TRIGGER FUNCTIONS
-- =============================================

-- Auto-create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', 'New User'),
    NEW.raw_user_meta_data->>'phone'
  );
  
  -- Assign default tenant role
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'tenant');
  
  RETURN NEW;
END;
$$;

-- Update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Update unit status based on lease
CREATE OR REPLACE FUNCTION public.update_unit_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.status = 'active' THEN
    UPDATE public.units SET status = 'occupied' WHERE id = NEW.unit_id;
  ELSIF NEW.status IN ('expired', 'terminated') THEN
    UPDATE public.units SET status = 'vacant' WHERE id = NEW.unit_id;
  END IF;
  RETURN NEW;
END;
$$;

-- 5. CREATE TRIGGERS
-- =============================================

-- Trigger on auth.users
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Update timestamps triggers
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON public.properties
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_units_updated_at
  BEFORE UPDATE ON public.units
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_leases_updated_at
  BEFORE UPDATE ON public.leases
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_payments_updated_at
  BEFORE UPDATE ON public.payments
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_maintenance_requests_updated_at
  BEFORE UPDATE ON public.maintenance_requests
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER update_conversations_updated_at
  BEFORE UPDATE ON public.conversations
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Lease status change trigger
CREATE TRIGGER on_lease_status_change
  AFTER INSERT OR UPDATE OF status ON public.leases
  FOR EACH ROW EXECUTE FUNCTION public.update_unit_status();

-- 6. ENABLE ROW LEVEL SECURITY
-- =============================================

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.units ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.property_managers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leases ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.maintenance_updates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.announcements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.expenses ENABLE ROW LEVEL SECURITY;

-- 7. CREATE RLS POLICIES
-- =============================================

-- PROFILES POLICIES
CREATE POLICY "Users can view their own profile"
  ON public.profiles FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile"
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Admins can view all profiles"
  ON public.profiles FOR SELECT
  USING (public.has_role(auth.uid(), 'admin'));

-- USER_ROLES POLICIES
CREATE POLICY "Users can view their own roles"
  ON public.user_roles FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage all roles"
  ON public.user_roles FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- PROPERTIES POLICIES
CREATE POLICY "Admins can do everything with properties"
  ON public.properties FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Managers can view their properties"
  ON public.properties FOR SELECT
  USING (public.is_property_manager(auth.uid(), id));

CREATE POLICY "Tenants can view their property"
  ON public.properties FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.leases l
      JOIN public.units u ON l.unit_id = u.id
      WHERE l.tenant_id = auth.uid()
        AND u.property_id = public.properties.id
        AND l.status = 'active'
    )
  );

-- UNITS POLICIES
CREATE POLICY "Admins can manage all units"
  ON public.units FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Managers can view units in their properties"
  ON public.units FOR SELECT
  USING (public.is_property_manager(auth.uid(), property_id));

CREATE POLICY "Managers can update units in their properties"
  ON public.units FOR UPDATE
  USING (public.is_property_manager(auth.uid(), property_id));

CREATE POLICY "Tenants can view their own unit"
  ON public.units FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.leases
      WHERE tenant_id = auth.uid()
        AND unit_id = public.units.id
        AND status = 'active'
    )
  );

-- PROPERTY_MANAGERS POLICIES
CREATE POLICY "Admins can manage property assignments"
  ON public.property_managers FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Managers can view their assignments"
  ON public.property_managers FOR SELECT
  USING (auth.uid() = manager_id);

-- LEASES POLICIES
CREATE POLICY "Admins can manage all leases"
  ON public.leases FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Managers can view leases in their properties"
  ON public.leases FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.units u
      WHERE u.id = public.leases.unit_id
        AND public.is_property_manager(auth.uid(), u.property_id)
    )
  );

CREATE POLICY "Tenants can view their own leases"
  ON public.leases FOR SELECT
  USING (auth.uid() = tenant_id);

-- PAYMENTS POLICIES
CREATE POLICY "Admins can manage all payments"
  ON public.payments FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Managers can view payments for their properties"
  ON public.payments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.leases l
      JOIN public.units u ON l.id = public.payments.lease_id AND u.id = l.unit_id
      WHERE public.is_property_manager(auth.uid(), u.property_id)
    )
  );

CREATE POLICY "Tenants can view their own payments"
  ON public.payments FOR SELECT
  USING (auth.uid() = tenant_id);

CREATE POLICY "Tenants can create their own payments"
  ON public.payments FOR INSERT
  WITH CHECK (auth.uid() = tenant_id);

-- PAYMENT_REMINDERS POLICIES
CREATE POLICY "Tenants can view their reminders"
  ON public.payment_reminders FOR SELECT
  USING (auth.uid() = tenant_id);

CREATE POLICY "Admins can manage reminders"
  ON public.payment_reminders FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

-- MAINTENANCE_REQUESTS POLICIES
CREATE POLICY "Admins can manage all maintenance requests"
  ON public.maintenance_requests FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Managers can view requests in their properties"
  ON public.maintenance_requests FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.units u
      WHERE u.id = public.maintenance_requests.unit_id
        AND public.is_property_manager(auth.uid(), u.property_id)
    )
  );

CREATE POLICY "Managers can update requests in their properties"
  ON public.maintenance_requests FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.units u
      WHERE u.id = public.maintenance_requests.unit_id
        AND public.is_property_manager(auth.uid(), u.property_id)
    )
  );

CREATE POLICY "Tenants can view their own requests"
  ON public.maintenance_requests FOR SELECT
  USING (auth.uid() = tenant_id);

CREATE POLICY "Tenants can create their own requests"
  ON public.maintenance_requests FOR INSERT
  WITH CHECK (auth.uid() = tenant_id);

-- MAINTENANCE_ATTACHMENTS POLICIES
CREATE POLICY "Users can view attachments for their requests"
  ON public.maintenance_attachments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maintenance_requests mr
      WHERE mr.id = public.maintenance_attachments.maintenance_request_id
        AND (
          mr.tenant_id = auth.uid() OR
          public.has_role(auth.uid(), 'admin') OR
          EXISTS (
            SELECT 1 FROM public.units u
            WHERE u.id = mr.unit_id
              AND public.is_property_manager(auth.uid(), u.property_id)
          )
        )
    )
  );

CREATE POLICY "Users can add attachments to their requests"
  ON public.maintenance_attachments FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM public.maintenance_requests mr
      WHERE mr.id = maintenance_request_id
        AND mr.tenant_id = auth.uid()
    )
  );

-- MAINTENANCE_UPDATES POLICIES
CREATE POLICY "Users can view updates for accessible requests"
  ON public.maintenance_updates FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.maintenance_requests mr
      WHERE mr.id = public.maintenance_updates.maintenance_request_id
        AND (
          mr.tenant_id = auth.uid() OR
          public.has_role(auth.uid(), 'admin') OR
          EXISTS (
            SELECT 1 FROM public.units u
            WHERE u.id = mr.unit_id
              AND public.is_property_manager(auth.uid(), u.property_id)
          )
        )
    )
  );

CREATE POLICY "Authenticated users can add updates"
  ON public.maintenance_updates FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- CONVERSATIONS POLICIES
CREATE POLICY "Users can view their conversations"
  ON public.conversations FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = public.conversations.id
        AND user_id = auth.uid()
    )
  );

CREATE POLICY "Authenticated users can create conversations"
  ON public.conversations FOR INSERT
  WITH CHECK (auth.role() = 'authenticated');

-- CONVERSATION_PARTICIPANTS POLICIES
CREATE POLICY "Users can view participants in their conversations"
  ON public.conversation_participants FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants cp
      WHERE cp.conversation_id = public.conversation_participants.conversation_id
        AND cp.user_id = auth.uid()
    )
  );

CREATE POLICY "Users can join conversations"
  ON public.conversation_participants FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can leave conversations"
  ON public.conversation_participants FOR DELETE
  USING (auth.uid() = user_id);

-- MESSAGES POLICIES
CREATE POLICY "Users can view messages in their conversations"
  ON public.messages FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = public.messages.conversation_id
        AND user_id = auth.uid()
    )
  );

CREATE POLICY "Users can send messages in their conversations"
  ON public.messages FOR INSERT
  WITH CHECK (
    auth.uid() = sender_id AND
    EXISTS (
      SELECT 1 FROM public.conversation_participants
      WHERE conversation_id = public.messages.conversation_id
        AND user_id = auth.uid()
    )
  );

-- ANNOUNCEMENTS POLICIES
CREATE POLICY "Everyone can view announcements"
  ON public.announcements FOR SELECT
  USING (
    target_role = 'all' OR
    target_role = (SELECT public.get_user_role(auth.uid()))::text OR
    public.has_role(auth.uid(), 'admin')
  );

CREATE POLICY "Admins and managers can create announcements"
  ON public.announcements FOR INSERT
  WITH CHECK (
    public.has_role(auth.uid(), 'admin') OR
    public.has_role(auth.uid(), 'manager')
  );

-- DOCUMENTS POLICIES
CREATE POLICY "Admins can manage all documents"
  ON public.documents FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Users can view documents accessible to them"
  ON public.documents FOR SELECT
  USING (
    uploaded_by = auth.uid() OR
    auth.uid() = ANY(accessible_by_user) OR
    (SELECT public.get_user_role(auth.uid()))::text = ANY(accessible_by_role)
  );

CREATE POLICY "Users can upload documents"
  ON public.documents FOR INSERT
  WITH CHECK (auth.uid() = uploaded_by);

-- EXPENSES POLICIES
CREATE POLICY "Admins can manage all expenses"
  ON public.expenses FOR ALL
  USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Managers can view expenses for their properties"
  ON public.expenses FOR SELECT
  USING (public.is_property_manager(auth.uid(), property_id));

CREATE POLICY "Managers can add expenses for their properties"
  ON public.expenses FOR INSERT
  WITH CHECK (
    public.is_property_manager(auth.uid(), property_id) AND
    auth.uid() = created_by
  );

-- 8. CREATE INDEXES
-- =============================================

CREATE INDEX idx_user_roles_user_id_role ON public.user_roles(user_id, role);
CREATE INDEX idx_properties_id ON public.properties(id);
CREATE INDEX idx_units_property_id_status ON public.units(property_id, status);
CREATE INDEX idx_units_status ON public.units(status);
CREATE INDEX idx_property_managers_manager_id ON public.property_managers(manager_id);
CREATE INDEX idx_property_managers_property_id ON public.property_managers(property_id);
CREATE INDEX idx_leases_tenant_id ON public.leases(tenant_id);
CREATE INDEX idx_leases_unit_id ON public.leases(unit_id);
CREATE INDEX idx_leases_status ON public.leases(status);
CREATE INDEX idx_leases_end_date ON public.leases(end_date);
CREATE INDEX idx_payments_tenant_id ON public.payments(tenant_id);
CREATE INDEX idx_payments_lease_id ON public.payments(lease_id);
CREATE INDEX idx_payments_status ON public.payments(status);
CREATE INDEX idx_payments_due_date ON public.payments(due_date);
CREATE INDEX idx_maintenance_requests_unit_id ON public.maintenance_requests(unit_id);
CREATE INDEX idx_maintenance_requests_tenant_id ON public.maintenance_requests(tenant_id);
CREATE INDEX idx_maintenance_requests_status ON public.maintenance_requests(status);
CREATE INDEX idx_maintenance_requests_priority ON public.maintenance_requests(priority);
CREATE INDEX idx_messages_conversation_id ON public.messages(conversation_id);
CREATE INDEX idx_messages_sent_at ON public.messages(sent_at);
CREATE INDEX idx_conversation_participants_user_id ON public.conversation_participants(user_id);
CREATE INDEX idx_conversation_participants_conversation_id ON public.conversation_participants(conversation_id);
CREATE INDEX idx_documents_uploaded_by ON public.documents(uploaded_by);
CREATE INDEX idx_expenses_property_id ON public.expenses(property_id);
CREATE INDEX idx_expenses_expense_date ON public.expenses(expense_date);