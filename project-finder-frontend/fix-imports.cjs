const fs = require('fs');
const files = [
  'src/components/layout/AppShell.jsx',
  'src/components/project/LifecycleControls.jsx',
  'src/components/project/AdminList.jsx'
];
files.forEach(f => {
  if (fs.existsSync(f)) {
    let c = fs.readFileSync(f, 'utf8');
    c = c.replace(/from '\.\.\/api'/g, "from '../../api'");
    c = c.replace(/from '\.\.\/utils'/g, "from '../../utils'");
    c = c.replace(/from '\.\.\/context\/AuthContext'/g, "from '../../context/AuthContext'");
    fs.writeFileSync(f, c);
  }
});
