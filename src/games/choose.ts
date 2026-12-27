/** Choosing what a question is about: nothing used already this round, and more of what she finds hard. */
import { isShaky, pickFor } from '../lib/adapt'
import { pickWeighted } from '../lib/random'
import { freshPool } from './phrases'
import type { GenContext } from './types'

export function choose<T>(
  ctx: GenContext,
  items: readonly T[],
  topicOf: (item: T) => string,
  keyOf: (item: T) => string,
): T {
  const weigh = (item: T) => ctx.weight(keyOf(item))
  const pool = freshPool(items, topicOf, ctx.used, ctx.last)
  if (ctx.again && !pool.some((item) => isShaky(weigh(item)))) {
    const once = items.filter((item) => isShaky(weigh(item)) && topicOf(item) !== ctx.last)
    if (once.length > 0) return pickWeighted(ctx.rng, once, weigh)
  }
  return pickFor(ctx.rng, pool, weigh, ctx.practice)
}

/** For a choice that is not the topic of the question, such as "bigger" or "smaller". */
export function chooseWay<T>(ctx: GenContext, items: readonly T[], keyOf: (item: T) => string): T {
  return pickFor(ctx.rng, items, (item) => ctx.weight(keyOf(item)), ctx.practice)
}
