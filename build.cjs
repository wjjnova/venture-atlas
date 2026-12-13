const fs=require('node:fs');
const core=['index.html','style.css','city.js','engine.js','app.js'];
const files=[...core,'v1/index.html','history.js','financial12.js','sampling.js','rivals.png','rivals.svg','manifest.webmanifest','FutureRivals-Desktop.zip','research/metrics.csv','research/predictions.csv','research/financials.csv'];
const assets=Object.fromEntries(files.map(p=>['/'+p,fs.readFileSync('dist/'+p,'base64')]));
fs.mkdirSync('dist/server',{recursive:true});
fs.writeFileSync('dist/server/index.js','const assets='+JSON.stringify(assets)+';\n'+fs.readFileSync('worker.mjs','utf8'));
if(fs.existsSync('.openai/hosting.json')){
  fs.mkdirSync('dist/.openai',{recursive:true});
  fs.copyFileSync('.openai/hosting.json','dist/.openai/hosting.json');
}
