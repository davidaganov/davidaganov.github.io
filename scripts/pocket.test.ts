import assert from "node:assert/strict"
import test from "node:test"
import art from "../app/utils/deck/art"
import { isBlockedInitials, sanitizeInitials, sanitizeSeed } from "../app/utils/deck/records"
import { createRules } from "../app/utils/deck/rules"
import ui from "../app/utils/deck/ui"

const { PocketRun, DATA } = createRules()

for (const [keys, score] of [
  [[], 52],
  [["j_joker"], 156],
  [["j_jolly", "j_duo"], 520],
  [["j_duo", "j_jolly"], 312],
  [["j_sly", "j_jolly"], 760]
]) {
  test("Pair of eights / " + keys.join(" + "), () => {
    const game = new PocketRun()
    game.startRun("b_red", 1, "TABLE")
    game.jokers = keys.map((forcedKey) => game.createJoker({ forcedKey, edition: null }))
    game.selectBlind("Small")
    game.hand = game.deck.filter((c) => c.rankId === 8).slice(0, 2)
    game.selectedIds = game.hand.map((c) => c.uid)
    assert.equal(game.playSelectedHand().handScore, score)
  })
}

test("All decks and stakes start immediately with a full deck", () => {
  assert.equal(Object.keys(DATA.JOKERS).length, 150)
  for (const deck of Object.keys(DATA.DECKS)) {
    for (let stake = 1; stake <= 8; stake++) {
      const game = new PocketRun()
      game.begin(deck, stake, "TABLE")
      assert.equal(game.state, "BLIND_SELECT")
      assert.equal(game.jokers.length, 0)
      const expectedSize = deck === "b_abandoned" ? 40 : 52
      assert.equal(game.deck.length, expectedSize)
      assert.equal(game.startingDeckSize, expectedSize)
      game.selectBlind("Small")
      for (let i = 0; i < 3; i++) {
        game.selectedIds = game.hand.slice(0, 5).map((c) => c.uid)
        if (game.discardsLeft) game.discardSelected()
        else game.playSelectedHand()
        if (game.state !== "PLAYING") break
        const cards = [...game.hand, ...game.drawPile, ...game.discardPile]
        assert.equal(cards.length, expectedSize)
        assert.equal(new Set(cards).size, expectedSize)
      }
    }
  }
})

test("Optional site bonuses apply modified cards, planets, tarots and jokers", () => {
  const bonuses = [
    {
      id: "projects",
      kind: "card",
      suit: "Spades",
      rankId: 14,
      enhancement: "m_glass",
      edition: "polychrome",
      seal: "Red",
      labelRu: "Aв™ ",
      labelEn: "Aв™ "
    },
    {
      id: "search",
      kind: "planet",
      key: "c_mercury",
      labelRu: "РњРµСЂРєСѓСЂРёР№",
      labelEn: "Mercury"
    },
    {
      id: "articles",
      kind: "tarot",
      key: "c_empress",
      labelRu: "РРјРїРµСЂР°С‚СЂРёС†Р°",
      labelEn: "The Empress"
    },
    { id: "feed", kind: "joker", key: "j_jolly", labelRu: "Р’РµСЃС‘Р»С‹Р№", labelEn: "Jolly Joker" }
  ]
  const game = new PocketRun()
  game.begin("b_red", 1, "BONUS", bonuses)
  assert.equal(game.deck.length, 53)
  const added = game.deck[game.deck.length - 1]
  assert.equal(added.enhancement, "m_glass")
  assert.equal(added.edition, "polychrome")
  assert.equal(added.seal, "Red")
  assert.equal(game.consumables.length, 2)
  assert.equal(game.consumables[0].key, "c_mercury")
  assert.equal(game.consumables[1].key, "c_empress")
  assert.equal(game.jokers.length, 1)
  assert.equal(game.jokers[0].key, "j_jolly")
})

test("Mini run reaches showdown and endless mode", () => {
  const g = new PocketRun()
  g.begin("b_checkered", 1, "MINI7")
  for (let i = 0; i < 9; i++) {
    g.selectBlind(["Small", "Big", "Boss"][i % 3])
    if (i === 8) assert.ok(g.currentBlind.boss.showdown)
    while (g.state === "PLAYING") {
      const hearts = g.hand.filter((c) => c.suit === "Hearts")
      const pick = hearts.length >= 5 ? hearts.slice(0, 5) : g.hand.slice(0, 5)
      g.selectedIds = pick.map((card) => card.uid)
      assert.ok(g.playSelectedHand().ok)
    }
    if (g.state === "GAME_OVER") break
    assert.equal(g.state, "CASH_OUT")
    g.collectCashOut()
    if (i < 8) g.exitShop()
  }
  if (g.state === "VICTORY") {
    g.continueEndless()
    assert.equal(g.state, "SHOP")
  }
})

test("Each joker can enter a round and score a hand", () => {
  for (const forcedKey of Object.keys(DATA.JOKERS)) {
    const game = new PocketRun()
    game.begin("b_red", 1, "TABLE")
    game.jokers = [game.createJoker({ forcedKey, edition: null })]
    game.selectBlind("Small")
    game.selectedIds = game.hand.slice(0, 5).map((c) => c.uid)
    const result = game.playSelectedHand()
    assert.ok(Number.isFinite(result.handScore), forcedKey)
  }
})

test("Replay preserves bonuses without carrying shop upgrades", () => {
  const bonuses = [
    { id: "feed", kind: "joker", key: "j_sly", labelRu: "РҐРёС‚СЂС‹Р№", labelEn: "Sly Joker" }
  ]
  const game = new PocketRun()
  game.begin("b_abandoned", 3, "TABLE", bonuses)
  game.deck[0].enhancement = "m_glass"
  game.deck.pop()
  game.replay()
  assert.equal(game.deck.length, 40)
  assert.equal(game.deck[0].enhancement, null)
  assert.equal(game.jokers.length, 1)
  assert.equal(game.jokers[0].key, "j_sly")
  assert.equal(game.stakeLevel, 3)
})

test("Score animation preserves Joker editions, repeated cards and multiplier order", () => {
  const game = new PocketRun()
  game.startRun("b_red", 1, "TABLE")
  game.jokers = [
    game.createJoker({ forcedKey: "j_jolly", edition: "foil" }),
    game.createJoker({ forcedKey: "j_duo", edition: "polychrome" })
  ]
  game.selectBlind("Small")
  game.hand = game.deck.filter((c) => c.rankId === 8).slice(0, 2)
  game.hand[0].seal = "Red"
  game.selectedIds = game.hand.map((c) => c.uid)
  const { handScore } = game.playSelectedHand()
  assert.deepEqual(
    game.steps.map(({ chips, mult, factor }) => [chips, mult, factor]),
    [
      [10, 2, 1],
      [18, 2, 1],
      [26, 2, 1],
      [34, 2, 1],
      [84, 2, 1],
      [84, 10, 1],
      [84, 20, 2],
      [84, 30, 1.5]
    ]
  )
  assert.equal(handScore, 2520)
})

test("Rule factories create independent tables without a global namespace", () => {
  const first = createRules()
  const second = createRules()
  assert.notEqual(first.DATA, second.DATA)
  assert.notEqual(first.PocketRun, second.PocketRun)
})

test("Arcade initials and seed sanitization with profanity filter", () => {
  assert.equal(sanitizeInitials("d1a!v99"), "DAV")
  assert.equal(sanitizeInitials("ace"), "ACE")
  assert.equal(sanitizeInitials("Р°Р±РІ"), "")
  assert.equal(sanitizeSeed("my-seed 1234567890"), "MY-SEED12345")
  for (const bad of ["XUY", "xuy", "HUI", "FUK", "ASS", "BLY", "SUK", "PID"]) {
    assert.equal(isBlockedInitials(bad), true, bad)
  }
  for (const ok of ["ACE", "DAV", "MAX", "PRO", "JO"]) {
    assert.equal(isBlockedInitials(ok), false, ok)
  }
})

function values(obj) {
  return typeof obj === "string" ? [obj] : Object.values(obj).flatMap(values)
}
const RU_ALLOW = /\b(?:Deck|[JQKAXD]|D6)\b/g

test("The game catalogues have matching keys and complete translations", () => {
  const ru = createRules("ru"),
    en = createRules("en")
  const keys = (obj) =>
    typeof obj === "string"
      ? true
      : Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, keys(v)]))
  for (const group of ["text", "cards"]) {
    assert.deepEqual(keys(ru[group]), keys(en[group]))
    const ruFlat = values(ru[group]).join(" ")
    const enFlat = values(en[group]).join(" ")
    assert.doesNotMatch(ruFlat.replace(RU_ALLOW, ""), /[a-z]/i)
    assert.doesNotMatch(enFlat, /[а-яё]/i)
  }
  for (const B of [ru, en]) {
    for (const [group, items] of Object.entries(B.DATA)) {
      if (["SUITS", "RANKS"].includes(group)) continue
      for (const item of Object.values(items)) {
        assert.ok(item.name?.trim(), item.key)
        if (
          [
            "JOKERS",
            "TAROTS",
            "PLANETS",
            "SPECTRALS",
            "VOUCHERS",
            "TAGS",
            "DECKS",
            "STAKES",
            "SEALS"
          ].includes(group) ||
          item.boss
        )
          assert.ok(item.desc?.trim(), item.key)
      }
    }
  }
})

for (const locale of ["ru", "en"]) {
  const foreign = locale === "ru" ? /[a-z]/i : /[а-яё]/i
  test(locale + " screen text, tooltips and accessible labels stay in one language", () => {
    const B = createRules(locale)
    art(B)
    const app = {},
      modal = {}
    const surface = {
      host: { dataset: {}, scrollTo() {} },
      addEventListener() {},
      getElementById(id) {
        return id === "app" ? app : modal
      }
    }
    const render = ui(B, surface, { status() {}, getBonuses: () => [] })
    const game = B.game
    function check() {
      render()
      const markup = app.innerHTML + modal.innerHTML
      const labels = Array.from(markup.matchAll(/(?:aria-label|title)="([^"]*)"/g), (m) => m[1])
      const text = [markup.replace(/<kbd>[^<]*<\/kbd>/g, "").replace(/<[^>]+>/g, ""), ...labels]
        .join(" ")
        .replace(/&(?:amp|lt|gt|quot);/g, "")
        .replace(/\bLANG\b/g, "")
        .trim()
      assert.ok(text, game.state)
      assert.doesNotMatch(text, /undefined|NaN|null/)
      assert.doesNotMatch(
        text.replace(RU_ALLOW, ""),
        foreign,
        game.state + " " + text.match(foreign)
      )
    }
    check()
    game.begin("b_red", 1, "LANG")
    check()
    game.selectBlind("Small")
    game.selectedIds = game.hand.slice(0, 3).map((c) => c.uid)
    Object.assign(game.hand[0], {
      seal: "Gold",
      edition: "foil",
      enhancement: "m_mult",
      debuffed: true
    })
    check()
    game.finishRound(true)
    check()
    game.collectCashOut()
    check()
    for (const booster of Object.keys(B.DATA.BOOSTERS)) {
      game.state = "PACK"
      game.activePack = B.Consumables.generatePackContents(booster, game)
      check()
    }
    for (const state of ["VICTORY", "GAME_OVER"]) {
      game.state = state
      check()
    }
  })
  test(locale + " live stats and score labels for every Joker", () => {
    const B = createRules(locale)
    for (const forcedKey of Object.keys(B.DATA.JOKERS)) {
      const g = new B.PocketRun()
      g.startRun("b_red", 1, "LOCALE")
      const joker = g.createJoker({ forcedKey, edition: "foil" })
      g.jokers = [joker]
      g.selectBlind("Small")
      const stats = B.Jokers.getJokerDisplayStats(joker, g)
      assert.doesNotMatch(stats.replace(RU_ALLOW, ""), foreign, forcedKey + " " + stats)
      g.selectedIds = g.hand.slice(0, 5).map((c) => c.uid)
      g.playSelectedHand()
      for (const step of g.steps)
        assert.doesNotMatch(step.label.replace(RU_ALLOW, ""), foreign, forcedKey + " " + step.label)
    }
  })
}

test("Revive restores current blind with +2 hands once per blind and resets on next blind", () => {
  const B = createRules("en")
  const g = new B.PocketRun()
  g.startRun("b_red", 1, "REVIVE1")
  g.selectBlind("Small")
  g.roundChips = 180
  g.handsLeft = 0
  g.finishRound(false)
  assert.equal(g.state, "GAME_OVER")
  assert.equal(g.revivedThisBlind, false)

  const first = g.reviveBlind()
  assert.equal(first.ok, true)
  assert.equal(g.state, "PLAYING")
  assert.equal(g.roundChips, 180)
  assert.equal(g.handsLeft, 2)
  assert.equal(g.revivedThisBlind, true)

  g.handsLeft = 0
  g.finishRound(false)
  assert.equal(g.state, "GAME_OVER")
  assert.equal(g.reviveBlind().ok, false)

  g.state = "PLAYING"
  g.roundChips = g.blindTarget
  g.finishRound(true)
  g.collectCashOut()
  g.exitShop()
  g.selectBlind("Big")
  assert.equal(g.revivedThisBlind, false)
  g.handsLeft = 0
  g.finishRound(false)
  assert.equal(g.reviveBlind().ok, true)
  assert.equal(g.handsLeft, 2)
})
