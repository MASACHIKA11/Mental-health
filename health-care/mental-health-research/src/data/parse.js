const fs = require('fs');
const path = require('path');

const bibPath = path.join(__dirname, 'research_data.bib');
const outputPath = path.join(__dirname, 'research_data.json');

const content = fs.readFileSync(bibPath, 'utf-8');

const entries = [];
const entryRegex = /@article\{([^,]+),([\s\S]*?)\n\}/g;
const fieldRegex = /^\s*([a-z]+)\s*=\s*\{([\s\S]*?)\},?$/gm;

let match;
while ((match = entryRegex.exec(content)) !== null) {
  const id = match[1];
  const fieldsContent = match[2];
  const entry = { id };
  
  let fieldMatch;
  while ((fieldMatch = fieldRegex.exec(fieldsContent)) !== null) {
    const key = fieldMatch[1];
    const value = fieldMatch[2].replace(/\n\s+/g, ' ').trim();
    entry[key] = value;
  }
  
  // Basic categorisation based on keywords
  const fullText = (entry.title + ' ' + (entry.abstract || '')).toLowerCase();
  const categories = [];
  if (fullText.includes('stigma')) categories.push('Stigma');
  if (fullText.includes('literacy')) categories.push('Literacy');
  if (fullText.includes('acculturation') || fullText.includes('cultural')) categories.push('Cultural Factors');
  if (fullText.includes('barrier') || fullText.includes('facilitator')) categories.push('Barriers & Facilitators');
  if (fullText.includes('gender')) categories.push('Demographics');
  if (fullText.includes('covid')) categories.push('COVID-19 Impact');
  
  entry.categories = categories.length > 0 ? categories : ['General'];
  
  entries.push(entry);
}

fs.writeFileSync(outputPath, JSON.stringify(entries, null, 2));
console.log(`Successfully parsed ${entries.length} entries.`);
