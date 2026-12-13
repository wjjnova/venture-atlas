import zipfile
from pathlib import Path
with zipfile.ZipFile('dist/FutureRivals-Desktop.zip','w',zipfile.ZIP_DEFLATED) as z:
 z.write('rivals.cjs','FutureRivals/rivals.cjs')
 z.write('AGENTS.md','FutureRivals/AGENTS.md')
 for name in ['README.md','Start.cmd','launch.cjs']:
  z.write('desktop/'+name,'FutureRivals/'+name)
 for name in ['research/metrics.csv', 'research/predictions.csv', 'v1/index.html', 'v1/app.js', 'v1/city.js', 'v1/engine.js', 'v1/style.css']+['rivals.png','rivals.svg','manifest.webmanifest','index.html','style.css','city.js','app.js','sampling.js','history.js','engine.js']:
  z.write('dist/'+name,'FutureRivals/app/'+name)
