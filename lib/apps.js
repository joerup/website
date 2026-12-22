import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { remark } from 'remark';
import html from 'remark-html';
// Imported (not read from disk) so they're bundled for Vercel's background page refreshes
import allApps from '../data/apps.json';
import versionsData from '../data/versions.json';

export function getSortedAppsData() {
  return allApps
    .filter(app => app.visible === true)
    .map(app => ({
      ...app,
      versions: versionsData[app.string] || []
    }))
    .sort((a, b) => a.id - b.id);
}

export function getAllAppIDs() {
  return allApps.map(app => {
    return {
      params: {
        app: app.string,
      },
    };
  });
}

export async function getAppData(string) {
  const appData = allApps.find(app => app.string === string);

  return appData;
}

export async function getAppRelatedData(appString, type) {
  const appsDirectory = path.join(process.cwd(), `data/${type}`);
  const fileExtension = type === 'promocodes' ? 'txt' : 'md';
  const fullPath = path.join(appsDirectory, `${appString}.${fileExtension}`);

  if (!fs.existsSync(fullPath)) {
    return '';
  }

  const fileContents = fs.readFileSync(fullPath, 'utf8');

  if (fileExtension === 'txt') {
    return fileContents;
  }

  // Parse the markdown file metadata and content
  const matterResult = matter(fileContents);

  // Convert markdown to HTML
  const processedContent = await remark()
    .use(html)
    .process(matterResult.content);
  const contentHtml = processedContent.toString();

  // Combine the data with the id and contentHtml
  return {
    ...matterResult.data,
    contentHtml,
  };
}