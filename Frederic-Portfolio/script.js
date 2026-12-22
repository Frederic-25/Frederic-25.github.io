
console.log("Frederic Portfolio Loaded Successfully!");

// CONTACT FORM

const contactForm = document.getElementById("contactForm");

contactForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const name = document.getElementById("name").value;
    const email = document.getElementById("email").value;
    const subject = document.getElementById("subject").value;
    const message = document.getElementById("message").value;

    const recipient = "frederic4007@gmail.com";

    const body =
        "Name: " + name + "\n" +
        "Email: " + email + "\n\n" +
        "Message:\n" + message;

    const mailtoLink =
        "mailto:" + recipient +
        "?subject=" + encodeURIComponent(subject) +
        "&body=" + encodeURIComponent(body);

    document.getElementById("formStatus").textContent =
        "Opening your email application...";

   window.open(
    "https://mail.google.com/mail/?view=cm&fs=1&to=" +
    encodeURIComponent(recipient) +
    "&su=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(body),
    "_blank"
);

});
// MOBILE NAVBAR MENU

const menuToggle = document.getElementById("menuToggle");
const navLinks = document.querySelector(".nav-links");

menuToggle.addEventListener("click", function() {
    navLinks.classList.toggle("active");
});

// Close menu after clicking a link
navLinks.querySelectorAll("a").forEach(function(link) {
    link.addEventListener("click", function() {
        navLinks.classList.remove("active");
    });
});