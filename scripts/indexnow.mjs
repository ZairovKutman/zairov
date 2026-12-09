const key = '496af3753214702f31beec0eddacc6ad';
const host = 'zairov.kg';
const keyUrl = `https://${host}/${key}.txt`;

const read = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`${url} returned ${response.status}`);
  }
  return response.text();
};

const locations = (xml) => [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => match[1].trim());

const published = (await read(keyUrl)).trim();
if (published !== key) {
  console.error(`IndexNow key is not published at ${keyUrl}`);
  process.exit(1);
}

const maps = locations(await read(`https://${host}/sitemap-index.xml`));
const urls = [...new Set((await Promise.all(maps.map((map) => read(map).then(locations)))).flat())].filter((url) => {
  try {
    return new URL(url).host === host;
  } catch {
    return false;
  }
});

if (!urls.length) {
  console.error('Sitemap did not contain any zairov.kg URLs');
  process.exit(1);
}

const response = await fetch('https://api.indexnow.org/indexnow', {
  method: 'POST',
  headers: { 'content-type': 'application/json; charset=utf-8' },
  body: JSON.stringify({
    host,
    key,
    keyLocation: keyUrl,
    urlList: urls,
  }),
});

if (!response.ok) {
  console.error(`IndexNow rejected the request: ${response.status}`);
  console.error(await response.text());
  process.exit(1);
}

console.log(`Submitted ${urls.length} URLs to IndexNow`);
