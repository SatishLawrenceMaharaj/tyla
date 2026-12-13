import {readFileSync,existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
for(const f of ['public/index.html','public/styles.css','public/app.js','public/story.json','api/story.js','server.js'])if(!existsSync(f))throw Error('Missing '+f);
for(const f of ['public/app.js','public/story-core.js','api/story.js','server.js'])execFileSync(process.execPath,['--check',f],{stdio:'inherit'});
JSON.parse(readFileSync('public/story.json','utf8'));console.log('Build checks passed. Static output: public/');
