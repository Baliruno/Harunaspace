import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.74.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Create Supabase client with service_role key for admin operations
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Create regular client to verify the calling user is an admin
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      throw new Error('No authorization header');
    }

    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
        global: {
          headers: { Authorization: authHeader },
        },
      }
    );

    // Verify the user is authenticated
    const { data: { user }, error: userError } = await supabaseClient.auth.getUser();
    if (userError || !user) {
      console.error('User verification error:', userError);
      throw new Error('Unauthorized');
    }

    // Verify the user has admin role
    const { data: hasAdminRole, error: roleError } = await supabaseAdmin.rpc('has_role', {
      _user_id: user.id,
      _role: 'admin',
    });

    if (roleError || !hasAdminRole) {
      console.error('Admin role verification error:', roleError);
      throw new Error('Only administrators can create users');
    }

    // Parse request body
    const { email, password, fullName, phone, role, propertyIds } = await req.json();

    // Validate inputs
    if (!email || !password || !fullName || !role) {
      throw new Error('Missing required fields: email, password, fullName, role');
    }

    if (role !== 'manager') {
      throw new Error('Only manager role is supported');
    }

    if (password.length < 8) {
      throw new Error('Password must be at least 8 characters');
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      throw new Error('Invalid email format');
    }

    console.log('Creating user with email:', email);

    // Create user with Admin API
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { full_name: fullName },
    });

    if (authError) {
      console.error('Auth creation error:', authError);
      throw new Error(authError.message || 'Failed to create user');
    }

    if (!authData.user) {
      throw new Error('User creation failed - no user data returned');
    }

    console.log('User created with ID:', authData.user.id);

    // Update profile
    const { error: profileError } = await supabaseAdmin
      .from('profiles')
      .update({ full_name: fullName, phone: phone || null })
      .eq('id', authData.user.id);

    if (profileError) {
      console.error('Profile update error:', profileError);
      throw new Error('Failed to update profile: ' + profileError.message);
    }

    console.log('Profile updated');

    // Add role
    const { error: roleInsertError } = await supabaseAdmin
      .from('user_roles')
      .insert({ user_id: authData.user.id, role: 'manager' });

    if (roleInsertError) {
      console.error('Role insert error:', roleInsertError);
      throw new Error('Failed to assign role: ' + roleInsertError.message);
    }

    console.log('Role assigned');

    // Assign properties if provided
    if (propertyIds && Array.isArray(propertyIds) && propertyIds.length > 0) {
      const propertyAssignments = propertyIds.map((propId) => ({
        manager_id: authData.user.id,
        property_id: propId,
      }));

      const { error: propertyError } = await supabaseAdmin
        .from('property_managers')
        .insert(propertyAssignments);

      if (propertyError) {
        console.error('Property assignment error:', propertyError);
        throw new Error('Failed to assign properties: ' + propertyError.message);
      }

      console.log('Properties assigned:', propertyIds.length);
    }

    return new Response(
      JSON.stringify({
        success: true,
        user: {
          id: authData.user.id,
          email: authData.user.email,
        },
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error: any) {
    console.error('Error in create-user function:', error);
    return new Response(
      JSON.stringify({
        error: error.message || 'An error occurred',
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});
