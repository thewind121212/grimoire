// Reads the project: plan.json and every plugged object
import { existsSync, readdirSync, readFileSync } from 'node:fs'
export const plan = () => JSON.parse(readFileSync('plan.json', 'utf8'))
export const objects = () => Object.fromEntries((existsSync('objects') ? readdirSync('objects', { withFileTypes: true }) : []).filter((d) => d.isDirectory() && existsSync(`objects/${d.name}/object.json`)).map((d) => [d.name, JSON.parse(readFileSync(`objects/${d.name}/object.json`, 'utf8'))]))
export const spec = () => Object.fromEntries((existsSync('spec.md') ? readFileSync('spec.md', 'utf8') : '').split('\n').map((l) => l.match(/^([a-z][a-z ]*):\s*(.*)$/i)).filter(Boolean).map((m) => [m[1].toLowerCase(), m[2].trim()]))
