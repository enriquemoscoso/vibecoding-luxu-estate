const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const env = fs.readFileSync('.env.local', 'utf8');
const urlMatch = env.match(/NEXT_PUBLIC_SUPABASE_URL=(.+)/);
const keyMatch = env.match(/NEXT_PUBLIC_SUPABASE_ANON_KEY=(.+)/);
const supabase = createClient(urlMatch[1].trim(), keyMatch[1].trim());

// Read mockProperties.ts to extract all unique aida-public images
let code = fs.readFileSync('data/mockProperties.ts', 'utf8');
const matches = [...code.matchAll(/https:\/\/lh3\.googleusercontent\.com\/aida-public\/[a-zA-Z0-9_-]+/g)];
const uniqueImages = [...new Set(matches.map(m => m[0]))];
console.log(`Found ${uniqueImages.length} unique Google images`);

let usedIds = 0;
function getNextImage() {
  const img = uniqueImages[usedIds % uniqueImages.length];
  usedIds++;
  return img;
}

async function fix() {
  const { data: properties } = await supabase.from('properties').select('id');
  
  // Also update mockProperties.ts so it matches
  code = code.replace(/imageUrl:\s*"https:\/\/lh3\.googleusercontent\.com\/aida-public\/[^"]+"/g, () => {
    return `imageUrl: "${getNextImage()}"`;
  });
  fs.writeFileSync('data/mockProperties.ts', code);
  console.log("Updated mockProperties.ts");

  // Re-seed usedIds for DB update
  usedIds = 0;
  for (let p of properties) {
    const img = getNextImage();
    await supabase.from('properties').update({ imageUrl: img }).eq('id', p.id);
    console.log(`Updated ${p.id} with ${img.substring(0, 50)}...`);
  }
}

fix();
