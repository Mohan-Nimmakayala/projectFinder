const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');
const appFile = path.join(srcDir, 'App.jsx');
let appCode = fs.readFileSync(appFile, 'utf8');

// Array of components to extract
const toExtract = [
  { name: 'ProjectDetailPage', file: 'pages/ProjectDetailPage.jsx' },
  { name: 'PostProjectPage', file: 'pages/PostProjectPage.jsx' },
  { name: 'WorkPage', file: 'pages/WorkPage.jsx' },
  { name: 'ManageApplicationsPage', file: 'pages/ManageApplicationsPage.jsx' },
  { name: 'AdminPage', file: 'pages/AdminPage.jsx' },
  { name: 'LifecycleControls', file: 'components/project/LifecycleControls.jsx' },
  { name: 'AdminList', file: 'components/project/AdminList.jsx' },
  { name: 'AppShell', file: 'components/layout/AppShell.jsx' },
];

function extractComponent(code, compName) {
  const regex = new RegExp(`^function ${compName}\\s*\\([^)]*\\)\\s*\\{`, 'm');
  const match = code.match(regex);
  if (!match) return { code, component: null };
  
  const startIdx = match.index;
  let endIdx = startIdx;
  let braceCount = 0;
  let started = false;
  
  for (let i = startIdx; i < code.length; i++) {
    if (code[i] === '{') {
      braceCount++;
      started = true;
    } else if (code[i] === '}') {
      braceCount--;
    }
    
    if (started && braceCount === 0) {
      endIdx = i + 1;
      break;
    }
  }
  
  const componentStr = code.substring(startIdx, endIdx);
  const newCode = code.substring(0, startIdx) + code.substring(endIdx);
  return { code: newCode, component: componentStr };
}

// 1. Extract the new components
toExtract.forEach(item => {
  const result = extractComponent(appCode, item.name);
  if (result.component) {
    appCode = result.code;
    const destPath = path.join(srcDir, item.file);
    // Write just the component for now, we'll fix imports later or manually
    // Better yet, add export default
    let compCode = result.component;
    if (compCode.startsWith('function')) {
      compCode = 'export default ' + compCode;
    }
    
    // Auto-generate some common imports for these files
    const imports = `import { useState, useEffect, useCallback } from 'react';\nimport { Link, useNavigate, useParams, Navigate, useLocation } from 'react-router-dom';\nimport { Check, X, Loader2, Plus, ArrowLeft, Settings2, Trash2, ShieldCheck } from 'lucide-react';\nimport * as api from '../api';\nimport { cx, normalizeId, statusLabel, openSlots, initials } from '../utils';\nimport { useAuth } from '../context/AuthContext';\n\n`;
    
    fs.writeFileSync(destPath, imports + compCode);
    console.log(`Extracted ${item.name}`);
  }
});

// 2. Remove components that are already extracted to other files
const alreadyExtracted = [
  'ProfilePage', 'BrowsePage', 'AuthPage', 'StatusBadge', 'PageFrame', 'Modal', 
  'Metric', 'MetricCard', 'LoadingBlock', 'HeaderBlock', 'Field', 'EmptyState', 
  'Callout', 'ProjectCard', 'TopNav', 'ProtectedRoute', 'SkillPicker', 'useAuth', 'AuthProvider'
];

alreadyExtracted.forEach(compName => {
  const result = extractComponent(appCode, compName);
  if (result.component) {
    appCode = result.code;
    console.log(`Removed duplicate ${compName}`);
  }
});

// Remove unused NavItem
const navItemResult = extractComponent(appCode, 'NavItem');
if (navItemResult.component) appCode = navItemResult.code;

// Fix App.jsx
appCode = `import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import AppShell from './components/layout/AppShell';
import BrowsePage from './pages/BrowsePage';
import AuthPage from './pages/AuthPage';
import ProjectDetailPage from './pages/ProjectDetailPage';
import ProfilePage from './pages/ProfilePage';
import PostProjectPage from './pages/PostProjectPage';
import ManageApplicationsPage from './pages/ManageApplicationsPage';
import WorkPage from './pages/WorkPage';
import AdminPage from './pages/AdminPage';
import ProtectedRoute from './components/layout/ProtectedRoute';

export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  );
}
`;

fs.writeFileSync(appFile, appCode);
console.log('App.jsx updated');
