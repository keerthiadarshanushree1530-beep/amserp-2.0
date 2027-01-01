const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const mongoose = require('mongoose');
const User = require('../../models/User');
const { validatePassword } = require('../../utils/database-util');
const { createErrorResp, createSuccessResponse, RESPONSE_CODES } = require('../../utils/response-util');
const { Logger } = require('../../utils/logger');

const logger = new Logger(process.env.LOG_LEVEL);

const GITHUB_OWNER = process.env.GITHUB_REPO_OWNER || 'keerthiadarshanushree1530-beep';
const GITHUB_REPO = process.env.GITHUB_REPO_NAME || 'amserp-2.0';
const GITHUB_BRANCH = process.env.GITHUB_REPO_BRANCH || 'main';
const WORKFLOW_FILE = 'stack-auto-update.yml';

const TRACKED_PACKAGES = {
  backend: [
    'express',
    'mongoose',
    'jsonwebtoken',
    'bcryptjs',
    'axios',
    'bull',
    'cors',
    'helmet',
    'multer',
    'nodemailer',
    'xlsx',
    'sharp',
    'aws-sdk',
    'firebase-admin',
  ],
  rootCms: [
    'next',
    'react',
    'react-dom',
    '@mui/material',
    '@mui/icons-material',
    '@mui/x-charts',
    '@module-federation/enhanced',
    '@reduxjs/toolkit',
    'next-auth',
    'axios',
    'exceljs',
    '@hello-pangea/dnd',
    'webpack',
    'tailwindcss',
    'typescript',
  ],
  userCms: [
    'next',
    'react',
    'react-dom',
    '@mui/material',
    '@module-federation/enhanced',
    '@reduxjs/toolkit',
    'next-auth',
    'axios',
    'webpack',
    'tailwindcss',
    'typescript',
  ],
  utlCms: [
    'next',
    'react',
    'react-dom',
    '@mui/material',
    '@module-federation/enhanced',
    'next-auth',
    'axios',
    'webpack',
    'tailwindcss',
    'typescript',
  ],
  mobile: ['material_ui', 'http', 'shared_preferences', 'cupertino_icons'],
};

function getMonorepoRoot() {
  const candidate = path.resolve(global.baseDir || process.cwd(), '..', '..');
  if (fs.existsSync(path.join(candidate, 'f12-sm-root-cms-sparkit'))) {
    return candidate;
  }
  return null;
}

async function fetchJsonWithTimeout(url, headers = {}, timeoutMs = 6000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: {
        'User-Agent': 'AMSERP-Stack-Monitor/1.0',
        Accept: 'application/json',
        ...headers,
      },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.json();
  } finally {
    clearTimeout(timer);
  }
}

async function fetchTextWithTimeout(url, timeoutMs = 5000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      cache: 'no-store',
      headers: { 'User-Agent': 'AMSERP-Stack-Monitor/1.0' },
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    return await res.text();
  } finally {
    clearTimeout(timer);
  }
}

function parseSemverTuple(rawVersion) {
  if (!rawVersion) return null;
  const cleaned = String(rawVersion).trim().replace(/^[~^><=\s*v]+/, '');
  const match = cleaned.match(/^(\d+)(?:\.(\d+))?(?:\.(\d+))?/);
  if (!match) return null;
  return [
    parseInt(match[1], 10) || 0,
    parseInt(match[2] ?? '0', 10) || 0,
    parseInt(match[3] ?? '0', 10) || 0,
  ];
}

function classifyVersionDiff(currentSpec, latestVersion) {
  const cur = parseSemverTuple(currentSpec);
  const lat = parseSemverTuple(latestVersion);
  if (!cur || !lat) {
    return { status: 'unknown', outdated: false, autoUpdatable: false };
  }
  if (cur[0] < lat[0]) {
    return { status: 'major', outdated: true, autoUpdatable: true };
  }
  if (cur[0] === lat[0] && cur[1] < lat[1]) {
    return { status: 'minor', outdated: true, autoUpdatable: true };
  }
  if (cur[0] === lat[0] && cur[1] === lat[1] && cur[2] < lat[2]) {
    return { status: 'patch', outdated: true, autoUpdatable: true };
  }
  return { status: 'up-to-date', outdated: false, autoUpdatable: false };
}

function parsePubspecDeps(pubText, fallbackDeps = {}) {
  const deps = { ...fallbackDeps };
  if (!pubText) return deps;
  for (const pkg of TRACKED_PACKAGES.mobile) {
    const m = pubText.match(new RegExp(`^\\s+${pkg}:\\s*([^\\r\\n]+)`, 'm'));
    if (m) deps[pkg] = m[1].trim();
  }
  return deps;
}

async function loadCurrentManifest() {
  const fallbackPath = path.join(global.baseDir || process.cwd(), 'stack-manifest.json');
  const fallback = fs.existsSync(fallbackPath)
    ? JSON.parse(fs.readFileSync(fallbackPath, 'utf8'))
    : { nodeVersionRequired: '24', projects: {} };

  const monoRoot = getMonorepoRoot();
  if (monoRoot) {
    try {
      const readPkg = (rel) => JSON.parse(fs.readFileSync(path.join(monoRoot, rel), 'utf8'));
      const nvmrc = fs.existsSync(path.join(monoRoot, '.nvmrc'))
        ? fs.readFileSync(path.join(monoRoot, '.nvmrc'), 'utf8').trim()
        : fallback.nodeVersionRequired;
      const pubspecPath = path.join(monoRoot, 'amserp-mobile', 'pubspec.yaml');
      const mobileDeps = fs.existsSync(pubspecPath)
        ? parsePubspecDeps(fs.readFileSync(pubspecPath, 'utf8'), fallback.projects?.mobile?.dependencies)
        : { ...(fallback.projects?.mobile?.dependencies || {}) };
      return {
        source: 'local-monorepo',
        nodeVersionRequired: nvmrc,
        projects: {
          backend: {
            ...fallback.projects.backend,
            dependencies: readPkg('f12-sm/f12-sm/package.json').dependencies || {},
          },
          rootCms: {
            ...fallback.projects.rootCms,
            dependencies: readPkg('f12-sm-root-cms-sparkit/f12-sm-root-cms-sparkit/package.json').dependencies || {},
            devDependencies: readPkg('f12-sm-root-cms-sparkit/f12-sm-root-cms-sparkit/package.json').devDependencies || {},
          },
          userCms: {
            ...fallback.projects.userCms,
            dependencies: readPkg('f12-sm-user-cms-sparkit/f12-sm-user-cms-sparkit/package.json').dependencies || {},
            devDependencies: readPkg('f12-sm-user-cms-sparkit/f12-sm-user-cms-sparkit/package.json').devDependencies || {},
          },
          utlCms: {
            ...fallback.projects.utlCms,
            dependencies: readPkg('f12-sm-utilities-cms-sparkit/f12-sm-utilities-cms-sparkit/package.json').dependencies || {},
            devDependencies: readPkg('f12-sm-utilities-cms-sparkit/f12-sm-utilities-cms-sparkit/package.json').devDependencies || {},
          },
          mobile: {
            ...fallback.projects.mobile,
            dependencies: mobileDeps,
          },
        },
      };
    } catch (err) {
      logger.warn('Local monorepo manifest read fell back to snapshot:', err.message);
    }
  }

  // In serverless deployment, fetch live files directly from GitHub Contents API (zero CDN lag when token set) with raw & snapshot fallback
  const fetchLiveFile = async (repoPath) => {
    if (process.env.GITHUB_UPDATE_TOKEN) {
      const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/${repoPath}?ref=${GITHUB_BRANCH}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      try {
        const res = await fetch(apiUrl, {
          cache: 'no-store',
          headers: {
            Authorization: `Bearer ${process.env.GITHUB_UPDATE_TOKEN}`,
            Accept: 'application/vnd.github.raw+json',
            'User-Agent': 'AMSERP-Stack-Monitor/1.0',
            'X-GitHub-Api-Version': '2022-11-28',
          },
          signal: controller.signal,
        });
        if (res.ok) return await res.text();
      } finally {
        clearTimeout(timer);
      }
    }
    const rawUrl = `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/${repoPath}`;
    return fetchTextWithTimeout(rawUrl, 4000);
  };

  try {
    const [bTxt, rTxt, uTxt, utTxt, nvmTxt, pubTxt] = await Promise.all([
      fetchLiveFile('f12-sm/f12-sm/package.json'),
      fetchLiveFile('f12-sm-root-cms-sparkit/f12-sm-root-cms-sparkit/package.json'),
      fetchLiveFile('f12-sm-user-cms-sparkit/f12-sm-user-cms-sparkit/package.json'),
      fetchLiveFile('f12-sm-utilities-cms-sparkit/f12-sm-utilities-cms-sparkit/package.json'),
      fetchLiveFile('.nvmrc').catch(() => fallback.nodeVersionRequired),
      fetchLiveFile('amserp-mobile/pubspec.yaml').catch(() => ''),
    ]);
    const bPkg = JSON.parse(bTxt);
    const rPkg = JSON.parse(rTxt);
    const uPkg = JSON.parse(uTxt);
    const utPkg = JSON.parse(utTxt);
    return {
      source: 'github-live',
      nodeVersionRequired: (nvmTxt || fallback.nodeVersionRequired).trim(),
      projects: {
        backend: { ...fallback.projects.backend, dependencies: bPkg.dependencies || {} },
        rootCms: {
          ...fallback.projects.rootCms,
          dependencies: rPkg.dependencies || {},
          devDependencies: rPkg.devDependencies || {},
        },
        userCms: {
          ...fallback.projects.userCms,
          dependencies: uPkg.dependencies || {},
          devDependencies: uPkg.devDependencies || {},
        },
        utlCms: {
          ...fallback.projects.utlCms,
          dependencies: utPkg.dependencies || {},
          devDependencies: utPkg.devDependencies || {},
        },
        mobile: {
          ...fallback.projects.mobile,
          dependencies: parsePubspecDeps(pubTxt, fallback.projects?.mobile?.dependencies),
        },
      },
    };
  } catch (err) {
    return { source: 'bundled-manifest', ...fallback };
  }
}

async function fetchNpmLatestMap(packageNames) {
  const unique = [...new Set(packageNames)];
  const results = {};
  const batchSize = 8;
  for (let i = 0; i < unique.length; i += batchSize) {
    const batch = unique.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (pkgName) => {
        try {
          const encoded = pkgName.startsWith('@')
            ? `@${encodeURIComponent(pkgName.slice(1))}`
            : encodeURIComponent(pkgName);
          const data = await fetchJsonWithTimeout(
            `https://registry.npmjs.org/${encoded}/latest`,
            {},
            4500
          );
          results[pkgName] = data?.version || null;
        } catch (_) {
          results[pkgName] = null;
        }
      })
    );
  }
  return results;
}

async function fetchPubLatestMap(packageNames) {
  const results = {};
  await Promise.all(
    packageNames.map(async (pkgName) => {
      try {
        const data = await fetchJsonWithTimeout(
          `https://pub.dev/api/packages/${encodeURIComponent(pkgName)}`,
          {},
          4500
        );
        results[pkgName] = data?.latest?.version || null;
      } catch (_) {
        results[pkgName] = null;
      }
    })
  );
  return results;
}

async function fetchLatestNodeLts() {
  try {
    const list = await fetchJsonWithTimeout('https://nodejs.org/dist/index.json', {}, 4500);
    const lts = Array.isArray(list) ? list.find((entry) => Boolean(entry?.lts)) : null;
    return lts ? lts.version.replace(/^v/, '') : null;
  } catch (_) {
    return null;
  }
}

const MANUAL_MIGRATION_REASONS = {
  'Node.js LTS': 'Vercel production runtime is pinned to supported Node 24.x Active LTS.',
  express: 'Express v5 changes wildcard routing & async semantics — requires manual backend migration.',
  mongoose: 'Mongoose v9 introduces breaking query/schema changes — requires manual backend migration.',
  helmet: 'Helmet v5+ changes default CSP & middleware signatures — requires manual security review.',
  multer: 'Multer v2 alters multipart stream API — requires manual upload controller migration.',
  nodemailer: 'Nodemailer v7+ changes transport API — requires manual email service audit.',
  'firebase-admin': 'Firebase Admin v12+ drops legacy FCM methods — requires manual push notification migration.',
  '@mui/material': 'MUI major upgrade alters Grid/slot props & theme tokens — requires manual UI migration.',
  '@mui/icons-material': 'Must remain version-aligned with @mui/material.',
  '@mui/x-charts': 'MUI X Charts major release has breaking series/axis API changes.',
  tailwindcss: 'Tailwind v4 replaces JS config with CSS-first @theme — requires manual stylesheet migration.',
  typescript: 'Pinned to TypeScript 5.x for Next.js 16 & eslint-config-next compatibility.',
  eslint: 'Must stay aligned with eslint-config-next and Next.js 16.',
  'eslint-config-next': 'Version-locked with Next.js 16.',
  react: 'React core major requires coordinated upgrade with Next.js and MUI.',
  'react-dom': 'Must stay version-aligned with React.',
  next: 'Next.js core major requires coordinated host/remote Module Federation testing.',
};

function getAutoUpdateCapability() {
  const isVercel = process.env.VERCEL === '1';
  const hasGithubToken = Boolean(process.env.GITHUB_UPDATE_TOKEN);
  const monoRoot = getMonorepoRoot();

  if (hasGithubToken) {
    return {
      supported: true,
      mode: 'github-workflow',
      label: 'GitHub Actions Cloud Auto-Updater',
      description:
        'Triggers GitHub Actions to upgrade stacks across all apps, run lint + build verification, commit to main, and auto-deploy all Vercel projects.',
    };
  }
  if (!isVercel && monoRoot) {
    return {
      supported: true,
      mode: 'local-shell',
      label: 'Local / VPS Direct Updater',
      description:
        'Runs controlled package updates directly inside the writable monorepo on this server and verifies syntax checks.',
    };
  }
  return {
    supported: false,
    mode: 'github-token-required',
    label: 'Cloud Workflow Token Required',
    description:
      `Set encrypted env var GITHUB_UPDATE_TOKEN (GitHub PAT with Actions read/write on ${GITHUB_OWNER}/${GITHUB_REPO}) in Vercel amserp2-backend to enable one-click cloud auto-updates.`,
  };
}

async function getAuditLogsRaw(limit = 15) {
  try {
    const db = mongoose.connection?.db;
    if (!db) return [];
    return await db
      .collection('system_update_logs')
      .find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  } catch (_) {
    return [];
  }
}

async function fetchGithubRunsAndEnrich(limit = 5, includeStepProgress = false) {
  if (!process.env.GITHUB_UPDATE_TOKEN) return [];
  try {
    const runsUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}/runs?per_page=${limit}`;
    const runsRes = await fetchJsonWithTimeout(
      runsUrl,
      {
        Authorization: `Bearer ${process.env.GITHUB_UPDATE_TOKEN}`,
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
      },
      5000
    );
    const runsList = runsRes?.workflow_runs || [];
    return await Promise.all(
      runsList.map(async (run) => {
        let artifacts = [];
        let failureDetail = '';
        let currentJob = '';
        let currentStep = '';
        try {
          const artData = await fetchJsonWithTimeout(
            `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/runs/${run.id}/artifacts`,
            {
              Authorization: `Bearer ${process.env.GITHUB_UPDATE_TOKEN}`,
              Accept: 'application/vnd.github+json',
              'X-GitHub-Api-Version': '2022-11-28',
            },
            3500
          );
          artifacts = (artData?.artifacts || [])
            .filter((a) => !a.expired)
            .map((a) => ({ id: a.id, name: a.name, sizeInBytes: a.size_in_bytes }));
        } catch (_) {}

        const isActive = run.status === 'queued' || run.status === 'in_progress' || run.status === 'waiting';
        const isFirstFailed = run.conclusion === 'failure' && runsList[0]?.id === run.id;
        if ((includeStepProgress && isActive) || isFirstFailed) {
          try {
            const jobsData = await fetchJsonWithTimeout(
              `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/runs/${run.id}/jobs`,
              {
                Authorization: `Bearer ${process.env.GITHUB_UPDATE_TOKEN}`,
                Accept: 'application/vnd.github+json',
                'X-GitHub-Api-Version': '2022-11-28',
              },
              3500
            );
            const jobs = jobsData?.jobs || [];
            if (isActive) {
              const runningJob = jobs.find((j) => j.status === 'in_progress') || jobs.find((j) => j.status === 'queued') || jobs[0];
              if (runningJob) {
                currentJob = runningJob.name || '';
                const steps = runningJob.steps || [];
                const activeStep = steps.find((s) => s.status === 'in_progress') || steps[steps.length - 1];
                if (activeStep) {
                  currentStep = `${activeStep.name} (${activeStep.status})`;
                }
              }
            }
            if (isFirstFailed) {
              const failedJob = jobs.find((j) => j.conclusion === 'failure');
              if (failedJob?.id) {
                const logRes = await fetch(
                  `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/jobs/${failedJob.id}/logs`,
                  {
                    cache: 'no-store',
                    headers: {
                      Authorization: `Bearer ${process.env.GITHUB_UPDATE_TOKEN}`,
                      'User-Agent': 'AMSERP-Stack-Monitor/1.0',
                    },
                  }
                );
                if (logRes.ok) {
                  const logText = await logRes.text();
                  const lines = logText.split(/\r?\n/);
                  const errIdx = lines.findIndex((l) => l.includes('##[error]Process completed with exit code'));
                  const endIdx = errIdx > 0 ? errIdx + 1 : lines.length;
                  failureDetail = lines.slice(Math.max(0, endIdx - 70), endIdx).join('\n');
                }
              }
            }
          } catch (_) {}
        }

        return {
          id: run.id,
          status: run.status,
          conclusion: run.conclusion,
          createdAt: run.created_at,
          updatedAt: run.updated_at,
          url: run.html_url,
          actor: run.actor?.login || '',
          artifacts,
          ...(currentJob ? { currentJob } : {}),
          ...(currentStep ? { currentStep } : {}),
          ...(failureDetail ? { failureDetail } : {}),
        };
      })
    );
  } catch (err) {
    logger.warn('Could not fetch GitHub workflow runs:', err.message);
    return [];
  }
}

async function reconcileAuditLogsWithRuns(rawLogs = [], githubRuns = []) {
  const db = mongoose.connection?.db;
  const usedRunIds = new Set();
  const reconciled = [];

  for (const doc of rawLogs) {
    const clean = { ...doc };
    delete clean._id;

    const shouldReconcile =
      (clean.status === 'DISPATCHED' || clean.status === 'QUEUED' || clean.status === 'IN_PROGRESS') &&
      clean.createdAt &&
      githubRuns.length > 0;

    if (shouldReconcile) {
      const logTs = new Date(clean.createdAt).getTime();
      let bestRun = null;
      let bestDelta = Infinity;
      for (const run of githubRuns) {
        if (usedRunIds.has(run.id)) continue;
        const runTs = new Date(run.createdAt).getTime();
        const delta = Math.abs(runTs - logTs);
        // Workflow dispatch starts within seconds of the audit log timestamp
        if (delta <= 180000 && delta < bestDelta) {
          bestRun = run;
          bestDelta = delta;
        }
      }

      if (bestRun) {
        usedRunIds.add(bestRun.id);
        let derivedStatus = clean.status;
        if (bestRun.status === 'completed') {
          derivedStatus =
            bestRun.conclusion === 'success'
              ? 'COMPLETED'
              : bestRun.conclusion === 'cancelled'
              ? 'CANCELLED'
              : 'FAILED';
        } else if (bestRun.status === 'in_progress') {
          derivedStatus = 'IN_PROGRESS';
        } else if (bestRun.status === 'queued' || bestRun.status === 'waiting') {
          derivedStatus = 'QUEUED';
        }

        clean.status = derivedStatus;
        clean.runId = bestRun.id;
        clean.workflowUrl = bestRun.url || clean.workflowUrl;
        if (bestRun.status === 'completed') {
          clean.completedAt = bestRun.updatedAt;
          if (bestRun.conclusion === 'success') {
            clean.message = `Completed Run #${bestRun.id}${
              Array.isArray(bestRun.artifacts) && bestRun.artifacts.length > 0
                ? ` (${bestRun.artifacts.map((a) => a.name).join(', ')})`
                : ''
            }.`;
          } else {
            clean.message = `Workflow Run #${bestRun.id} finished with conclusion: ${bestRun.conclusion}.`;
          }
          if (db && doc._id) {
            db.collection('system_update_logs')
              .updateOne(
                { _id: doc._id },
                {
                  $set: {
                    status: clean.status,
                    runId: clean.runId,
                    workflowUrl: clean.workflowUrl,
                    completedAt: clean.completedAt,
                    message: clean.message,
                  },
                }
              )
              .catch(() => {});
          }
        }
      }
    }

    reconciled.push(clean);
  }

  return reconciled;
}

async function writeAuditLog(entry) {
  try {
    const db = mongoose.connection?.db;
    if (!db) return;
    await db.collection('system_update_logs').insertOne({
      ...entry,
      createdAt: new Date().toISOString(),
    });
  } catch (err) {
    logger.error('Failed to write system_update_logs:', err.message);
  }
}

const STACK_CHECK_CACHE_TTL_MS = 5 * 60 * 1000;

exports.checkStackStatus = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const forceRefresh = req.query?.refresh === '1' || req.query?.refresh === 'true';
    const cached = global.__stackCheckCache;
    if (!forceRefresh && cached && Date.now() - cached.ts < STACK_CHECK_CACHE_TTL_MS) {
      return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(cached.payload));
    }

    const manifest = await loadCurrentManifest();
    const allNpmPkgs = [
      ...TRACKED_PACKAGES.backend,
      ...TRACKED_PACKAGES.rootCms,
      ...TRACKED_PACKAGES.userCms,
      ...TRACKED_PACKAGES.utlCms,
    ];

    const [npmLatest, pubLatest, nodeLatestLts, rawLogs, recentRuns] = await Promise.all([
      fetchNpmLatestMap(allNpmPkgs),
      fetchPubLatestMap(TRACKED_PACKAGES.mobile),
      fetchLatestNodeLts(),
      getAuditLogsRaw(15),
      fetchGithubRunsAndEnrich(5, false),
    ]);
    const recentLogs = await reconcileAuditLogsWithRuns(rawLogs, recentRuns);

    const stacks = [];
    const runtimeNodeCurrent = process.version.replace(/^v/, '');
    const nodeDiff = classifyVersionDiff(manifest.nodeVersionRequired || runtimeNodeCurrent, nodeLatestLts);
    stacks.push({
      id: 'runtime',
      name: 'Node.js Runtime',
      ecosystem: 'runtime',
      autoUpdatable: false,
      items: [
        {
          name: 'Node.js LTS',
          current: `v${runtimeNodeCurrent} (.nvmrc: ${manifest.nodeVersionRequired || '24'})`,
          latest: nodeLatestLts ? `v${nodeLatestLts}` : 'Unavailable',
          status: nodeDiff.status,
          outdated: nodeDiff.outdated,
          autoUpdatable: false,
          migrationRequired: nodeDiff.outdated,
          pinReason: nodeDiff.outdated ? MANUAL_MIGRATION_REASONS['Node.js LTS'] : undefined,
          registryUrl: 'https://nodejs.org/en/about/previous-releases',
        },
      ],
    });

    const npmProjectOrder = [
      { id: 'backend', key: 'backend' },
      { id: 'rootCms', key: 'rootCms' },
      { id: 'userCms', key: 'userCms' },
      { id: 'utlCms', key: 'utlCms' },
    ];

    for (const projMeta of npmProjectOrder) {
      const projectData = manifest.projects?.[projMeta.key] || {};
      const combinedDeps = {
        ...(projectData.dependencies || {}),
        ...(projectData.devDependencies || {}),
      };
      const items = TRACKED_PACKAGES[projMeta.key]
        .filter((pkg) => Boolean(combinedDeps[pkg]))
        .map((pkg) => {
          const current = combinedDeps[pkg];
          const latest = npmLatest[pkg];
          const diff = classifyVersionDiff(current, latest);
          const pinReason = MANUAL_MIGRATION_REASONS[pkg];
          const migrationRequired = Boolean(pinReason && diff.status === 'major');
          return {
            name: pkg,
            current,
            latest: latest || 'Unavailable',
            status: diff.status,
            outdated: diff.outdated,
            autoUpdatable: diff.autoUpdatable && !migrationRequired,
            migrationRequired,
            ...(migrationRequired ? { pinReason } : {}),
            registryUrl: `https://www.npmjs.com/package/${pkg}`,
          };
        });

      stacks.push({
        id: projMeta.id,
        name: projectData.name || projMeta.id,
        path: projectData.path || '',
        ecosystem: 'npm',
        autoUpdatable: true,
        items,
      });
    }

    const mobileProject = manifest.projects?.mobile || {};
    const mobileDeps = mobileProject.dependencies || {};
    const mobileItems = TRACKED_PACKAGES.mobile
      .filter((pkg) => Boolean(mobileDeps[pkg]))
      .map((pkg) => {
        const current = mobileDeps[pkg];
        const latest = pubLatest[pkg];
        const diff = classifyVersionDiff(current, latest);
        return {
          name: pkg,
          current,
          latest: latest || 'Unavailable',
          status: diff.status,
          outdated: diff.outdated,
          autoUpdatable: diff.autoUpdatable,
          registryUrl: `https://pub.dev/packages/${pkg}`,
        };
      });

    stacks.push({
      id: 'mobile',
      name: mobileProject.name || 'Mobile App (Flutter)',
      path: mobileProject.path || 'amserp-mobile',
      ecosystem: 'pub',
      autoUpdatable: true,
      items: mobileItems,
    });

    const flatItems = stacks.flatMap((s) => s.items);
    const newerReleaseItems = flatItems.filter((i) => i.outdated);
    const actionableItems = newerReleaseItems.filter((i) => i.autoUpdatable);
    const manualMigrationItems = newerReleaseItems.filter((i) => !i.autoUpdatable);
    const safeUpdateCount = actionableItems.filter((i) => i.status === 'patch' || i.status === 'minor').length;
    const majorUpdateCount = actionableItems.filter((i) => i.status === 'major').length;
    const upToDateCount = flatItems.filter((i) => i.status === 'up-to-date').length;

    const responsePayload = {
      checkedAt: new Date().toISOString(),
      manifestSource: manifest.source || 'snapshot',
      autoUpdateCapability: getAutoUpdateCapability(),
      summary: {
        totalChecked: flatItems.length,
        outdatedCount: actionableItems.length,
        actionableCount: actionableItems.length,
        safeUpdateCount,
        majorUpdateCount,
        autoUpdatableCount: actionableItems.length,
        manualMigrationCount: manualMigrationItems.length,
        rawNewerReleaseCount: newerReleaseItems.length,
        upToDateCount,
        compliantCount: upToDateCount + manualMigrationItems.length,
      },
      stacks,
      recentLogs,
    };
    global.__stackCheckCache = { ts: Date.now(), payload: responsePayload };

    return res.status(RESPONSE_CODES.OK).json(createSuccessResponse(responsePayload));
  } catch (exception) {
    logger.error(exception);
    return res
      .status(RESPONSE_CODES.INTERNAL_ERROR)
      .json(createErrorResp('StackCheckFailed', exception.message));
  }
};

exports.applyStackUpdates = async (req, res) => {
  global.__stackCheckCache = null;
  try {
    const password = req.body?.password;
    const mode = req.body?.mode === 'all' ? 'all' : 'safe';
    const allowedTargets = ['backend', 'rootCms', 'userCms', 'utlCms', 'mobile'];
    const rawTargets = Array.isArray(req.body?.targets) ? req.body.targets : allowedTargets;
    const validTargets = rawTargets.filter((t) => allowedTargets.includes(t));
    const targets = validTargets.length > 0 ? validTargets : allowedTargets;

    if (!password || typeof password !== 'string') {
      return res
        .status(RESPONSE_CODES.INVALID_REQUEST)
        .json(createErrorResp('PasswordRequired', 'Super Admin password is required before updating the system.'));
    }

    const user = await User.findOne({ id: req.user?.id, isActive: true, deletedDate: null })
      .select('id name email roles password')
      .exec();

    if (!user || !Array.isArray(user.roles) || !user.roles.includes('SUPER_ADMIN')) {
      return res
        .status(RESPONSE_CODES.UNAUTHOURIZED)
        .json(createErrorResp('Unauthorized', 'Only an active Super Admin can authorize system updates.'));
    }

    const passwordValid = await validatePassword(password, user.password);
    if (!passwordValid) {
      await writeAuditLog({
        action: 'AUTO_UPDATE',
        status: 'REJECTED_BAD_PASSWORD',
        mode,
        targets,
        triggeredById: user.id,
        triggeredByEmail: user.email,
        message: 'Incorrect Super Admin password provided.',
      });
      return res
        .status(RESPONSE_CODES.UNAUTHOURIZED)
        .json(createErrorResp('InvalidPassword', 'Incorrect Super Admin password. Auto-update cancelled.'));
    }

    const capability = getAutoUpdateCapability();

    if (capability.mode === 'github-workflow') {
      const ghToken = process.env.GITHUB_UPDATE_TOKEN;
      const dispatchUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}/dispatches`;
      const dispatchRes = await fetch(dispatchUrl, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${ghToken}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json',
          'User-Agent': 'AMSERP-Stack-Updater/1.0',
          'X-GitHub-Api-Version': '2022-11-28',
        },
        body: JSON.stringify({
          ref: GITHUB_BRANCH,
          inputs: {
            mode,
            targets: targets.join(','),
            triggered_by: user.email || user.id,
          },
        }),
      });

      if (!dispatchRes.ok) {
        const errBody = await dispatchRes.text();
        await writeAuditLog({
          action: 'AUTO_UPDATE',
          status: 'DISPATCH_FAILED',
          mode,
          targets,
          triggeredById: user.id,
          triggeredByEmail: user.email,
          message: `GitHub Actions dispatch failed (${dispatchRes.status}): ${errBody.slice(0, 200)}`,
        });
        return res
          .status(RESPONSE_CODES.INTERNAL_ERROR)
          .json(createErrorResp('WorkflowDispatchFailed', `GitHub Actions returned ${dispatchRes.status}: ${errBody.slice(0, 180)}`));
      }

      const workflowUrl = `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/actions/workflows/${WORKFLOW_FILE}`;
      await writeAuditLog({
        action: 'AUTO_UPDATE',
        status: 'DISPATCHED',
        mode,
        targets,
        triggeredById: user.id,
        triggeredByEmail: user.email,
        workflowUrl,
        message: `Password verified. Cloud auto-update (${mode}) workflow dispatched for ${targets.join(', ')}.`,
      });

      return res.status(RESPONSE_CODES.OK).json(
        createSuccessResponse({
          triggered: true,
          executionMode: 'github-workflow',
          mode,
          targets,
          workflowUrl,
          message:
            'Super Admin password verified. GitHub Actions auto-update workflow is now upgrading dependencies, verifying builds, and redeploying live services.',
        })
      );
    }

    if (capability.mode === 'local-shell') {
      const monoRoot = getMonorepoRoot();
      const targetDirMap = {
        backend: path.join(monoRoot, 'f12-sm', 'f12-sm'),
        rootCms: path.join(monoRoot, 'f12-sm-root-cms-sparkit', 'f12-sm-root-cms-sparkit'),
        userCms: path.join(monoRoot, 'f12-sm-user-cms-sparkit', 'f12-sm-user-cms-sparkit'),
        utlCms: path.join(monoRoot, 'f12-sm-utilities-cms-sparkit', 'f12-sm-utilities-cms-sparkit'),
      };

      const jobId = `upd_${Date.now()}`;
      await writeAuditLog({
        jobId,
        action: 'AUTO_UPDATE',
        status: 'RUNNING',
        mode,
        targets,
        triggeredById: user.id,
        triggeredByEmail: user.email,
        message: `Password verified. Started local/VPS update (${mode}) for ${targets.join(', ')}.`,
      });

      const targetDirs = targets
        .filter((t) => t !== 'mobile')
        .map((t) => targetDirMap[t])
        .filter((d) => d && fs.existsSync(d));
      const cmdArgs = mode === 'all' ? 'npx --yes npm-check-updates -u && npm install --legacy-peer-deps' : 'npm update --legacy-peer-deps';
      const commands = targetDirs.map((d) => `cd "${d}" && ${cmdArgs}`);
      if (targets.includes('mobile')) {
        const mobileDir = path.join(monoRoot, 'amserp-mobile');
        if (fs.existsSync(mobileDir)) {
          const pubUpgrade = mode === 'all' ? 'flutter pub upgrade --major-versions' : 'flutter pub upgrade';
          commands.push(`cd "${mobileDir}" && ${pubUpgrade} && flutter build apk --release`);
        }
      }
      const fullCmd = commands.join(' && ');

      const child = spawn(fullCmd, { shell: true, detached: true, stdio: 'ignore' });
      child.on('exit', async (code) => {
        await writeAuditLog({
          jobId,
          action: 'AUTO_UPDATE',
          status: code === 0 ? 'COMPLETED' : 'FAILED',
          mode,
          targets,
          triggeredById: user.id,
          triggeredByEmail: user.email,
          message: code === 0 ? 'Local/VPS package update completed.' : `Local/VPS update exited with code ${code}.`,
        });
      });
      child.unref();

      return res.status(RESPONSE_CODES.OK).json(
        createSuccessResponse({
          triggered: true,
          executionMode: 'local-shell',
          jobId,
          mode,
          targets,
          message: 'Super Admin password verified. Package update started on server; check audit log for completion.',
        })
      );
    }

    await writeAuditLog({
      action: 'AUTO_UPDATE',
      status: 'TOKEN_MISSING',
      mode,
      targets,
      triggeredById: user.id,
      triggeredByEmail: user.email,
      message: 'Password verified, but GITHUB_UPDATE_TOKEN is not configured in Vercel environment.',
    });

    return res.status(RESPONSE_CODES.INVALID_REQUEST).json(
      createErrorResp(
        'AutoUpdateTokenRequired',
        'Super Admin password verified, but cloud auto-update is not linked yet. Add GITHUB_UPDATE_TOKEN (GitHub PAT with Actions read/write) to Vercel amserp2-backend env vars to trigger automatic cloud updates.'
      )
    );
  } catch (exception) {
    logger.error(exception);
    return res
      .status(RESPONSE_CODES.INTERNAL_ERROR)
      .json(createErrorResp('AutoUpdateFailed', exception.message));
  }
};

exports.getWorkflowStatus = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const [rawLogs, githubRuns] = await Promise.all([
      getAuditLogsRaw(15),
      fetchGithubRunsAndEnrich(5, true),
    ]);
    const recentLogs = await reconcileAuditLogsWithRuns(rawLogs, githubRuns);

    return res.status(RESPONSE_CODES.OK).json(
      createSuccessResponse({
        recentLogs,
        githubRuns,
        capability: getAutoUpdateCapability(),
      })
    );
  } catch (exception) {
    logger.error(exception);
    return res
      .status(RESPONSE_CODES.INTERNAL_ERROR)
      .json(createErrorResp('StatusFetchFailed', exception.message));
  }
};
