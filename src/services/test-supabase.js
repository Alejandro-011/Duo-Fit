import { supabase } from './supabase.js';

const { data, error } = await supabase
  .from('duos')
  .select('name')
  .limit(1);

console.log('Supabase:', { data, error });
