// The site's own script. It lives in a file on this site, so script-src 'self' allows it.
const blocked = [];

function render() {
  const list = document.getElementById("log");
  if (!list) return;
  const lines = blocked.length ? blocked : ["Nothing was blocked."];
  list.replaceChildren(...lines.map((text) => {
    const li = document.createElement("li");
    li.textContent = text;
    return li;
  }));
}

// The browser fires this event each time CSP stops something.
document.addEventListener("securitypolicyviolation", (e) => {
  blocked.push(`Blocked by ${e.effectiveDirective} (${e.blockedURI}), line ${e.lineNumber}`);
  render();
});

document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("own").textContent = "The site's own script ran normally.";
  render();
});
