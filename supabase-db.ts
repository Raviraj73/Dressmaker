import { createClient } from "@supabase/supabase-js";

// Lazy initialize client to protect server boot from missing env variables
let supabase: any = null;

export function getSupabase() {
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || "").trim();
  const key = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || "").trim();
  
  if (!url || !key) {
    return null;
  }

  // Prevent initialization with standard placeholder values or invalid URLs missing HTTP/HTTPS schemas
  if (
    url.toLowerCase().includes("placeholder") ||
    url.toLowerCase().includes("your_") ||
    url.toLowerCase().includes("your-") ||
    (!url.startsWith("http://") && !url.startsWith("https://"))
  ) {
    return null;
  }
  
  if (!supabase) {
    try {
      supabase = createClient(url, key);
    } catch (err) {
      console.warn("Failed to initialize Supabase client gracefully:", err);
      return null;
    }
  }
  
  return supabase;
}

export interface SupabaseStatus {
  configured: boolean;
  connected: boolean;
  url: string | null;
  tablesExist: {
    tailors: boolean;
    orders: boolean;
    logins: boolean;
    app_users: boolean;
  };
  error: string | null;
}

/**
 * Probes the database to analyze connection state and active tables
 */
export async function testConnection(): Promise<SupabaseStatus> {
  const client = getSupabase();
  const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || null;
  
  if (!client) {
    return {
      configured: false,
      connected: false,
      url,
      tablesExist: { tailors: false, orders: false, logins: false, app_users: false },
      error: "SUPABASE_URL and SUPABASE_ANON_KEY environment variables are not set."
    };
  }

  const status: SupabaseStatus = {
    configured: true,
    connected: false,
    url,
    tablesExist: { tailors: false, orders: false, logins: false, app_users: false },
    error: null
  };

  try {
    // Try to query tailors
    const tailorsProbe = await client.from("tailors").select("id").limit(1);
    if (tailorsProbe.error) {
      if (tailorsProbe.error.code === "PGRST116" || tailorsProbe.error.message?.includes("not found") || tailorsProbe.error.code === "42P01") {
        status.tablesExist.tailors = false;
        status.connected = true; // Connection worked, but table is missing
      } else {
        throw tailorsProbe.error;
      }
    } else {
      status.tablesExist.tailors = true;
      status.connected = true;
    }

    // Try to query orders
    const ordersProbe = await client.from("orders").select("id").limit(1);
    if (ordersProbe.error) {
      if (ordersProbe.error.code === "PGRST116" || ordersProbe.error.message?.includes("not found") || ordersProbe.error.code === "42P01") {
        status.tablesExist.orders = false;
        status.connected = true;
      } else {
        throw ordersProbe.error;
      }
    } else {
      status.tablesExist.orders = true;
      status.connected = true;
    }

    // Try to query logins
    const loginsProbe = await client.from("logins").select("id").limit(1);
    if (loginsProbe.error) {
      if (loginsProbe.error.code === "PGRST116" || loginsProbe.error.message?.includes("not found") || loginsProbe.error.code === "42P01") {
        status.tablesExist.logins = false;
        status.connected = true;
      } else {
        throw loginsProbe.error;
      }
    } else {
      status.tablesExist.logins = true;
      status.connected = true;
    }

    // Try to query app_users
    const usersProbe = await client.from("app_users").select("id").limit(1);
    if (usersProbe.error) {
      if (usersProbe.error.code === "PGRST116" || usersProbe.error.message?.includes("not found") || usersProbe.error.code === "42P01") {
        status.tablesExist.app_users = false;
        status.connected = true;
      } else {
        throw usersProbe.error;
      }
    } else {
      status.tablesExist.app_users = true;
      status.connected = true;
    }

  } catch (err: any) {
    status.connected = false;
    status.error = err.message || JSON.stringify(err);
  }

  return status;
}

/**
 * Seeding endpoint script to easily populate a newly built Supabase project
 */
export async function seedDatabase(defaultTailors: any[], defaultOrders: any[]): Promise<{ success: boolean; message: string }> {
  const client = getSupabase();
  if (!client) {
    return { success: false, message: "Database not configured." };
  }

  try {
    console.log("Seeding Supabase database tables...");

    // 1. Insert tailors incrementally or as bulk
    for (const tailor of defaultTailors) {
      const { error } = await client.from("tailors").upsert({
        id: tailor.id,
        name: tailor.name,
        specialty: tailor.specialty,
        city: tailor.city,
        rating: tailor.rating,
        avatar: tailor.avatar,
        bio: tailor.bio,
        pricing: tailor.pricing,
        supported_styles: tailor.supportedStyles,
        lat: tailor.lat,
        lng: tailor.lng
      });
      if (error) throw new Error(`Tailor seed failure for ${tailor.name}: ${error.message}`);
    }

    // 2. Insert orders incrementally
    for (const order of defaultOrders) {
      const { error } = await client.from("orders").upsert({
        id: order.id,
        customer_name: order.customerName,
        tailor_id: order.tailorId,
        status: order.status,
        total_amount: order.totalAmount,
        fabric: order.fabric,
        design_notes: order.designNotes,
        created_at: order.createdAt,
        delivery_date: order.deliveryDate,
        measurements: order.measurements || {},
        tracking: order.tracking || null,
        payment_details: order.paymentDetails || null
      });
      if (error) throw new Error(`Order seed failure for ${order.id}: ${error.message}`);
    }

    try {
      const defaultAccounts = [
        { email: "ravi.sharma@gmail.com", password: "customer", role: "customer" },
        { email: "artisan.couture@dressmaker.com", password: "tailor", role: "tailor" },
        { email: "audit.admin@dressmaker.com", password: "admin", role: "admin" }
      ];

      for (const acc of defaultAccounts) {
        await client.from("app_users").upsert({
          email: acc.email,
          password: acc.password,
          role: acc.role,
          created_at: new Date().toISOString()
        }, { onConflict: "email" });
      }
    } catch (userErr) {
      console.warn("User seeding bypassed (app_users table might not exist yet):", userErr);
    }

    return { success: true, message: "Seeding completed successfully with initial tailor listings, user credentials, and order history." };
  } catch (err: any) {
    console.error("Database seeding encountered error:", err);
    return { success: false, message: err.message || String(err) };
  }
}

/**
 * Fetch all tailors with fallback support
 */
export async function fetchTailors(fallbackList: any[]): Promise<any[]> {
  const client = getSupabase();
  if (!client) return fallbackList;

  try {
    const { data, error } = await client.from("tailors").select("*");
    if (error) {
      console.warn("Supabase load tailors error, fallback to mock memory:", error);
      return fallbackList;
    }
    if (!data || data.length === 0) {
      return fallbackList;
    }
    // Map database snake_case or raw list to Typescript format
    return data.map(t => {
      const dbStyles = t.supported_styles || t.supportedStyles;
      const parsedStyles = Array.isArray(dbStyles)
        ? dbStyles
        : typeof dbStyles === "string"
          ? JSON.parse(dbStyles)
          : [];
      return {
        id: t.id,
        name: t.name,
        specialty: t.specialty,
        city: t.city,
        rating: parseFloat(t.rating) || t.rating,
        avatar: t.avatar,
        bio: t.bio,
        pricing: t.pricing,
        supportedStyles: parsedStyles,
        lat: t.lat ? parseFloat(t.lat) : undefined,
        lng: t.lng ? parseFloat(t.lng) : undefined
      };
    });
  } catch (err) {
    console.error("Failed fetching tailors from Supabase, returning offline mock:", err);
    return fallbackList;
  }
}

/**
 * Fetch all orders with fallback support
 */
export async function fetchOrders(fallbackList: any[]): Promise<any[]> {
  const client = getSupabase();
  if (!client) return fallbackList;

  try {
    const { data, error } = await client.from("orders").select("*").order("created_at", { ascending: false });
    if (error) {
      console.warn("Supabase load orders error, fallback to mock memory:", error);
      return fallbackList;
    }
    if (!data || data.length === 0) {
      return fallbackList;
    }
    // Rename database fields as needed
    return data.map(o => ({
      id: o.id,
      customerName: o.customer_name || "Guest Customer",
      tailorId: o.tailor_id,
      status: o.status,
      totalAmount: parseFloat(o.total_amount) || o.total_amount,
      fabric: o.fabric,
      designNotes: o.design_notes,
      createdAt: o.created_at,
      deliveryDate: o.delivery_date,
      measurements: o.measurements,
      tracking: o.tracking,
      paymentDetails: o.payment_details
    }));
  } catch (err) {
    console.error("Failed fetching orders from Supabase:", err);
    return fallbackList;
  }
}

/**
 * Insert new order
 */
export async function saveOrder(order: any): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;

  try {
    const { error } = await client.from("orders").insert({
      id: order.id,
      customer_name: order.customerName,
      tailor_id: order.tailorId,
      status: order.status,
      total_amount: order.totalAmount,
      fabric: order.fabric,
      design_notes: order.designNotes,
      created_at: order.createdAt,
      delivery_date: order.deliveryDate,
      measurements: order.measurements || {},
      tracking: order.tracking || null,
      payment_details: order.paymentDetails || null
    });

    if (error) {
      console.error("Error creating order inside Supabase:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Failed saving order to Supabase:", err);
    return false;
  }
}

/**
 * Update order status
 */
export async function patchOrderStatus(id: string, status: string, paymentDetails?: any): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;

  try {
    const updatePayload: any = { status };
    if (paymentDetails) {
      updatePayload.payment_details = paymentDetails;
    }

    const { error } = await client.from("orders").update(updatePayload).eq("id", id);
    if (error) {
      console.error(`Error patching order ${id} status inside Supabase:`, error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Failed editing order status on Supabase:", err);
    return false;
  }
}

/**
 * Persist user login event to Supabase
 */
export async function saveLogin(login: { email: string; role: string; userAgent: string }): Promise<boolean> {
  const client = getSupabase();
  if (!client) return false;

  try {
    const { error } = await client.from("logins").insert({
      email: login.email,
      role: login.role,
      user_agent: login.userAgent,
      created_at: new Date().toISOString()
    });

    if (error) {
      console.error("Error creating login entry inside Supabase:", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("Failed saving login event to Supabase:", err);
    return false;
  }
}

/**
 * Fetch recent logins
 */
export async function fetchLogins(): Promise<any[]> {
  const client = getSupabase();
  if (!client) return [];

  try {
    const { data, error } = await client.from("logins").select("*").order("created_at", { ascending: false }).limit(20);
    if (error) {
      console.warn("Supabase fetch logins error:", error);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error("Failed fetching logins from Supabase:", err);
    return [];
  }
}

/**
 * Register a user profile in Supabase database public.app_users
 */
export async function signUpUser(user: { email: string; password?: string; role: string }): Promise<{ success: boolean; message: string }> {
  const client = getSupabase();
  if (!client) {
    return { success: false, message: "Database offline fallback: Registered in sandbox cache." };
  }

  try {
    const { error } = await client.from("app_users").insert({
      email: user.email.toLowerCase().trim(),
      password: user.password || "",
      role: user.role,
      created_at: new Date().toISOString()
    });

    if (error) {
      if (error.code === "23505" || error.message?.includes("duplicate key")) {
        return { success: false, message: "A user is already registered under this email." };
      }
      throw error;
    }
    return { success: true, message: "Successfully created user profile in Supabase." };
  } catch (err: any) {
    console.error("Supabase user creation failed:", err);
    return { success: false, message: err.message || String(err) };
  }
}

/**
 * Fetch a user profile by email
 */
export async function getUserByEmail(email: string): Promise<any | null> {
  const client = getSupabase();
  if (!client) return null;

  try {
    const { data, error } = await client
      .from("app_users")
      .select("*")
      .eq("email", email.toLowerCase().trim())
      .maybeSingle();

    if (error) {
      console.warn("Supabase load user error:", error);
      return null;
    }
    return data;
  } catch (err) {
    console.error("Failed fetching user from Supabase:", err);
    return null;
  }
}

/**
 * Fetch all registered users from public.app_users
 */
export async function fetchAppUsers(): Promise<any[]> {
  const client = getSupabase();
  if (!client) return [];

  try {
    const { data, error } = await client.from("app_users").select("*").order("created_at", { ascending: false });
    if (error) {
      console.warn("Supabase fetch app_users error:", error);
      return [];
    }
    return data || [];
  } catch (err) {
    console.error("Failed fetching app_users from Supabase:", err);
    return [];
  }
}



