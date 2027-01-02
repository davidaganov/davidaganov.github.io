import blinds from "./blinds"
import consumables from "./consumables"
import data from "./data/catalog"
import engine from "./engine"
import { localize } from "./i18n"
import jokers from "./jokers"
import meta from "./meta"
import poker from "./poker"
import rng from "./rng"
import type { DeckRuntime } from "./types"

export const createRules = (locale = "ru"): DeckRuntime => {
  const rules = {} as DeckRuntime
  data(rules)
  localize(rules, locale)
  for (const init of [rng, poker, blinds, jokers, consumables, meta, engine]) init(rules)
  return rules
}
