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

    const { property_id } = await req.json();

    if (!property_id) {
      return new Response(
        JSON.stringify({ error: 'property_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log(`Attempting to delete property: ${property_id}`);

    // Check if property has any units with actual tenants
    const { data: unitsWithTenants, error: checkError } = await supabase
      .from('units')
      .select('id, unit_number, current_tenant_id')
      .eq('property_id', property_id)
      .not('current_tenant_id', 'is', null);

    if (checkError) {
      console.error('Error checking units with tenants:', checkError);
      throw checkError;
    }

    if (unitsWithTenants && unitsWithTenants.length > 0) {
      return new Response(
        JSON.stringify({ 
          error: `Cannot delete property with ${unitsWithTenants.length} unit(s) that have tenants. Please remove or relocate tenants first.`,
          units_with_tenants: unitsWithTenants 
        }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    console.log('No occupied units found, proceeding with deletion');

    // Delete property manager assignments
    const { error: pmError } = await supabase
      .from('property_managers')
      .delete()
      .eq('property_id', property_id);

    if (pmError) {
      console.error('Error removing property managers:', pmError);
      throw pmError;
    }

    console.log('Removed property manager assignments');

    // Delete units
    const { error: unitsError } = await supabase
      .from('units')
      .delete()
      .eq('property_id', property_id);

    if (unitsError) {
      console.error('Error deleting units:', unitsError);
      throw unitsError;
    }

    console.log('Deleted units');

    // Delete the property
    const { error: propertyError } = await supabase
      .from('properties')
      .delete()
      .eq('id', property_id);

    if (propertyError) {
      console.error('Error deleting property:', propertyError);
      throw propertyError;
    }

    console.log('Deleted property');

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: 'Property deleted successfully' 
      }),
      { status: 200, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in delete-property function:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
