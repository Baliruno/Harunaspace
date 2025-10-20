import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.75.0';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    const { user_id, user_type } = await req.json();

    if (!user_id || !user_type) {
      return new Response(
        JSON.stringify({ error: 'user_id and user_type are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Deleting ${user_type} with ID: ${user_id}`);

    // Start transaction-like cleanup
    if (user_type === 'manager') {
      // Remove property assignments
      const { error: pmError } = await supabase
        .from('property_managers')
        .delete()
        .eq('manager_id', user_id);

      if (pmError) {
        console.error('Error removing property assignments:', pmError);
        throw pmError;
      }

      console.log('Removed property assignments');

    } else if (user_type === 'tenant') {
      // Get all units where this tenant is current
      const { data: units, error: unitsError } = await supabase
        .from('units')
        .select('id')
        .eq('current_tenant_id', user_id);

      if (unitsError) {
        console.error('Error fetching tenant units:', unitsError);
        throw unitsError;
      }

      // Update units to vacant
      if (units && units.length > 0) {
        const { error: updateUnitsError } = await supabase
          .from('units')
          .update({ status: 'vacant', current_tenant_id: null })
          .eq('current_tenant_id', user_id);

        if (updateUnitsError) {
          console.error('Error updating units:', updateUnitsError);
          throw updateUnitsError;
        }

        console.log(`Updated ${units.length} units to vacant`);
      }

      // Terminate all active leases
      const { error: leasesError } = await supabase
        .from('leases')
        .update({ status: 'terminated' })
        .eq('tenant_id', user_id)
        .eq('status', 'active');

      if (leasesError) {
        console.error('Error terminating leases:', leasesError);
        throw leasesError;
      }

      console.log('Terminated active leases');
    }

    // Remove user roles
    const { error: rolesError } = await supabase
      .from('user_roles')
      .delete()
      .eq('user_id', user_id);

    if (rolesError) {
      console.error('Error removing user roles:', rolesError);
      throw rolesError;
    }

    console.log('Removed user roles');

    // Remove profile
    const { error: profileError } = await supabase
      .from('profiles')
      .delete()
      .eq('id', user_id);

    if (profileError) {
      console.error('Error removing profile:', profileError);
      throw profileError;
    }

    console.log('Removed profile');

    // Delete from auth.users using admin API
    const { error: authError } = await supabase.auth.admin.deleteUser(user_id);

    if (authError) {
      console.error('Error deleting auth user:', authError);
      throw authError;
    }

    console.log('Deleted auth user');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: `${user_type} deleted successfully` 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in delete-user function:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
