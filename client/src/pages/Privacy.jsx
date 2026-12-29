import LegalPage from "../components/info/LegalPage";

const sections = [
  {
    id: "collect",
    title: "What we collect",
    body: [
      {
        list: [
          "Account details: name, email address and profile information you give us.",
          "Purchase details: your orders, library and gifts.",
          "Usage details: pages you visit and basic device information, used to keep the service working.",
        ],
      },
    ],
  },
  {
    id: "use",
    title: "How we use it",
    body: [
      "We use your information to run your account, process orders, deliver your games, provide support and keep GCARTZ secure. We may also use it to improve the store and to send service messages about your purchases.",
    ],
  },
  {
    id: "storage",
    title: "Cookies and local storage",
    body: [
      "GCARTZ stores some information in your browser, such as your cart, wishlist and sign-in session, so the store works as you move between pages. You can clear this at any time from your browser settings, but you may need to sign in again.",
    ],
  },
  {
    id: "sharing",
    title: "Who we share it with",
    body: [
      "We don't sell your personal information. We share it only with services that help us run the store (for example payment and email providers), when the law requires it, or to protect the safety of our users.",
    ],
  },
  {
    id: "choices",
    title: "Your choices",
    body: [
      "You can update your profile details from your account, and you can ask us to access, correct or delete your information through the Support Center.",
    ],
  },
  {
    id: "retention",
    title: "How long we keep it",
    body: [
      "We keep your information while your account is active and for as long as we need it to meet legal, tax and security obligations.",
    ],
  },
];

function Privacy() {
  return (
    <LegalPage
      title="Privacy Policy"
      description="What information GCARTZ collects and how it is used."
      updated="December 2026"
      sections={sections}
    />
  );
}

export default Privacy;
