import fs from 'fs'
import path from 'path'

function walk(dir) {
  fs.readdirSync(dir).forEach(f => {
    const full = path.join(dir, f)
    if (fs.statSync(full).isDirectory()) walk(full)
    else if (f.endsWith('.jsx')) {
      const content = fs.readFileSync(full, 'utf8')
      if (!content.startsWith('import React')) {
        fs.writeFileSync(full, 'import React from "react"\n' + content)
      }
    }
  })
}
walk('src')
console.log('Done')
