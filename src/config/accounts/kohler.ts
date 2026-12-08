const images = "/images";

export const kohler = {
  queries: [
    {
      id: "showerhead",
      query: "High pressure shower head",
      title: "Understanding desired performance",
      screenshot: `${images}/kohler-high-pressure-shower-head.png`,
      count: "0 shoppable products",
      observation:
        "The search returns a bathroom inspiration page and no shoppable products, although Kohler offers showerheads designed for a powerful spray.",
      intent: ["Product: Showerhead", "Desired performance: Powerful spray"],
      retailer: "SharkNinja",
      acsQuery: "High suction vacuum",
      proposed: `${images}/sharkninja-high-suction-vacuum.png`,
      acsCount: "75 products",
      resultSummary:
        "Cimulate surfaces vacuums aligned with the shopper’s desired suction power, even though “high suction” is absent from the visible product titles.",
      annotation: "Understanding the performance shoppers are looking for.",
      takeaway:
        "Both shoppers want a product with a specific performance characteristic. Cimulate connects that requirement to relevant products in the retailer’s catalog.",
    },
    {
      id: "lighted-mirror",
      query: "Bathroom mirror with lights",
      title: "Understanding integrated product features",
      screenshot: `${images}/kohler-bathroom-mirror-with-lights.png`,
      count: "0 shoppable products",
      observation:
        "The search returns informational and inspirational content, even though the shopper specifies both the product and the lighting feature.",
      intent: ["Product: Bathroom mirror", "Required feature: Integrated lights"],
      retailer: "SharkNinja",
      acsQuery: "Vacuum with headlights",
      proposed: `${images}/sharkninja-vacuum-with-headlights.png`,
      acsCount: "47 products",
      resultSummary:
        "Cimulate surfaces vacuums equipped with integrated lighting, even though headlights are absent from the visible product titles.",
      annotation: "Understanding product features beyond the product name.",
      takeaway:
        "Both shoppers want integrated lighting. Cimulate connects that requirement to relevant products using the shopper’s own words.",
    },
    {
      id: "cutting-board",
      query: "Dishwasher safe cutting board",
      title: "Understanding functional product attributes",
      screenshot: `${images}/kohler-dishwasher-safe-cutting-board.png`,
      count: "0 results",
      observation:
        "Kohler offers cutting boards described as dishwasher-safe, yet this search returns no results.",
      intent: ["Product: Cutting board", "Required attribute: Dishwasher-safe"],
      retailer: "Cuisinart",
      acsQuery: "Dishwasher safe cutting board",
      proposed: `${images}/cuisinart-dishwasher-safe-cutting-board.png`,
      acsCount: "22 products",
      resultSummary:
        "Cimulate surfaces plastic and poly cutting boards consistent with the shopper’s desired functionality, even though dishwasher safety is absent from the visible product titles.",
      annotation: "Connecting shopper requirements to functional product attributes.",
      takeaway:
        "The same search query shows how the two retailers’ search experiences connect a shopper’s requirement to relevant products.",
    },
  ],
  customerExamples: [
    {
      name: "West Marine",
      query: "Cleaning supplies for the head",
      screenshot: "/images/customers/west-marine-v2.png",
      explanation:
        "In boating, the head is the bathroom aboard a vessel. The results surface marine head cleaners and holding-tank treatments.",
      takeaway: "Understands industry-specific terminology.",
    },
    {
      name: "PacSun",
      query: "Women's comfortable but not too baggy jeans",
      screenshot: "/images/customers/pacsun-v3.png",
      explanation:
        "The shopper describes a balance of comfort and shape. The results show relaxed and straight-leg women’s denim.",
      takeaway: "Understands nuanced fit preferences.",
    },
    {
      name: "Ann Taylor",
      query: "Statement earrings for dinner party",
      screenshot: "/images/customers/ann-taylor.png",
      explanation:
        "The occasion and personal style connect the shopper to expressive statement earrings.",
      takeaway: "Understands occasions and personal style.",
    },
  ],
  outcomes: [
    { value: "+10%", label: "Site search conversion rate" },
    { value: "+13%", label: "Average order value" },
    { value: "−96%", label: "Null search results" },
    { value: "−85%", label: "Merchandising rule reduction" },
    { value: "+33%", label: "Clicks per user" },
    { value: "+12%", label: "Revenue per user" },
  ],
};
