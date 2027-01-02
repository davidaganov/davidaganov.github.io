import type { DeckRuntime } from "../types"

export default function data(B: DeckRuntime): void {
  B.DATA = {
    JOKERS: {
      j_joker: {
        key: "j_joker",
        order: 1,
        rarity: 1,
        cost: 2,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          mult: 4
        }
      },
      j_greedy_joker: {
        key: "j_greedy_joker",
        order: 2,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            s_mult: 3,
            suit: "Diamonds"
          }
        }
      },
      j_lusty_joker: {
        key: "j_lusty_joker",
        order: 3,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            s_mult: 3,
            suit: "Hearts"
          }
        }
      },
      j_wrathful_joker: {
        key: "j_wrathful_joker",
        order: 4,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            s_mult: 3,
            suit: "Spades"
          }
        }
      },
      j_gluttenous_joker: {
        key: "j_gluttenous_joker",
        order: 5,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            s_mult: 3,
            suit: "Clubs"
          }
        }
      },
      j_jolly: {
        key: "j_jolly",
        order: 6,
        rarity: 1,
        cost: 3,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_mult: 8,
          type: "Pair"
        }
      },
      j_zany: {
        key: "j_zany",
        order: 7,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_mult: 12,
          type: "Three of a Kind"
        }
      },
      j_mad: {
        key: "j_mad",
        order: 8,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_mult: 10,
          type: "Two Pair"
        }
      },
      j_crazy: {
        key: "j_crazy",
        order: 9,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_mult: 12,
          type: "Straight"
        }
      },
      j_droll: {
        key: "j_droll",
        order: 10,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_mult: 10,
          type: "Flush"
        }
      },
      j_sly: {
        key: "j_sly",
        order: 11,
        rarity: 1,
        cost: 3,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_chips: 50,
          type: "Pair"
        }
      },
      j_wily: {
        key: "j_wily",
        order: 12,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_chips: 100,
          type: "Three of a Kind"
        }
      },
      j_clever: {
        key: "j_clever",
        order: 13,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_chips: 80,
          type: "Two Pair"
        }
      },
      j_devious: {
        key: "j_devious",
        order: 14,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_chips: 100,
          type: "Straight"
        }
      },
      j_crafty: {
        key: "j_crafty",
        order: 15,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          t_chips: 80,
          type: "Flush"
        }
      },
      j_half: {
        key: "j_half",
        order: 16,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            mult: 20,
            size: 3
          }
        }
      },
      j_stencil: {
        key: "j_stencil",
        order: 17,
        rarity: 2,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_four_fingers: {
        key: "j_four_fingers",
        order: 18,
        rarity: 2,
        cost: 7,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_mime: {
        key: "j_mime",
        order: 19,
        rarity: 2,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_credit_card: {
        key: "j_credit_card",
        order: 20,
        rarity: 1,
        cost: 1,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 20
        }
      },
      j_ceremonial: {
        key: "j_ceremonial",
        order: 21,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          mult: 0
        }
      },
      j_banner: {
        key: "j_banner",
        order: 22,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 30
        }
      },
      j_mystic_summit: {
        key: "j_mystic_summit",
        order: 23,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            mult: 15,
            d_remaining: 0
          }
        }
      },
      j_marble: {
        key: "j_marble",
        order: 24,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_loyalty_card: {
        key: "j_loyalty_card",
        order: 25,
        rarity: 2,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            Xmult: 4,
            every: 5,
            remaining: "5 remaining"
          }
        }
      },
      j_8_ball: {
        key: "j_8_ball",
        order: 26,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 4
        }
      },
      j_misprint: {
        key: "j_misprint",
        order: 27,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            max: 23,
            min: 0
          }
        }
      },
      j_dusk: {
        key: "j_dusk",
        order: 28,
        rarity: 2,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_raised_fist: {
        key: "j_raised_fist",
        order: 29,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_chaos: {
        key: "j_chaos",
        order: 30,
        rarity: 1,
        cost: 4,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_fibonacci: {
        key: "j_fibonacci",
        order: 31,
        rarity: 2,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 8
        }
      },
      j_steel_joker: {
        key: "j_steel_joker",
        order: 32,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: "m_steel",
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.2
        }
      },
      j_scary_face: {
        key: "j_scary_face",
        order: 33,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 30
        }
      },
      j_abstract: {
        key: "j_abstract",
        order: 34,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_delayed_grat: {
        key: "j_delayed_grat",
        order: 35,
        rarity: 1,
        cost: 4,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_hack: {
        key: "j_hack",
        order: 36,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_pareidolia: {
        key: "j_pareidolia",
        order: 37,
        rarity: 2,
        cost: 5,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_gros_michel: {
        key: "j_gros_michel",
        order: 38,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: "gros_michel_extinct",
        yesPoolFlag: null,
        config: {
          extra: {
            odds: 6,
            mult: 15
          }
        }
      },
      j_even_steven: {
        key: "j_even_steven",
        order: 39,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 4
        }
      },
      j_odd_todd: {
        key: "j_odd_todd",
        order: 40,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 31
        }
      },
      j_scholar: {
        key: "j_scholar",
        order: 41,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            mult: 4,
            chips: 20
          }
        }
      },
      j_business: {
        key: "j_business",
        order: 42,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_supernova: {
        key: "j_supernova",
        order: 43,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_ride_the_bus: {
        key: "j_ride_the_bus",
        order: 44,
        rarity: 1,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_space: {
        key: "j_space",
        order: 45,
        rarity: 2,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 4
        }
      },
      j_egg: {
        key: "j_egg",
        order: 46,
        rarity: 1,
        cost: 4,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_burglar: {
        key: "j_burglar",
        order: 47,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_blackboard: {
        key: "j_blackboard",
        order: 48,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_runner: {
        key: "j_runner",
        order: 49,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            chips: 0,
            chip_mod: 15
          }
        }
      },
      j_ice_cream: {
        key: "j_ice_cream",
        order: 50,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            chips: 100,
            chip_mod: 5
          }
        }
      },
      j_dna: {
        key: "j_dna",
        order: 51,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_splash: {
        key: "j_splash",
        order: 52,
        rarity: 1,
        cost: 3,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_blue_joker: {
        key: "j_blue_joker",
        order: 53,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_sixth_sense: {
        key: "j_sixth_sense",
        order: 54,
        rarity: 2,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_constellation: {
        key: "j_constellation",
        order: 55,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.1,
          Xmult: 1
        }
      },
      j_hiker: {
        key: "j_hiker",
        order: 56,
        rarity: 2,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 5
        }
      },
      j_faceless: {
        key: "j_faceless",
        order: 57,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            dollars: 5,
            faces: 3
          }
        }
      },
      j_green_joker: {
        key: "j_green_joker",
        order: 58,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            hand_add: 1,
            discard_sub: 1
          }
        }
      },
      j_superposition: {
        key: "j_superposition",
        order: 59,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_todo_list: {
        key: "j_todo_list",
        order: 60,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            dollars: 4,
            poker_hand: "High Card"
          }
        }
      },
      j_cavendish: {
        key: "j_cavendish",
        order: 61,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: "gros_michel_extinct",
        config: {
          extra: {
            odds: 1000,
            Xmult: 3
          }
        }
      },
      j_card_sharp: {
        key: "j_card_sharp",
        order: 62,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            Xmult: 3
          }
        }
      },
      j_red_card: {
        key: "j_red_card",
        order: 63,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_madness: {
        key: "j_madness",
        order: 64,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.5
        }
      },
      j_square: {
        key: "j_square",
        order: 65,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            chips: 0,
            chip_mod: 4
          }
        }
      },
      j_seance: {
        key: "j_seance",
        order: 66,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            poker_hand: "Straight Flush"
          }
        }
      },
      j_riff_raff: {
        key: "j_riff_raff",
        order: 67,
        rarity: 1,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_vampire: {
        key: "j_vampire",
        order: 68,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.1,
          Xmult: 1
        }
      },
      j_shortcut: {
        key: "j_shortcut",
        order: 69,
        rarity: 2,
        cost: 7,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_hologram: {
        key: "j_hologram",
        order: 70,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.25,
          Xmult: 1
        }
      },
      j_vagabond: {
        key: "j_vagabond",
        order: 71,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 4
        }
      },
      j_baron: {
        key: "j_baron",
        order: 72,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1.5
        }
      },
      j_cloud_9: {
        key: "j_cloud_9",
        order: 73,
        rarity: 2,
        cost: 7,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_rocket: {
        key: "j_rocket",
        order: 74,
        rarity: 2,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            dollars: 1,
            increase: 2
          }
        }
      },
      j_obelisk: {
        key: "j_obelisk",
        order: 75,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.2,
          Xmult: 1
        }
      },
      j_midas_mask: {
        key: "j_midas_mask",
        order: 76,
        rarity: 2,
        cost: 7,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_luchador: {
        key: "j_luchador",
        order: 77,
        rarity: 2,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_photograph: {
        key: "j_photograph",
        order: 78,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_gift: {
        key: "j_gift",
        order: 79,
        rarity: 2,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_turtle_bean: {
        key: "j_turtle_bean",
        order: 80,
        rarity: 2,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            h_size: 5,
            h_mod: 1
          }
        }
      },
      j_erosion: {
        key: "j_erosion",
        order: 81,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 4
        }
      },
      j_reserved_parking: {
        key: "j_reserved_parking",
        order: 82,
        rarity: 1,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            odds: 2,
            dollars: 1
          }
        }
      },
      j_mail: {
        key: "j_mail",
        order: 83,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 5
        }
      },
      j_to_the_moon: {
        key: "j_to_the_moon",
        order: 84,
        rarity: 2,
        cost: 5,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_hallucination: {
        key: "j_hallucination",
        order: 85,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_fortune_teller: {
        key: "j_fortune_teller",
        order: 86,
        rarity: 1,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_juggler: {
        key: "j_juggler",
        order: 87,
        rarity: 1,
        cost: 4,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          h_size: 1
        }
      },
      j_drunkard: {
        key: "j_drunkard",
        order: 88,
        rarity: 1,
        cost: 4,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          d_size: 1
        }
      },
      j_stone: {
        key: "j_stone",
        order: 89,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: "m_stone",
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 25
        }
      },
      j_golden: {
        key: "j_golden",
        order: 90,
        rarity: 1,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 4
        }
      },
      j_lucky_cat: {
        key: "j_lucky_cat",
        order: 91,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: "m_lucky",
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          Xmult: 1,
          extra: 0.25
        }
      },
      j_baseball: {
        key: "j_baseball",
        order: 92,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1.5
        }
      },
      j_bull: {
        key: "j_bull",
        order: 93,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_diet_cola: {
        key: "j_diet_cola",
        order: 94,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_trading: {
        key: "j_trading",
        order: 95,
        rarity: 2,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_flash: {
        key: "j_flash",
        order: 96,
        rarity: 2,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2,
          mult: 0
        }
      },
      j_popcorn: {
        key: "j_popcorn",
        order: 97,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          mult: 20,
          extra: 4
        }
      },
      j_trousers: {
        key: "j_trousers",
        order: 98,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_ancient: {
        key: "j_ancient",
        order: 99,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1.5
        }
      },
      j_ramen: {
        key: "j_ramen",
        order: 100,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          Xmult: 2,
          extra: 0.01
        }
      },
      j_walkie_talkie: {
        key: "j_walkie_talkie",
        order: 101,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            chips: 10,
            mult: 4
          }
        }
      },
      j_selzer: {
        key: "j_selzer",
        order: 102,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 10
        }
      },
      j_castle: {
        key: "j_castle",
        order: 103,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            chips: 0,
            chip_mod: 3
          }
        }
      },
      j_smiley: {
        key: "j_smiley",
        order: 104,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 5
        }
      },
      j_campfire: {
        key: "j_campfire",
        order: 105,
        rarity: 3,
        cost: 9,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.25
        }
      },
      j_ticket: {
        key: "j_ticket",
        order: 106,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: "m_gold",
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 4
        }
      },
      j_mr_bones: {
        key: "j_mr_bones",
        order: 107,
        rarity: 2,
        cost: 5,
        blueprintCompat: false,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_acrobat: {
        key: "j_acrobat",
        order: 108,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_sock_and_buskin: {
        key: "j_sock_and_buskin",
        order: 109,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_swashbuckler: {
        key: "j_swashbuckler",
        order: 110,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          mult: 1
        }
      },
      j_troubadour: {
        key: "j_troubadour",
        order: 111,
        rarity: 2,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            h_size: 2,
            h_plays: -1
          }
        }
      },
      j_certificate: {
        key: "j_certificate",
        order: 112,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_smeared: {
        key: "j_smeared",
        order: 113,
        rarity: 2,
        cost: 7,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_throwback: {
        key: "j_throwback",
        order: 114,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.25
        }
      },
      j_hanging_chad: {
        key: "j_hanging_chad",
        order: 115,
        rarity: 1,
        cost: 4,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_rough_gem: {
        key: "j_rough_gem",
        order: 116,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_bloodstone: {
        key: "j_bloodstone",
        order: 117,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            odds: 2,
            Xmult: 1.5
          }
        }
      },
      j_arrowhead: {
        key: "j_arrowhead",
        order: 118,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 50
        }
      },
      j_onyx_agate: {
        key: "j_onyx_agate",
        order: 119,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 7
        }
      },
      j_glass: {
        key: "j_glass",
        order: 120,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: "m_glass",
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.75,
          Xmult: 1
        }
      },
      j_ring_master: {
        key: "j_ring_master",
        order: 121,
        rarity: 2,
        cost: 5,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_flower_pot: {
        key: "j_flower_pot",
        order: 122,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_blueprint: {
        key: "j_blueprint",
        order: 123,
        rarity: 3,
        cost: 10,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_wee: {
        key: "j_wee",
        order: 124,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: false,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            chips: 0,
            chip_mod: 8
          }
        }
      },
      j_merry_andy: {
        key: "j_merry_andy",
        order: 125,
        rarity: 2,
        cost: 7,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          d_size: 3,
          h_size: -1
        }
      },
      j_oops: {
        key: "j_oops",
        order: 126,
        rarity: 2,
        cost: 4,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_idol: {
        key: "j_idol",
        order: 127,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_seeing_double: {
        key: "j_seeing_double",
        order: 128,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_matador: {
        key: "j_matador",
        order: 129,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 8
        }
      },
      j_hit_the_road: {
        key: "j_hit_the_road",
        order: 130,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 0.5
        }
      },
      j_duo: {
        key: "j_duo",
        order: 131,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          Xmult: 2,
          type: "Pair"
        }
      },
      j_trio: {
        key: "j_trio",
        order: 132,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          Xmult: 3,
          type: "Three of a Kind"
        }
      },
      j_family: {
        key: "j_family",
        order: 133,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          Xmult: 4,
          type: "Four of a Kind"
        }
      },
      j_order: {
        key: "j_order",
        order: 134,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          Xmult: 3,
          type: "Straight"
        }
      },
      j_tribe: {
        key: "j_tribe",
        order: 135,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          Xmult: 2,
          type: "Flush"
        }
      },
      j_stuntman: {
        key: "j_stuntman",
        order: 136,
        rarity: 3,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            h_size: 2,
            chip_mod: 250
          }
        }
      },
      j_invisible: {
        key: "j_invisible",
        order: 137,
        rarity: 3,
        cost: 8,
        blueprintCompat: false,
        eternalCompat: false,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_brainstorm: {
        key: "j_brainstorm",
        order: 138,
        rarity: 3,
        cost: 10,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_satellite: {
        key: "j_satellite",
        order: 139,
        rarity: 2,
        cost: 6,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_shoot_the_moon: {
        key: "j_shoot_the_moon",
        order: 140,
        rarity: 1,
        cost: 5,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 13
        }
      },
      j_drivers_license: {
        key: "j_drivers_license",
        order: 141,
        rarity: 3,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 3
        }
      },
      j_cartomancer: {
        key: "j_cartomancer",
        order: 142,
        rarity: 2,
        cost: 6,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_astronomer: {
        key: "j_astronomer",
        order: 143,
        rarity: 2,
        cost: 8,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_burnt: {
        key: "j_burnt",
        order: 144,
        rarity: 3,
        cost: 8,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          h_size: 0,
          extra: 4
        }
      },
      j_bootstraps: {
        key: "j_bootstraps",
        order: 145,
        rarity: 2,
        cost: 7,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            mult: 2,
            dollars: 5
          }
        }
      },
      j_caino: {
        key: "j_caino",
        order: 146,
        rarity: 4,
        cost: 20,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 1
        }
      },
      j_triboulet: {
        key: "j_triboulet",
        order: 147,
        rarity: 4,
        cost: 20,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: 2
        }
      },
      j_yorick: {
        key: "j_yorick",
        order: 148,
        rarity: 4,
        cost: 20,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {
          extra: {
            xmult: 1,
            discards: 23
          }
        }
      },
      j_chicot: {
        key: "j_chicot",
        order: 149,
        rarity: 4,
        cost: 20,
        blueprintCompat: false,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      },
      j_perkeo: {
        key: "j_perkeo",
        order: 150,
        rarity: 4,
        cost: 20,
        blueprintCompat: true,
        eternalCompat: true,
        perishableCompat: true,
        enhancementGate: null,
        noPoolFlag: null,
        yesPoolFlag: null,
        config: {}
      }
    },
    TAROTS: {
      c_fool: {
        key: "c_fool",
        order: 1,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_magician: {
        key: "c_magician",
        order: 2,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_lucky",
          max_highlighted: 2
        }
      },
      c_high_priestess: {
        key: "c_high_priestess",
        order: 3,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          planets: 2
        }
      },
      c_empress: {
        key: "c_empress",
        order: 4,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_mult",
          max_highlighted: 2
        }
      },
      c_emperor: {
        key: "c_emperor",
        order: 5,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          tarots: 2
        }
      },
      c_heirophant: {
        key: "c_heirophant",
        order: 6,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_bonus",
          max_highlighted: 2
        }
      },
      c_lovers: {
        key: "c_lovers",
        order: 7,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_wild",
          max_highlighted: 1
        }
      },
      c_chariot: {
        key: "c_chariot",
        order: 8,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_steel",
          max_highlighted: 1
        }
      },
      c_justice: {
        key: "c_justice",
        order: 9,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_glass",
          max_highlighted: 1
        }
      },
      c_hermit: {
        key: "c_hermit",
        order: 10,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 20
        }
      },
      c_wheel_of_fortune: {
        key: "c_wheel_of_fortune",
        order: 11,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 4
        }
      },
      c_strength: {
        key: "c_strength",
        order: 12,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "up_rank",
          max_highlighted: 2
        }
      },
      c_hanged_man: {
        key: "c_hanged_man",
        order: 13,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          remove_card: true,
          max_highlighted: 2
        }
      },
      c_death: {
        key: "c_death",
        order: 14,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "card",
          max_highlighted: 2,
          min_highlighted: 2
        }
      },
      c_temperance: {
        key: "c_temperance",
        order: 15,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 50
        }
      },
      c_devil: {
        key: "c_devil",
        order: 16,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_gold",
          max_highlighted: 1
        }
      },
      c_tower: {
        key: "c_tower",
        order: 17,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          mod_conv: "m_stone",
          max_highlighted: 1
        }
      },
      c_star: {
        key: "c_star",
        order: 18,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          suit_conv: "Diamonds",
          max_highlighted: 3
        }
      },
      c_moon: {
        key: "c_moon",
        order: 19,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          suit_conv: "Clubs",
          max_highlighted: 3
        }
      },
      c_sun: {
        key: "c_sun",
        order: 20,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          suit_conv: "Hearts",
          max_highlighted: 3
        }
      },
      c_judgement: {
        key: "c_judgement",
        order: 21,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_world: {
        key: "c_world",
        order: 22,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          suit_conv: "Spades",
          max_highlighted: 3
        }
      }
    },
    PLANETS: {
      c_mercury: {
        key: "c_mercury",
        order: 1,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Pair"
        }
      },
      c_venus: {
        key: "c_venus",
        order: 2,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Three of a Kind"
        }
      },
      c_earth: {
        key: "c_earth",
        order: 3,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Full House"
        }
      },
      c_mars: {
        key: "c_mars",
        order: 4,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Four of a Kind"
        }
      },
      c_jupiter: {
        key: "c_jupiter",
        order: 5,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Flush"
        }
      },
      c_saturn: {
        key: "c_saturn",
        order: 6,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Straight"
        }
      },
      c_uranus: {
        key: "c_uranus",
        order: 7,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Two Pair"
        }
      },
      c_neptune: {
        key: "c_neptune",
        order: 8,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Straight Flush"
        }
      },
      c_pluto: {
        key: "c_pluto",
        order: 9,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "High Card"
        }
      },
      c_planet_x: {
        key: "c_planet_x",
        order: 10,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Five of a Kind",
          softlock: true
        }
      },
      c_ceres: {
        key: "c_ceres",
        order: 11,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Flush House",
          softlock: true
        }
      },
      c_eris: {
        key: "c_eris",
        order: 12,
        cost: 3,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_type: "Flush Five",
          softlock: true
        }
      }
    },
    SPECTRALS: {
      c_familiar: {
        key: "c_familiar",
        order: 1,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          remove_card: true,
          extra: 3
        }
      },
      c_grim: {
        key: "c_grim",
        order: 2,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          remove_card: true,
          extra: 2
        }
      },
      c_incantation: {
        key: "c_incantation",
        order: 3,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          remove_card: true,
          extra: 4
        }
      },
      c_talisman: {
        key: "c_talisman",
        order: 4,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: "Gold",
          max_highlighted: 1
        }
      },
      c_aura: {
        key: "c_aura",
        order: 5,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_wraith: {
        key: "c_wraith",
        order: 6,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_sigil: {
        key: "c_sigil",
        order: 7,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_ouija: {
        key: "c_ouija",
        order: 8,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_ectoplasm: {
        key: "c_ectoplasm",
        order: 9,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_immolate: {
        key: "c_immolate",
        order: 10,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          remove_card: true,
          extra: {
            destroy: 5,
            dollars: 20
          }
        }
      },
      c_ankh: {
        key: "c_ankh",
        order: 11,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 2
        }
      },
      c_deja_vu: {
        key: "c_deja_vu",
        order: 12,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: "Red",
          max_highlighted: 1
        }
      },
      c_hex: {
        key: "c_hex",
        order: 13,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 2
        }
      },
      c_trance: {
        key: "c_trance",
        order: 14,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: "Blue",
          max_highlighted: 1
        }
      },
      c_medium: {
        key: "c_medium",
        order: 15,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: "Purple",
          max_highlighted: 1
        }
      },
      c_cryptid: {
        key: "c_cryptid",
        order: 16,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 2,
          max_highlighted: 1
        }
      },
      c_soul: {
        key: "c_soul",
        order: 17,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      c_black_hole: {
        key: "c_black_hole",
        order: 18,
        cost: 4,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      }
    },
    VOUCHERS: {
      v_overstock_norm: {
        key: "v_overstock_norm",
        order: 1,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      v_clearance_sale: {
        key: "v_clearance_sale",
        order: 3,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 25
        }
      },
      v_hone: {
        key: "v_hone",
        order: 5,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 2
        }
      },
      v_reroll_surplus: {
        key: "v_reroll_surplus",
        order: 7,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 2
        }
      },
      v_crystal_ball: {
        key: "v_crystal_ball",
        order: 9,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 3
        }
      },
      v_telescope: {
        key: "v_telescope",
        order: 11,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 3
        }
      },
      v_grabber: {
        key: "v_grabber",
        order: 13,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 1
        }
      },
      v_wasteful: {
        key: "v_wasteful",
        order: 15,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 1
        }
      },
      v_tarot_merchant: {
        key: "v_tarot_merchant",
        order: 17,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 9.6,
          extra_disp: 2,
          _arr: [4]
        }
      },
      v_planet_merchant: {
        key: "v_planet_merchant",
        order: 19,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 9.6,
          extra_disp: 2,
          _arr: [4]
        }
      },
      v_seed_money: {
        key: "v_seed_money",
        order: 21,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 50
        }
      },
      v_blank: {
        key: "v_blank",
        order: 23,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 5
        }
      },
      v_magic_trick: {
        key: "v_magic_trick",
        order: 25,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 4
        }
      },
      v_hieroglyph: {
        key: "v_hieroglyph",
        order: 27,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 1
        }
      },
      v_directors_cut: {
        key: "v_directors_cut",
        order: 29,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 10
        }
      },
      v_paint_brush: {
        key: "v_paint_brush",
        order: 31,
        cost: 10,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra: 1
        }
      },
      v_overstock_plus: {
        key: "v_overstock_plus",
        order: 2,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_overstock_norm"],
        config: {}
      },
      v_liquidation: {
        key: "v_liquidation",
        order: 4,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_clearance_sale"],
        config: {
          extra: 50
        }
      },
      v_glow_up: {
        key: "v_glow_up",
        order: 6,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_hone"],
        config: {
          extra: 4
        }
      },
      v_reroll_glut: {
        key: "v_reroll_glut",
        order: 8,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_reroll_surplus"],
        config: {
          extra: 2
        }
      },
      v_omen_globe: {
        key: "v_omen_globe",
        order: 10,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_crystal_ball"],
        config: {
          extra: 4
        }
      },
      v_observatory: {
        key: "v_observatory",
        order: 12,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_telescope"],
        config: {
          extra: 1.5
        }
      },
      v_nacho_tong: {
        key: "v_nacho_tong",
        order: 14,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_grabber"],
        config: {
          extra: 1
        }
      },
      v_recyclomancy: {
        key: "v_recyclomancy",
        order: 16,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_wasteful"],
        config: {
          extra: 1
        }
      },
      v_tarot_tycoon: {
        key: "v_tarot_tycoon",
        order: 18,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_tarot_merchant"],
        config: {
          extra: 32,
          extra_disp: 4,
          _arr: [4]
        }
      },
      v_planet_tycoon: {
        key: "v_planet_tycoon",
        order: 20,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_planet_merchant"],
        config: {
          extra: 32,
          extra_disp: 4,
          _arr: [4]
        }
      },
      v_money_tree: {
        key: "v_money_tree",
        order: 22,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_seed_money"],
        config: {
          extra: 100
        }
      },
      v_antimatter: {
        key: "v_antimatter",
        order: 24,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_blank"],
        config: {
          extra: 15
        }
      },
      v_illusion: {
        key: "v_illusion",
        order: 26,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_magic_trick"],
        config: {
          extra: 4
        }
      },
      v_petroglyph: {
        key: "v_petroglyph",
        order: 28,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_hieroglyph"],
        config: {
          extra: 1
        }
      },
      v_retcon: {
        key: "v_retcon",
        order: 30,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_directors_cut"],
        config: {
          extra: 10
        }
      },
      v_palette: {
        key: "v_palette",
        order: 32,
        cost: 10,
        weight: 1,
        kind: null,
        requires: ["v_paint_brush"],
        config: {
          extra: 1
        }
      }
    },
    BOOSTERS: {
      p_arcana_normal_1: {
        key: "p_arcana_normal_1",
        order: 1,
        cost: 4,
        weight: 1,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_arcana_normal_2: {
        key: "p_arcana_normal_2",
        order: 2,
        cost: 4,
        weight: 1,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_arcana_normal_3: {
        key: "p_arcana_normal_3",
        order: 3,
        cost: 4,
        weight: 1,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_arcana_normal_4: {
        key: "p_arcana_normal_4",
        order: 4,
        cost: 4,
        weight: 1,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_arcana_jumbo_1: {
        key: "p_arcana_jumbo_1",
        order: 5,
        cost: 6,
        weight: 1,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 5,
          choose: 1
        }
      },
      p_arcana_jumbo_2: {
        key: "p_arcana_jumbo_2",
        order: 6,
        cost: 6,
        weight: 1,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 5,
          choose: 1
        }
      },
      p_arcana_mega_1: {
        key: "p_arcana_mega_1",
        order: 7,
        cost: 8,
        weight: 0.25,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 5,
          choose: 2
        }
      },
      p_arcana_mega_2: {
        key: "p_arcana_mega_2",
        order: 8,
        cost: 8,
        weight: 0.25,
        kind: "Arcana",
        requires: null,
        config: {
          extra: 5,
          choose: 2
        }
      },
      p_celestial_normal_1: {
        key: "p_celestial_normal_1",
        order: 9,
        cost: 4,
        weight: 1,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_celestial_normal_2: {
        key: "p_celestial_normal_2",
        order: 10,
        cost: 4,
        weight: 1,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_celestial_normal_3: {
        key: "p_celestial_normal_3",
        order: 11,
        cost: 4,
        weight: 1,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_celestial_normal_4: {
        key: "p_celestial_normal_4",
        order: 12,
        cost: 4,
        weight: 1,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_celestial_jumbo_1: {
        key: "p_celestial_jumbo_1",
        order: 13,
        cost: 6,
        weight: 1,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 5,
          choose: 1
        }
      },
      p_celestial_jumbo_2: {
        key: "p_celestial_jumbo_2",
        order: 14,
        cost: 6,
        weight: 1,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 5,
          choose: 1
        }
      },
      p_celestial_mega_1: {
        key: "p_celestial_mega_1",
        order: 15,
        cost: 8,
        weight: 0.25,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 5,
          choose: 2
        }
      },
      p_celestial_mega_2: {
        key: "p_celestial_mega_2",
        order: 16,
        cost: 8,
        weight: 0.25,
        kind: "Celestial",
        requires: null,
        config: {
          extra: 5,
          choose: 2
        }
      },
      p_spectral_normal_1: {
        key: "p_spectral_normal_1",
        order: 29,
        cost: 4,
        weight: 0.3,
        kind: "Spectral",
        requires: null,
        config: {
          extra: 2,
          choose: 1
        }
      },
      p_spectral_normal_2: {
        key: "p_spectral_normal_2",
        order: 30,
        cost: 4,
        weight: 0.3,
        kind: "Spectral",
        requires: null,
        config: {
          extra: 2,
          choose: 1
        }
      },
      p_spectral_jumbo_1: {
        key: "p_spectral_jumbo_1",
        order: 31,
        cost: 6,
        weight: 0.3,
        kind: "Spectral",
        requires: null,
        config: {
          extra: 4,
          choose: 1
        }
      },
      p_spectral_mega_1: {
        key: "p_spectral_mega_1",
        order: 32,
        cost: 8,
        weight: 0.07,
        kind: "Spectral",
        requires: null,
        config: {
          extra: 4,
          choose: 2
        }
      },
      p_standard_normal_1: {
        key: "p_standard_normal_1",
        order: 17,
        cost: 4,
        weight: 1,
        kind: "Standard",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_standard_normal_2: {
        key: "p_standard_normal_2",
        order: 18,
        cost: 4,
        weight: 1,
        kind: "Standard",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_standard_normal_3: {
        key: "p_standard_normal_3",
        order: 19,
        cost: 4,
        weight: 1,
        kind: "Standard",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_standard_normal_4: {
        key: "p_standard_normal_4",
        order: 20,
        cost: 4,
        weight: 1,
        kind: "Standard",
        requires: null,
        config: {
          extra: 3,
          choose: 1
        }
      },
      p_standard_jumbo_1: {
        key: "p_standard_jumbo_1",
        order: 21,
        cost: 6,
        weight: 1,
        kind: "Standard",
        requires: null,
        config: {
          extra: 5,
          choose: 1
        }
      },
      p_standard_jumbo_2: {
        key: "p_standard_jumbo_2",
        order: 22,
        cost: 6,
        weight: 1,
        kind: "Standard",
        requires: null,
        config: {
          extra: 5,
          choose: 1
        }
      },
      p_standard_mega_1: {
        key: "p_standard_mega_1",
        order: 23,
        cost: 8,
        weight: 0.25,
        kind: "Standard",
        requires: null,
        config: {
          extra: 5,
          choose: 2
        }
      },
      p_standard_mega_2: {
        key: "p_standard_mega_2",
        order: 24,
        cost: 8,
        weight: 0.25,
        kind: "Standard",
        requires: null,
        config: {
          extra: 5,
          choose: 2
        }
      },
      p_buffoon_normal_1: {
        key: "p_buffoon_normal_1",
        order: 25,
        cost: 4,
        weight: 0.6,
        kind: "Buffoon",
        requires: null,
        config: {
          extra: 2,
          choose: 1
        }
      },
      p_buffoon_normal_2: {
        key: "p_buffoon_normal_2",
        order: 26,
        cost: 4,
        weight: 0.6,
        kind: "Buffoon",
        requires: null,
        config: {
          extra: 2,
          choose: 1
        }
      },
      p_buffoon_jumbo_1: {
        key: "p_buffoon_jumbo_1",
        order: 27,
        cost: 6,
        weight: 0.6,
        kind: "Buffoon",
        requires: null,
        config: {
          extra: 4,
          choose: 1
        }
      },
      p_buffoon_mega_1: {
        key: "p_buffoon_mega_1",
        order: 28,
        cost: 8,
        weight: 0.15,
        kind: "Buffoon",
        requires: null,
        config: {
          extra: 4,
          choose: 2
        }
      }
    },
    DECKS: {
      b_red: {
        key: "b_red",
        order: 1,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          discards: 1
        }
      },
      b_blue: {
        key: "b_blue",
        order: 2,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hands: 1
        }
      },
      b_yellow: {
        key: "b_yellow",
        order: 3,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          dollars: 10
        }
      },
      b_green: {
        key: "b_green",
        order: 4,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          extra_hand_bonus: 2,
          extra_discard_bonus: 1,
          no_interest: true
        }
      },
      b_black: {
        key: "b_black",
        order: 5,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hands: -1,
          joker_slot: 1
        }
      },
      b_magic: {
        key: "b_magic",
        order: 6,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          voucher: "v_crystal_ball",
          consumables: ["c_fool", "c_fool"]
        }
      },
      b_nebula: {
        key: "b_nebula",
        order: 7,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          voucher: "v_telescope",
          consumable_slot: -1
        }
      },
      b_ghost: {
        key: "b_ghost",
        order: 8,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          spectral_rate: 2,
          consumables: ["c_hex"]
        }
      },
      b_abandoned: {
        key: "b_abandoned",
        order: 9,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          remove_faces: true
        }
      },
      b_checkered: {
        key: "b_checkered",
        order: 10,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      b_zodiac: {
        key: "b_zodiac",
        order: 11,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          vouchers: ["v_tarot_merchant", "v_planet_merchant", "v_overstock_norm"]
        }
      },
      b_painted: {
        key: "b_painted",
        order: 12,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          hand_size: 2,
          joker_slot: -1
        }
      },
      b_anaglyph: {
        key: "b_anaglyph",
        order: 13,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {}
      },
      b_plasma: {
        key: "b_plasma",
        order: 14,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          ante_scaling: 2
        }
      },
      b_erratic: {
        key: "b_erratic",
        order: 15,
        cost: 0,
        weight: 1,
        kind: null,
        requires: null,
        config: {
          randomize_rank_suit: true
        }
      }
    },
    BLINDS: {
      bl_small: {
        key: "bl_small",
        order: 1,
        mult: 1,
        dollars: 3,
        debuff: {},
        boss: null
      },
      bl_big: {
        key: "bl_big",
        order: 2,
        mult: 1.5,
        dollars: 4,
        debuff: {},
        boss: null
      },
      bl_ox: {
        key: "bl_ox",
        order: 4,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 6,
          max: 10
        }
      },
      bl_hook: {
        key: "bl_hook",
        order: 3,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_mouth: {
        key: "bl_mouth",
        order: 17,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_fish: {
        key: "bl_fish",
        order: 10,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_club: {
        key: "bl_club",
        order: 9,
        mult: 2,
        dollars: 5,
        debuff: {
          suit: "Clubs"
        },
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_manacle: {
        key: "bl_manacle",
        order: 15,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_tooth: {
        key: "bl_tooth",
        order: 23,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 3,
          max: 10
        }
      },
      bl_wall: {
        key: "bl_wall",
        order: 6,
        mult: 4,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_house: {
        key: "bl_house",
        order: 5,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_mark: {
        key: "bl_mark",
        order: 25,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_final_bell: {
        key: "bl_final_bell",
        order: 30,
        mult: 2,
        dollars: 8,
        debuff: {},
        boss: {
          showdown: true,
          min: 10,
          max: 10
        }
      },
      bl_wheel: {
        key: "bl_wheel",
        order: 7,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_arm: {
        key: "bl_arm",
        order: 8,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_psychic: {
        key: "bl_psychic",
        order: 11,
        mult: 2,
        dollars: 5,
        debuff: {
          h_size_ge: 5
        },
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_goad: {
        key: "bl_goad",
        order: 12,
        mult: 2,
        dollars: 5,
        debuff: {
          suit: "Spades"
        },
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_water: {
        key: "bl_water",
        order: 13,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_eye: {
        key: "bl_eye",
        order: 16,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 3,
          max: 10
        }
      },
      bl_plant: {
        key: "bl_plant",
        order: 18,
        mult: 2,
        dollars: 5,
        debuff: {
          is_face: "face"
        },
        boss: {
          min: 4,
          max: 10
        }
      },
      bl_needle: {
        key: "bl_needle",
        order: 21,
        mult: 1,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_head: {
        key: "bl_head",
        order: 22,
        mult: 2,
        dollars: 5,
        debuff: {
          suit: "Hearts"
        },
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_final_leaf: {
        key: "bl_final_leaf",
        order: 27,
        mult: 2,
        dollars: 8,
        debuff: {},
        boss: {
          showdown: true,
          min: 10,
          max: 10
        }
      },
      bl_final_vessel: {
        key: "bl_final_vessel",
        order: 28,
        mult: 6,
        dollars: 8,
        debuff: {},
        boss: {
          showdown: true,
          min: 10,
          max: 10
        }
      },
      bl_window: {
        key: "bl_window",
        order: 14,
        mult: 2,
        dollars: 5,
        debuff: {
          suit: "Diamonds"
        },
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_serpent: {
        key: "bl_serpent",
        order: 19,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 5,
          max: 10
        }
      },
      bl_pillar: {
        key: "bl_pillar",
        order: 20,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 1,
          max: 10
        }
      },
      bl_flint: {
        key: "bl_flint",
        order: 24,
        mult: 2,
        dollars: 5,
        debuff: {},
        boss: {
          min: 2,
          max: 10
        }
      },
      bl_final_acorn: {
        key: "bl_final_acorn",
        order: 26,
        mult: 2,
        dollars: 8,
        debuff: {},
        boss: {
          showdown: true,
          min: 10,
          max: 10
        }
      },
      bl_final_heart: {
        key: "bl_final_heart",
        order: 29,
        mult: 2,
        dollars: 8,
        debuff: {},
        boss: {
          showdown: true,
          min: 10,
          max: 10
        }
      }
    },
    TAGS: {
      tag_uncommon: {
        key: "tag_uncommon",
        order: 1,
        minAnte: 1,
        config: {
          type: "store_joker_create"
        }
      },
      tag_rare: {
        key: "tag_rare",
        order: 2,
        minAnte: 1,
        config: {
          type: "store_joker_create",
          odds: 3
        }
      },
      tag_negative: {
        key: "tag_negative",
        order: 3,
        minAnte: 2,
        config: {
          type: "store_joker_modify",
          edition: "negative",
          odds: 5
        }
      },
      tag_foil: {
        key: "tag_foil",
        order: 4,
        minAnte: 1,
        config: {
          type: "store_joker_modify",
          edition: "foil",
          odds: 2
        }
      },
      tag_holo: {
        key: "tag_holo",
        order: 5,
        minAnte: 1,
        config: {
          type: "store_joker_modify",
          edition: "holo",
          odds: 3
        }
      },
      tag_polychrome: {
        key: "tag_polychrome",
        order: 6,
        minAnte: 1,
        config: {
          type: "store_joker_modify",
          edition: "polychrome",
          odds: 4
        }
      },
      tag_investment: {
        key: "tag_investment",
        order: 7,
        minAnte: 1,
        config: {
          type: "eval",
          dollars: 25
        }
      },
      tag_voucher: {
        key: "tag_voucher",
        order: 8,
        minAnte: 1,
        config: {
          type: "voucher_add"
        }
      },
      tag_boss: {
        key: "tag_boss",
        order: 9,
        minAnte: 1,
        config: {
          type: "new_blind_choice"
        }
      },
      tag_standard: {
        key: "tag_standard",
        order: 10,
        minAnte: 2,
        config: {
          type: "new_blind_choice"
        }
      },
      tag_charm: {
        key: "tag_charm",
        order: 11,
        minAnte: 1,
        config: {
          type: "new_blind_choice"
        }
      },
      tag_meteor: {
        key: "tag_meteor",
        order: 12,
        minAnte: 2,
        config: {
          type: "new_blind_choice"
        }
      },
      tag_buffoon: {
        key: "tag_buffoon",
        order: 13,
        minAnte: 2,
        config: {
          type: "new_blind_choice"
        }
      },
      tag_handy: {
        key: "tag_handy",
        order: 14,
        minAnte: 2,
        config: {
          type: "immediate",
          dollars_per_hand: 1
        }
      },
      tag_garbage: {
        key: "tag_garbage",
        order: 15,
        minAnte: 2,
        config: {
          type: "immediate",
          dollars_per_discard: 1
        }
      },
      tag_ethereal: {
        key: "tag_ethereal",
        order: 16,
        minAnte: 2,
        config: {
          type: "new_blind_choice"
        }
      },
      tag_coupon: {
        key: "tag_coupon",
        order: 17,
        minAnte: 1,
        config: {
          type: "shop_final_pass"
        }
      },
      tag_double: {
        key: "tag_double",
        order: 18,
        minAnte: 1,
        config: {
          type: "tag_add"
        }
      },
      tag_juggle: {
        key: "tag_juggle",
        order: 19,
        minAnte: 1,
        config: {
          type: "round_start_bonus",
          h_size: 3
        }
      },
      tag_d_six: {
        key: "tag_d_six",
        order: 20,
        minAnte: 1,
        config: {
          type: "shop_start"
        }
      },
      tag_top_up: {
        key: "tag_top_up",
        order: 21,
        minAnte: 2,
        config: {
          type: "immediate",
          spawn_jokers: 2
        }
      },
      tag_skip: {
        key: "tag_skip",
        order: 22,
        minAnte: 1,
        config: {
          type: "immediate",
          skip_bonus: 5
        }
      },
      tag_orbital: {
        key: "tag_orbital",
        order: 23,
        minAnte: 2,
        config: {
          type: "immediate",
          levels: 3
        }
      },
      tag_economy: {
        key: "tag_economy",
        order: 24,
        minAnte: 1,
        config: {
          type: "immediate",
          max: 40
        }
      }
    },
    STAKES: {
      stake_white: {
        key: "stake_white",
        order: 1,
        level: 1
      },
      stake_red: {
        key: "stake_red",
        order: 2,
        level: 2
      },
      stake_green: {
        key: "stake_green",
        order: 3,
        level: 3
      },
      stake_black: {
        key: "stake_black",
        order: 4,
        level: 4
      },
      stake_blue: {
        key: "stake_blue",
        order: 5,
        level: 5
      },
      stake_purple: {
        key: "stake_purple",
        order: 6,
        level: 6
      },
      stake_orange: {
        key: "stake_orange",
        order: 7,
        level: 7
      },
      stake_gold: {
        key: "stake_gold",
        order: 8,
        level: 8
      }
    },
    ENHANCEMENTS: {
      m_bonus: {
        key: "m_bonus",
        bonus: 30
      },
      m_mult: {
        key: "m_mult",
        mult: 4
      },
      m_wild: {
        key: "m_wild"
      },
      m_glass: {
        key: "m_glass",
        xMult: 2,
        breakOdds: 4
      },
      m_steel: {
        key: "m_steel",
        hXMult: 1.5
      },
      m_stone: {
        key: "m_stone",
        bonus: 50
      },
      m_gold: {
        key: "m_gold",
        hDollars: 3
      },
      m_lucky: {
        key: "m_lucky",
        mult: 20,
        multOdds: 5,
        dollars: 20,
        dollarsOdds: 15
      }
    },
    EDITIONS: {
      foil: {
        key: "foil",
        chips: 50,
        extraCost: 2
      },
      holo: {
        key: "holo",
        mult: 10,
        extraCost: 3
      },
      polychrome: {
        key: "polychrome",
        xMult: 1.5,
        extraCost: 5
      },
      negative: {
        key: "negative",
        slots: 1,
        extraCost: 5
      }
    },
    SEALS: {
      Gold: {
        key: "Gold"
      },
      Red: {
        key: "Red"
      },
      Blue: {
        key: "Blue"
      },
      Purple: {
        key: "Purple"
      }
    },
    POKER_HANDS: [
      {
        key: "Flush Five",
        chips: 160,
        mult: 16,
        lChips: 50,
        lMult: 3,
        visible: false,
        planet: "c_eris"
      },
      {
        key: "Flush House",
        chips: 140,
        mult: 14,
        lChips: 40,
        lMult: 4,
        visible: false,
        planet: "c_ceres"
      },
      {
        key: "Five of a Kind",
        chips: 120,
        mult: 12,
        lChips: 35,
        lMult: 3,
        visible: false,
        planet: "c_planet_x"
      },
      {
        key: "Straight Flush",
        chips: 100,
        mult: 8,
        lChips: 40,
        lMult: 4,
        visible: true,
        planet: "c_neptune"
      },
      {
        key: "Four of a Kind",
        chips: 60,
        mult: 7,
        lChips: 30,
        lMult: 3,
        visible: true,
        planet: "c_mars"
      },
      {
        key: "Full House",
        chips: 40,
        mult: 4,
        lChips: 25,
        lMult: 2,
        visible: true,
        planet: "c_earth"
      },
      {
        key: "Flush",
        chips: 35,
        mult: 4,
        lChips: 15,
        lMult: 2,
        visible: true,
        planet: "c_jupiter"
      },
      {
        key: "Straight",
        chips: 30,
        mult: 4,
        lChips: 30,
        lMult: 3,
        visible: true,
        planet: "c_saturn"
      },
      {
        key: "Three of a Kind",
        chips: 30,
        mult: 3,
        lChips: 20,
        lMult: 2,
        visible: true,
        planet: "c_venus"
      },
      {
        key: "Two Pair",
        chips: 20,
        mult: 2,
        lChips: 20,
        lMult: 1,
        visible: true,
        planet: "c_uranus"
      },
      {
        key: "Pair",
        chips: 10,
        mult: 2,
        lChips: 15,
        lMult: 1,
        visible: true,
        planet: "c_mercury"
      },
      {
        key: "High Card",
        chips: 5,
        mult: 1,
        lChips: 10,
        lMult: 1,
        visible: true,
        planet: "c_pluto"
      }
    ],
    RANKS: [
      {
        id: 2,
        rank: "2",
        nominal: 2
      },
      {
        id: 3,
        rank: "3",
        nominal: 3
      },
      {
        id: 4,
        rank: "4",
        nominal: 4
      },
      {
        id: 5,
        rank: "5",
        nominal: 5
      },
      {
        id: 6,
        rank: "6",
        nominal: 6
      },
      {
        id: 7,
        rank: "7",
        nominal: 7
      },
      {
        id: 8,
        rank: "8",
        nominal: 8
      },
      {
        id: 9,
        rank: "9",
        nominal: 9
      },
      {
        id: 10,
        rank: "10",
        nominal: 10
      },
      {
        id: 11,
        rank: "Jack",
        nominal: 10,
        short: "J"
      },
      {
        id: 12,
        rank: "Queen",
        nominal: 10,
        short: "Q"
      },
      {
        id: 13,
        rank: "King",
        nominal: 10,
        short: "K"
      },
      {
        id: 14,
        rank: "Ace",
        nominal: 11,
        short: "A"
      }
    ],
    SUITS: ["Spades", "Hearts", "Clubs", "Diamonds"]
  }
}
