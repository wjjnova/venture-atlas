import zipfile
from pathlib import Path
with zipfile.ZipFile('dist/FutureRivals-Desktop.zip','w',zipfile.ZIP_DEFLATED) as z:
 z.write('rivals.cjs','FutureRivals/rivals.cjs')
 z.write('AGENTS.md','FutureRivals/AGENTS.md')
 for name in ['README.md','Start.cmd','launch.cjs']:
  z.write('desktop/'+name,'FutureRivals/'+name)
 for name in ['research/metrics.csv', 'research/predictions.csv', 'v1/index.html']+['rivals.png','rivals.svg','manifest.webmanifest','index.html','style.css','city.js','app.js','sampling.js','history.js','financial12.js','engine.js']:
  z.write('dist/'+name,'FutureRivals/app/'+name)
