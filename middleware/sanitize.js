// middleware/sanitize.js
const xss = require("xss")

// Replace $ and . in keys (for body/params) and sanitize string values using xss.
// NOTE: we avoid reassigning req.query object to prevent "getter-only" errors.
const replaceKey = (key) => key.replace(/\$/g, "_").replace(/\./g, "_")

function sanitizeAndReplaceKeys(input) {
  if (input === null || input === undefined) return input
  if (Array.isArray(input)) return input.map((i) => sanitizeAndReplaceKeys(i))
  if (typeof input === "object") {
    const out = {}
    Object.keys(input).forEach((key) => {
      const safeKey = replaceKey(key)
      out[safeKey] = sanitizeAndReplaceKeys(input[key])
    })
    return out
  }
  if (typeof input === "string") {
    return xss(input)
  }
  return input
}

function sanitizeQueryValues(query) {
  // mutate values in-place (do NOT replace the whole req.query object)
  if (!query || typeof query !== "object") return
  Object.keys(query).forEach((k) => {
    const v = query[k]
    if (typeof v === "string") {
      query[k] = xss(v)
    } else if (Array.isArray(v)) {
      query[k] = v.map((item) => (typeof item === "string" ? xss(item) : item))
    } else if (typeof v === "object" && v !== null) {
      // shallow sanitize nested string values
      Object.keys(v).forEach((sub) => {
        if (typeof v[sub] === "string") v[sub] = xss(v[sub])
      })
    }
    // leave non-string types (numbers, booleans) unchanged
  })
}

const sanitizeMiddleware = (req, res, next) => {
  try {
    // sanitize body and params by replacing dangerous keys ($, .) and cleaning strings
    if (req.body) {
      req.body = sanitizeAndReplaceKeys(req.body)
    }
    if (req.params) {
      req.params = sanitizeAndReplaceKeys(req.params)
    }

    // sanitize query values in-place (do NOT replace req.query object)
    if (req.query) {
      sanitizeQueryValues(req.query)
    }
  } catch (err) {
    console.error("Sanitize middleware error:", err)
    // don't block request if sanitizer fails
  }
  next()
}

module.exports = sanitizeMiddleware
