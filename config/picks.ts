/**
 * Products that suit a guide, chosen on other people's tests.
 *
 * Link Flame has not tested any of these, and nothing on the site may suggest
 * it has. The bar for adding one:
 * - Someone outside Link Flame used this exact product, or the same product in
 *   another pack size, and wrote up how. A round-up of shop reviews is not a test.
 * - `tests` links that write-up and says what it found, good and bad.
 * - `drawbacks` holds what the testers disliked. There is always something.
 *
 * Paid links do not go here. They go in `config/affiliate-links.ts`. A pick
 * that is also a checked swap uses the same slug, so one line there covers both.
 */
export interface PickTest {
  by: string
  url: string
  /** As the page shows it, or empty when the page shows none. */
  date: string
  found: string
}

export interface ProductPick {
  slug: string
  /** Slug of the guide in `config/guides.ts` it belongs to. */
  guide: string
  name: string
  /** What it stands in for, written to follow "Instead of". */
  replaces: string
  /** Price at `url` on `PICKS_READ_ON`. */
  price: string
  priceNote?: string
  seller: string
  url: string
  tests: readonly [PickTest, ...PickTest[]]
  drawbacks: readonly [string, ...string[]]
}

/** When the prices and the tests were read. */
export const PICKS_READ_ON = "2026-12-22"

const KITCHEN = "the-one-swap-kitchen"
const BATHROOM = "the-plastic-free-bathroom-field-guide"

export const PICKS: readonly ProductPick[] = [
  {
    slug: "wettex-dishcloths-10-pack",
    guide: KITCHEN,
    name: "Wettex Swedish dishcloths",
    replaces: "paper towels",
    price: "$9.69 for 10",
    seller: "Walmart",
    url: "https://www.walmart.com/ip/425563769",
    tests: [
      {
        by: "Serious Eats",
        url: "https://www.yahoo.com/lifestyle/tested-8-swedish-dishcloths-favorites-173328709.html",
        date: "May 2023",
        found:
          "One tester tried eight brands. Wettex took up 98% of the spilled water and was the cheapest per cloth.",
      },
    ],
    drawbacks: [
      "Too stiff to reach the bottom of a drinking glass.",
      "It came recommended for price and color. A plain cloth from Swedish Wholesale won the test.",
    ],
  },
  {
    slug: "stasher-sandwich-2-pack",
    guide: KITCHEN,
    name: "Stasher silicone sandwich bags",
    replaces: "zip-top plastic bags",
    price: "$16.19 for 2",
    priceNote: "On sale from $26.99.",
    seller: "Stasher",
    url: "https://www.stasherbag.com/products/sandwich-3-pack",
    tests: [
      {
        by: "Food & Wine",
        url: "https://www.yahoo.com/lifestyle/best-reusable-food-storage-bags-210939267.html",
        date: "May 2023",
        found:
          "Thirteen bags were leak tested, stained and washed. Stasher was named best overall, and half an avocado stayed fresh in one for three days.",
      },
    ],
    drawbacks: ["Pricey for what it is. That was the testers' one complaint."],
  },
  {
    slug: "bees-wrap-assorted-3-pack",
    guide: KITCHEN,
    name: "Bee's Wrap beeswax wraps",
    replaces: "plastic wrap",
    price: "$19.99 for 3",
    seller: "Bee's Wrap",
    url: "https://www.beeswrap.com/products/the-tri-fecta",
    tests: [
      {
        by: "Reviewed",
        url: "https://reviewed.com/cooking/features/bees-wrap-review-youll-never-want-to-use-plastic-again",
        date: "January 2020",
        found:
          "The writer used a larger pack for a month. Food kept about as well as in plastic wrap, and the only wear was some staining.",
      },
      {
        by: "CNN Underscored",
        url: "https://amp.cnn.com/cnn/cnn-underscored/home/bees-wrap-reusable-food-storage",
        date: "",
        found: "Half an apple wrapped for several hours did not brown.",
      },
    ],
    drawbacks: [
      "Not for raw meat, soup or anything hot.",
      "Hand wash in cool water only. Heat melts the wax.",
      "Lasts about a year.",
    ],
  },
  {
    slug: "oxo-easy-clean-compost-bin",
    guide: KITCHEN,
    name: "OXO Good Grips Easy-Clean compost bin",
    replaces: "food scraps in the trash",
    price: "$37.99",
    priceNote: "For the 1.75 gallon size. A 0.75 gallon one is also sold.",
    seller: "OXO",
    url: "https://www.oxo.com/easy-clean-compost-bin-1-75.html",
    tests: [
      {
        by: "The Kitchn",
        url: "https://www.aol.com/articles/tested-best-kitchen-compost-bins-174500572.html",
        date: "February 2026",
        found:
          "Seven staff members each used a bin at home for at least a month. This one scored 5 out of 5: it sealed tightly, cleaned easily and needed no bag.",
      },
    ],
    drawbacks: [
      "It is plastic.",
      "The small size fills fast and needs emptying often.",
      "Only useful if you have somewhere to take the scraps.",
    ],
  },
  {
    slug: "pyrex-simply-store-18-piece",
    guide: KITCHEN,
    name: "Pyrex Simply Store glass containers",
    replaces: "plastic tubs and plastic wrap",
    price: "$44.99 for the 18-piece set",
    seller: "Target",
    url: "https://www.target.com/p/-/A-51454932",
    tests: [
      {
        by: "EatingWell",
        url: "https://www.aol.com/lifestyle/tested-18-glass-food-storage-201951845.html",
        date: "",
        found:
          "Eighteen sets were filled with water and shaken. This one leaked nothing, kept an avocado green for three days and was named best overall.",
      },
    ],
    drawbacks: [
      "The lids are plastic, and tricky to scrub.",
      "They do not stack as neatly as some other sets.",
    ],
  },
  {
    slug: "able-kone-mini",
    guide: KITCHEN,
    name: "Able Kone Mini coffee filter",
    replaces: "paper filters in a V60 dripper",
    price: "$31.99",
    priceNote: "On sale from $39.99.",
    seller: "Eight Ounce Coffee",
    url: "https://eightouncecoffee.com/products/able-kone-filter-mini",
    tests: [
      {
        by: "CoffeeGeek",
        url: "https://coffeegeek.com/reviews/snapshot/able-brewing-kone-mini-review/",
        date: "October 2021",
        found:
          "The reviewer made about 70 brews over two months and scored it 4.2 out of 5. The cup had more body than with paper. The maker supplied the filters.",
      },
    ],
    drawbacks: [
      "Leaves some sludge in the cup.",
      "Takes practice to find the right grind.",
      "Wobbles in most V60 drippers.",
    ],
  },
  {
    slug: "zojirushi-sm-khe48-mug",
    guide: KITCHEN,
    name: "Zojirushi SM-KHE48 travel mug",
    replaces: "paper coffee cups",
    price: "$39.99",
    priceNote: "Sold out in Zojirushi's own shop on that day. Other shops carry it.",
    seller: "Zojirushi",
    url: "https://store.zojirushi.com/products/smkhe48",
    tests: [
      {
        by: "CNN Underscored",
        url: "https://amp.cnn.com/cnn/cnn-underscored/reviews/best-travel-coffee-mugs",
        date: "",
        found:
          "Out of 11 mugs, Zojirushi's 16 ounce mug kept water hottest, at 134 F after five hours, and did not leak when shaken.",
      },
      {
        by: "Reviewed",
        url: "https://www.reviewed.com/home-outdoors/best-right-now/the-best-travel-mugs",
        date: "March 2024",
        found: "Testers used each mug for a full day. This model was named best overall.",
      },
    ],
    drawbacks: [
      "Hand wash only, and the lid comes apart in several pieces.",
      "Drinks can stay too hot to sip for a long time.",
    ],
  },
  {
    slug: "henson-al13-razor",
    guide: BATHROOM,
    name: "Henson AL13 safety razor",
    replaces: "disposable and cartridge razors",
    price: "$89.00",
    seller: "Henson",
    url: "https://hensonshaving.com/products/the-henson-razor",
    tests: [
      {
        by: "Sharpologist",
        url: "https://sharpologist.com/henson-al13-razor-review/",
        date: "updated July 2026",
        found: "The reviewer bought one and called the shaves very mild and comfortable.",
      },
      {
        by: "The Gadgeteer",
        url: "https://the-gadgeteer.com/2021/10/26/henson-shaving-al13-mild-safety-razor-review/",
        date: "October 2021",
        found:
          "The reviewer, using one the maker supplied, called it a good razor but went back to another. It gave a few nicks a week.",
      },
    ],
    drawbacks: [
      "Takes a few shaves to learn the angle.",
      "Light, with a short handle, which one reviewer disliked.",
      "Costs far more up front than a pack of disposables.",
    ],
  },
  {
    slug: "jr-liggetts-moisturizing-shampoo-bar",
    guide: BATHROOM,
    name: "J.R. Liggett's moisturizing shampoo bar",
    replaces: "shampoo in a plastic bottle",
    price: "$12.99",
    seller: "Target",
    url: "https://www.target.com/p/j-r-liggett-s-moisturizing-shampoo-bar-sulfate-free-3-5oz/-/A-1002509842",
    tests: [
      {
        by: "InStyle",
        url: "https://malaysia.news.yahoo.com/9-best-shampoo-bars-2023-193004948.html",
        date: "2023",
        found:
          "Testers tried 21 bars for at least two weeks each. This was named best overall, and was still mostly whole after seven washes.",
      },
    ],
    drawbacks: [
      "Comes with no clear instructions.",
      "One person tested each bar, so your hair may not agree.",
    ],
  },
  {
    slug: "reel-bamboo-toilet-paper-12-pack",
    guide: BATHROOM,
    name: "Reel bamboo toilet paper",
    replaces: "tree-based rolls in plastic packaging",
    price: "$27.99 for 12 rolls",
    priceNote: "Bought once. The shop also offers a subscription.",
    seller: "Reel",
    url: "https://reelpaper.com/products/box-twelve",
    tests: [
      {
        by: "Reviewed",
        url: "https://reviewed.com/home-outdoors/best-right-now/the-best-toilet-paper",
        date: "May 2024",
        found:
          "Testers used it for weeks and rubbed it on rough surfaces. It did not tear or pill, and it broke up in water in 18 seconds.",
      },
    ],
    drawbacks: ["Costs more than ordinary rolls."],
  },
  {
    slug: "luxe-bidet-neo-320-plus",
    guide: BATHROOM,
    name: "Luxe Bidet Neo 320 Plus",
    replaces: "most of your toilet paper",
    price: "$65.99",
    seller: "Target",
    url: "https://www.target.com/p/luxe-bidet-neo-320-plus-white/-/A-93180698",
    tests: [
      {
        by: "Reviewed",
        url: "https://reviewed.com/bath/best-right-now/best-bidet-toilet-seats-and-attachments",
        date: "updated November 2026",
        found:
          "Testers installed each bidet and used it for about a week. This was their best attachment, and the most comfortable one.",
      },
    ],
    drawbacks: [
      "Warm water needs a hose run from under the sink.",
      "The controls are hard to see, and a thigh can turn them on.",
      "CNN Underscored tested 24 bidets and preferred a different attachment, the Tushy Classic 3.0.",
    ],
  },
]

export const picksFor = (guide: string) => PICKS.filter((pick) => pick.guide === guide)
