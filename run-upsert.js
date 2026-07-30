const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/);
const keyMatch = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/);

const supabase = createClient(urlMatch[1].trim(), keyMatch[1].trim());

const unsplashIds = [
  "1512917774080-9991f1c4c750", "1600596542815-ffad4c1539a9", "1583608205712-bea7203b879a",
  "1564013799919-ab600027ffc6", "1522708323590-d24dbb6b0267", "1502672260266-1c1b56150247",
  "1484154218962-a1396a1c4cb7", "1600607686527-6fb886090705", "1580587771525-78b9dba3b914",
  "1605276374104-aa237f76ca40", "1513584684374-8bab11786288", "1515263487990-61b07816b324",
  "1560518883-ce09059eeffa", "1582268611958-ebfd161ef9cf", "1605146761028-7c879f972b9a",
  "1583847268964-b28ce7f74222", "1572120360610-d971b9d7767c", "1591588582259-e67501e4414c",
  "1570129477492-45c0051de666", "1510627489991-605bc3d3b2c1", "1449844908441-8829872d2607",
  "1448630360428-65456885c650", "1464146072230-91cabc968266", "1512917774080-9991f1c4c750",
  "1600596542815-ffad4c1539a9", "1583608205712-bea7203b879a"
];

let usedIds = 0;
function getNextImage() {
  const id = unsplashIds[usedIds % unsplashIds.length];
  usedIds++;
  return `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=800&q=80`;
}

async function updateDB() {
  const { data: properties } = await supabase.from('properties').select('id');
  if (!properties) {
    console.log("No properties found!");
    return;
  }
  for (let p of properties) {
    const newImageUrl = getNextImage();
    await supabase.from('properties').update({ imageUrl: newImageUrl }).eq('id', p.id);
    console.log(`Updated ${p.id} with ${newImageUrl}`);
  }
}
updateDB();
