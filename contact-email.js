// Interim deterrent for basic HTML email harvesters, not a security boundary.
function renderContactEmail() {
  const address = String.fromCharCode(106,97,121,64,106,97,121,112,97,117,108,115,111,110,46,99,111);
  document.querySelectorAll("[data-contact-email]").forEach((link) => {
    link.href = "mailto:" + address;
    link.textContent = address;
  });
}
renderContactEmail();
