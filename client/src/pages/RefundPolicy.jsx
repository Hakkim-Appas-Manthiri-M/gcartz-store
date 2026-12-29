import LegalPage from "../components/info/LegalPage";

const sections = [
  {
    id: "overview",
    title: "Overview",
    body: [
      "We want you to enjoy every game you buy on GCARTZ. If a purchase isn't right for you, you can ask for a refund under the terms below.",
      "This policy covers games and add-ons bought directly from the GCARTZ store.",
    ],
  },
  {
    id: "eligibility",
    title: "When you can get a refund",
    body: [
      "A purchase is eligible for a refund when both of these are true:",
      {
        list: [
          "You request the refund within 14 days of buying it.",
          "You have played the game for less than 2 hours.",
        ],
      },
      "Refunds are always handled case by case, so tell us what went wrong. Technical problems that stop you from playing are looked at first.",
    ],
  },
  {
    id: "not-eligible",
    title: "What can't be refunded",
    body: [
      {
        list: [
          "Purchases made more than 14 days ago.",
          "Games played for more than 2 hours.",
          "Gifts that the recipient has already redeemed.",
          "Free games and free-to-play titles (nothing was paid).",
          "Purchases on accounts that were suspended for breaking our Terms of Service.",
        ],
      },
    ],
  },
  {
    id: "how-to-request",
    title: "How to request a refund",
    body: [
      {
        list: [
          "Open the Support Center and choose the Refunds topic.",
          "Include your order number (you can find it under Orders in your account).",
          "Tell us the game and the reason for the request.",
        ],
      },
      "We'll reply by email with a decision.",
    ],
  },
  {
    id: "processing",
    title: "How long refunds take",
    body: [
      "Once approved, a refund is returned to the payment method you used. It usually appears within 5 to 7 business days, depending on your bank or payment provider.",
      "The refunded game is removed from your library.",
    ],
  },
  {
    id: "pre-purchases",
    title: "Coming soon and pre-purchases",
    body: [
      "Games marked Coming Soon can't be bought yet, but you can add them to your wishlist to hear when they launch.",
      "When pre-purchases are offered, they can be refunded at any time before the release date.",
    ],
  },
];

function RefundPolicy() {
  return (
    <LegalPage
      eyebrow="Policies"
      title="Store Refund Policy"
      description="How refunds work for games and add-ons bought on GCARTZ."
      updated="December 2026"
      sections={sections}
    />
  );
}

export default RefundPolicy;
