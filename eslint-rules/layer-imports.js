import path from 'node:path'

const SRC = path.resolve(import.meta.dirname, '../src')

// Features que manejan archivos y necesitan infrastructure fuera de su carpeta api.
const FEATURES_WITH_INFRASTRUCTURE = ['export', 'archive']

const ALLOWED_LAYERS = {
  app: ['app', 'pages', 'features', 'domain', 'infrastructure', 'shared'],
  pages: ['pages', 'features', 'domain', 'shared'],
  features: ['features', 'infrastructure', 'domain', 'shared'],
  infrastructure: ['infrastructure', 'domain', 'shared'],
  domain: ['domain', 'shared'],
  shared: ['shared'],
}

// Librerías que hablan con el exterior: solo las conoce infrastructure.
const INFRASTRUCTURE_PACKAGES = ['@supabase/supabase-js', 'exceljs']

function locate(absolutePath) {
  const relative = path.relative(SRC, absolutePath).split(path.sep)
  if (relative[0] === '..' || path.isAbsolute(relative[0])) return null
  const [layer, ...rest] = relative
  if (!(layer in ALLOWED_LAYERS)) return null
  return { layer, rest }
}

function resolveImport(source, filename) {
  if (source.startsWith('@/')) return path.join(SRC, source.slice(2))
  if (source.startsWith('.')) return path.resolve(path.dirname(filename), source)
  return null
}

function canUseInfrastructure(from) {
  const [feature, folder] = from.rest
  return folder === 'api' || FEATURES_WITH_INFRASTRUCTURE.includes(feature)
}

function findProblem(from, to) {
  if (!ALLOWED_LAYERS[from.layer].includes(to.layer)) {
    return `"${from.layer}" no puede importar de "${to.layer}".`
  }
  if (from.layer === 'domain' && to.layer === 'shared' && to.rest[0] !== 'config') {
    return '"domain" solo puede importar "shared/config".'
  }
  if (from.layer === 'features' && to.layer === 'infrastructure' && !canUseInfrastructure(from)) {
    return 'Una feature usa "infrastructure" solo desde su carpeta "api".'
  }
  if (to.layer !== 'features') return null
  const sameFeature = from.layer === 'features' && from.rest[0] === to.rest[0]
  if (sameFeature) return null
  if (from.layer === 'features') return 'Una feature no puede importar otra feature.'
  const isIndex = to.rest.length === 1 || (to.rest.length === 2 && to.rest[1] === 'index')
  return isIndex ? null : 'Una feature se importa solo por su index.ts.'
}

function findPackageProblem(from, source) {
  const isRestricted = INFRASTRUCTURE_PACKAGES.includes(source)
  if (!isRestricted || from.layer === 'infrastructure') return null
  return `"${source}" solo se importa desde "infrastructure".`
}

export const layerImports = {
  meta: { type: 'problem', schema: [], messages: { forbidden: '{{reason}}' } },
  create(context) {
    const from = locate(context.filename)
    if (!from) return {}

    function check(node) {
      const source = node.source?.value
      if (typeof source !== 'string') return
      const resolved = resolveImport(source, context.filename)
      const to = resolved && locate(resolved)
      const reason = to ? findProblem(from, to) : findPackageProblem(from, source)
      if (reason) context.report({ node, messageId: 'forbidden', data: { reason } })
    }

    return {
      ImportDeclaration: check,
      ImportExpression: check,
      ExportNamedDeclaration: check,
      ExportAllDeclaration: check,
    }
  },
}
