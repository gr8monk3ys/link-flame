/**
 * Behaviour that changed with the matchbox redesign, so it does not drift back:
 * guests can add from quiz results, a cart of downloads is not offered gift
 * wrapping for the post, and a made-up topic address is a 404.
 */
import { fireEvent, render, screen, waitFor } from "@testing-library/react"
import { beforeEach, describe, expect, it, vi } from "vitest"

import CheckoutForm from "@/components/checkout/checkout-form"
import { cleanTransport } from "@/components/guides-and-tips/subjects"
import { topicMetadata } from "@/components/guides-and-tips/topic-page"
import { readDescription } from "@/components/products/ProductDetails"
import { QuizResults } from "@/components/quiz/QuizResults"

const addItemToCart = vi.fn()

vi.mock("next-auth/react", () => ({
  useSession: () => ({ data: null, status: "unauthenticated" }),
}))
vi.mock("@/lib/providers/CartProvider", () => ({
  useCart: () => ({
    cart: { items: [] },
    cartTotal: { raw: 9, formatted: "$9.00" },
    addItemToCart,
  }),
}))
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), refresh: vi.fn() }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND")
  },
}))

beforeEach(() => {
  addItemToCart.mockReset().mockResolvedValue(undefined)
  vi.stubGlobal(
    "fetch",
    vi.fn(async () => new Response(JSON.stringify({ success: false }), { status: 401 }))
  )
})

describe("quiz results", () => {
  it("lets a guest add a guide to the cart", async () => {
    render(
      <QuizResults
        visibleId="abc"
        products={[
          {
            id: "kitchen",
            title: "The One-Swap Kitchen",
            description: "Four weeks, four swaps.",
            price: 900,
            salePrice: null,
            image: "/images/products/guide-one-swap-kitchen.png",
            category: "Kitchen",
            inventory: 9999,
          },
        ]}
      />
    )
    const button = screen.getByRole("button", { name: /add .*cart/i })
    expect(button).toBeEnabled()
    fireEvent.click(button)
    await waitFor(() =>
      expect(addItemToCart).toHaveBeenCalledWith(expect.objectContaining({ id: "kitchen", quantity: 1 }))
    )
  })
})

describe("checkout form", () => {
  it("offers gift wrapping only when something is posted", () => {
    const { unmount } = render(<CheckoutForm downloadsOnly />)
    expect(screen.queryByText(/gift message|this is a gift|send as a gift/i)).toBeNull()
    unmount()
    render(<CheckoutForm />)
    expect(screen.getAllByText(/gift/i).length).toBeGreaterThan(1)
  })
})

describe("guide descriptions", () => {
  it("reads the contents and the format line out of the prose", () => {
    const read = readDescription(
      "Count a week of trash.\n\nInside: seven tally sheets, a summary page, and a worksheet. Print it at home.\n\nPDF, 23 pages, US Letter."
    )
    expect(read.contents).toEqual(["Seven tally sheets", "A summary page", "A worksheet"])
    expect(read.format).toBe("PDF, 23 pages, US Letter.")
    // Nothing the list swallowed is lost.
    expect(read.intro).toEqual(["Count a week of trash.", "Print it at home."])
  })

  it("leaves an ordinary description alone", () => {
    expect(readDescription("A plain sentence.")).toEqual({
      intro: ["A plain sentence."],
      contents: [],
      format: undefined,
    })
  })
})

describe("guide topics", () => {
  const params = (topic: string) => ({ params: Promise.resolve({ topic }) })

  it("titles a topic we list", async () => {
    const meta = await topicMetadata(cleanTransport, params("e-bikes"))
    expect(meta.title).toContain("Comparing e-bikes")
  })

  it.each(["made-up", "constructor", "toString"])("404s on %s", async (topic) => {
    await expect(topicMetadata(cleanTransport, params(topic))).rejects.toThrow("NEXT_NOT_FOUND")
  })
})
