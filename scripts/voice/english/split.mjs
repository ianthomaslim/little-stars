/** The words of a planned sentence as they are read, in pieces: each with the space or the mark that follows it. */
export function split(entry) {
  const out = []
  let rest = entry.text.replace(/[“”"]/g, '').trim()
  for (const clause of entry.clauses) {
    for (const [from, to] of clause.cuts) {
      let end = 0
      for (const word of clause.words.slice(from, to)) end = rest.indexOf(word, end) + word.length
      while (end < rest.length && !/[\p{L}\d]/u.test(rest[end])) end++
      out.push(rest.slice(0, end))
      rest = rest.slice(end)
    }
  }
  return out
}
