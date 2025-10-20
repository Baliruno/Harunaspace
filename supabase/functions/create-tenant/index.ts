import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const supabaseAdmin = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    )

    const { fullName, email, phone, unitId, monthlyRent } = await req.json()

    // Generate a unique email if not provided (required for Supabase Auth)
    const userEmail = email || `tenant-${Date.now()}-${Math.random().toString(36).substring(7)}@placeholder.local`

    // Create user account
    const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
      email: userEmail,
      email_confirm: true,
      user_metadata: {
        full_name: fullName,
        phone,
      }
    })

    if (authError) throw authError
    if (!authData.user) throw new Error("Failed to create user")

    const tenantId = authData.user.id
    // Note: Tenant role is automatically assigned by handle_new_user() trigger

    // Create lease
    const startDate = new Date()
    const endDate = new Date()
    endDate.setFullYear(endDate.getFullYear() + 1)

    const { error: leaseError } = await supabaseAdmin
      .from("leases")
      .insert({
        tenant_id: tenantId,
        unit_id: unitId,
        start_date: startDate.toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        monthly_rent: parseFloat(monthlyRent),
        status: "active",
      })

    if (leaseError) throw leaseError

    // Update unit status
    const { error: unitError } = await supabaseAdmin
      .from("units")
      .update({
        status: "occupied",
        current_tenant_id: tenantId,
      })
      .eq("id", unitId)

    if (unitError) throw unitError

    return new Response(
      JSON.stringify({ success: true, tenantId }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200 
      }
    )
  } catch (error) {
    console.error('Error creating tenant:', error)
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'An unknown error occurred' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400 
      }
    )
  }
})
