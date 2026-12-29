import LegalPage from "../components/info/LegalPage";

const sections = [
  {
    id: "agreement",
    title: "Agreeing to these terms",
    body: [
      "By creating an account or using GCARTZ you agree to these Terms of Service. If you don't agree, please don't use the service.",
    ],
  },
  {
    id: "account",
    title: "Your account",
    body: [
      "You are responsible for your account and for everything that happens under it. Provide accurate information, keep your login details private, and tell us promptly if you think your account was accessed without permission.",
    ],
  },
  {
    id: "purchases",
    title: "Purchases and licenses",
    body: [
      "When you buy a game or add-on you receive a personal, non-transferable license to use it. You do not own the game itself, and the license is subject to the game's own end-user terms.",
      "Prices are shown at checkout. Refunds are covered by our Store Refund Policy.",
    ],
  },
  {
    id: "gifts",
    title: "Gifts",
    body: [
      "You can gift a game you own to another user. Once a gift is redeemed it can't be reversed or exchanged.",
    ],
  },
  {
    id: "conduct",
    title: "Acceptable use",
    body: [
      "You agree not to:",
      {
        list: [
          "Use another person's account or payment method without permission.",
          "Attempt to break, scrape or overload the service.",
          "Resell, share or redistribute games you have bought.",
          "Use the service for anything unlawful or abusive.",
        ],
      },
    ],
  },
  {
    id: "content",
    title: "Content and trademarks",
    body: [
      "GCARTZ and its logo are trademarks of GCARTZ. Game titles, logos and artwork belong to their respective owners and are shown with permission or for identification purposes.",
    ],
  },
  {
    id: "termination",
    title: "Suspension and ending your account",
    body: [
      "We may suspend or close accounts that break these terms. You can stop using GCARTZ at any time and ask us to close your account.",
    ],
  },
  {
    id: "changes",
    title: "Changes to these terms",
    body: [
      "We may update these terms from time to time. When we make an important change we'll update the date on this page. Continuing to use GCARTZ after a change means you accept it.",
    ],
  },
];

function Terms() {
  return (
    <LegalPage
      title="Terms of Service"
      description="The rules for using GCARTZ."
      updated="December 2026"
      sections={sections}
    />
  );
}

export default Terms;
