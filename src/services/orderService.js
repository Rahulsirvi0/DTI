import { supabase } from "../lib/supabaseClient";

export const createOrder = async (order) => {
  const { data, error } = await supabase
    .from("orders")
    .insert([order]);

  if (error) throw error;

  return data;
};

export const getOrders = async (userId) => {
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .eq("user_id", userId);

  if (error) throw error;

  return data;
};