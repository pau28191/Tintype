import { copyFileSync, mkdirSync } from 'node:fs';

// Publish only the browser files. Keep reports, archives and test tools off the site.
mkdirSync('dist/src', { recursive: true });
for (const file of ['index.html', 'src/app.js', 'src/math.js', 'src/landscape.js', 'src/style.css']) {
  copyFileSync(file, 'dist/' + file);
}
