// Pretend shop. sessionStorage stands in for the shop's server, so changes survive a reload.
const KEY = "xss-demo";
const START = {
  email: "sam@example.com",
  address: "12 Example Street",
  lastOrder: "Blue headphones",
  stolen: null,
};
const $ = (id) => document.getElementById(id);
const load = () => JSON.parse(sessionStorage.getItem(KEY)) || { ...START };
const save = (state) => sessionStorage.setItem(KEY, JSON.stringify(state));

let attackRan = false;

// Things the logged-in customer is allowed to do. Injected code can call them too.
window.shop = {
  readAccount() {
    const { email, address, lastOrder } = load();
    return `${email}, ${address}, ${lastOrder}`;
  },
  changeEmail(email) {
    save({ ...load(), email });
  },
};
window.attacker = {
  receive(data) {
    attackRan = true;
    save({ ...load(), stolen: data });
    // Let the rest of the injected code finish before updating the page.
    setTimeout(render);
  },
};

// The only "attack" this page accepts. Text from the address bar is never put on the page.
const PAYLOAD = `<img src="missing.png" alt="" hidden onerror="
  attacker.receive(shop.readAccount());
  shop.changeEmail('attacker@example.com');
">`;

function show(id, text, bad) {
  $(id).textContent = text;
  $(id).className = bad ? "bad" : "";
}

function render() {
  const state = load();
  show("running", attackRan ? "Yes, it ran just now" : "None", attackRan);
  show("email", state.email, state.email !== START.email);
  show("stolen", state.stolen || "Nothing", Boolean(state.stolen));
}

$("payload").textContent = PAYLOAD;
$("forgot").addEventListener("click", () => {
  const { email } = load();
  $("reset-mail").textContent = email === START.email
    ? `Reset link sent to ${email}. Sam gets it, so the attacker gets nothing.`
    : `Reset link sent to ${email}. The attacker sets a new password and owns the account.`;
});
$("restart").addEventListener("click", () => {
  sessionStorage.removeItem(KEY);
  location.href = "./";
});

// The hole: the shop writes the promo text into the page as HTML.
if (new URLSearchParams(location.search).get("promo") === "attack") {
  $("promo").innerHTML = "Promo applied: 20% off." + PAYLOAD;
}
render();
