import LegalPage from "../components/info/LegalPage";

const sections = [
  {
    id: "account",
    title: "Protecting your account",
    body: [
      "Your GCARTZ library, wishlist and orders are tied to your account, so keep it safe.",
      {
        list: [
          "Use a long, unique password that you don't use on any other site.",
          "Never share your password or login details with anyone, including people who say they work for GCARTZ.",
          "Sign out of shared or public computers when you're done.",
          "Keep your email account secure, because it can be used to recover your GCARTZ account.",
        ],
      },
    ],
  },
  {
    id: "scams",
    title: "Spotting scams and phishing",
    body: [
      "Scammers sometimes pretend to be a store or a friend to steal accounts. Be careful if a message:",
      {
        list: [
          "Asks for your password or payment details.",
          "Offers free games, gift cards or currency in exchange for logging in through a link.",
          "Creates pressure with deadlines such as \"act in 10 minutes\".",
          "Comes from an address or website that doesn't match GCARTZ.",
        ],
      },
      "GCARTZ will never ask for your password by email or chat.",
    ],
  },
  {
    id: "payments",
    title: "Payment security",
    body: [
      "Only enter payment details on the GCARTZ checkout page. Check the web address before you pay, and make sure the page loads over a secure (https) connection.",
      "Review your order summary before you confirm, and check your Orders page afterwards. If you see a purchase you don't recognize, contact Support straight away.",
    ],
  },
  {
    id: "gifting",
    title: "Gifting safely",
    body: [
      "Only gift to people you know and double-check the recipient before you send. Gifts that have already been redeemed can't be taken back.",
    ],
  },
  {
    id: "report",
    title: "Reporting a problem",
    body: [
      "If you think your account has been accessed by someone else, change your password and contact the Support Center with the details. Include what happened and when you noticed it so we can look into it quickly.",
    ],
  },
];

function SafetySecurity() {
  return (
    <LegalPage
      eyebrow="Policies"
      title="Safety & Security"
      description="How to keep your account, payments and library safe on GCARTZ."
      updated="December 2026"
      sections={sections}
    />
  );
}

export default SafetySecurity;
