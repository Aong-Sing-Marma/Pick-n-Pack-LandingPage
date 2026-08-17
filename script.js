document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.querySelector(".menu-toggle");
    var nav = document.getElementById("nav-actions");

    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
        var isOpen = nav.classList.toggle("open");
        toggle.classList.toggle("active", isOpen);
        toggle.setAttribute("aria-expanded", String(isOpen));
    });

    nav.querySelectorAll("a").forEach(function (link) {
        var isDropdownTrigger =
            link.classList.contains("has-dropdown") && link.closest(".nav-dropdown");
        if (isDropdownTrigger) return;

        link.addEventListener("click", function () {
            nav.classList.remove("open");
            toggle.classList.remove("active");
            toggle.setAttribute("aria-expanded", "false");
        });
    });

    // ---- Nav dropdowns (e.g. Resources) ----
    var navDropdowns = document.querySelectorAll(".nav-dropdown");
    navDropdowns.forEach(function (item) {
        var trigger = item.querySelector(".has-dropdown");
        if (!trigger) return;

        trigger.addEventListener("click", function (event) {
            event.preventDefault();
            var isOpen = item.classList.toggle("open");
            trigger.setAttribute("aria-expanded", String(isOpen));

            navDropdowns.forEach(function (other) {
                if (other !== item) {
                    other.classList.remove("open");
                    var otherTrigger = other.querySelector(".has-dropdown");
                    if (otherTrigger) otherTrigger.setAttribute("aria-expanded", "false");
                }
            });
        });
    });

    document.addEventListener("click", function (event) {
        navDropdowns.forEach(function (item) {
            if (!item.contains(event.target)) {
                item.classList.remove("open");
                var trigger = item.querySelector(".has-dropdown");
                if (trigger) trigger.setAttribute("aria-expanded", "false");
            }
        });
    });

    // ---- Book a Demo popover ----
    var demoPopover = document.getElementById("demoPopover");
    var demoOverlay = document.getElementById("demoOverlay");
    var demoClose = document.getElementById("demoPopoverClose");
    var demoForm = document.getElementById("demoForm");

    // Any element with class "demo-btn" or "btn-primary" opens the popover,
    // no matter where on the page it lives.
    var demoTriggers = document.querySelectorAll(".demo-btn, .btn-primary");

    function openDemoPopover(event) {
        if (event) event.preventDefault();
        if (!demoPopover || !demoOverlay) return;
        demoPopover.classList.add("open");
        demoOverlay.classList.add("open");
        document.body.style.overflow = "hidden";
    }

    function closeDemoPopover() {
        if (!demoPopover || !demoOverlay) return;
        demoPopover.classList.remove("open");
        demoOverlay.classList.remove("open");
        document.body.style.overflow = "";
    }

    demoTriggers.forEach(function (btn) {
        btn.addEventListener("click", openDemoPopover);
    });

    if (demoClose) {
        demoClose.addEventListener("click", closeDemoPopover);
    }

    if (demoOverlay) {
        demoOverlay.addEventListener("click", closeDemoPopover);
    }

    document.addEventListener("keydown", function (event) {
        if (event.key === "Escape") closeDemoPopover();
    });

    // ---- Toast notification ----
    function showToast(message) {
        var toast = document.createElement("div");
        toast.className = "toast";
        toast.textContent = message;
        document.body.appendChild(toast);

        // trigger enter animation
        requestAnimationFrame(function () {
            toast.classList.add("toast-show");
        });

        setTimeout(function () {
            toast.classList.remove("toast-show");
            toast.addEventListener("transitionend", function () {
                toast.remove();
            });
        }, 3000);
    }

    if (demoForm) {
        demoForm.addEventListener("submit", function (event) {
            event.preventDefault();
            // TODO: wire this up to your backend / email service.
            console.log("Demo request submitted:", {
                name: demoForm.name.value,
                email: demoForm.email.value,
                location: demoForm.location.value,
                message: demoForm.message.value,
            });
            demoForm.reset();
            closeDemoPopover();
            showToast("Thanks! We'll be in touch shortly.");
        });
    }

    // ---- Pricing page: Monthly/Annual toggle ----
    var pricingSwitch = document.getElementById("pricingSwitch");
    if (pricingSwitch) {
        pricingSwitch.addEventListener("click", function () {
            var isChecked = pricingSwitch.getAttribute("aria-checked") === "true";
            pricingSwitch.setAttribute("aria-checked", String(!isChecked));
        });
    }

    // ---- Contact page form ----
    var contactForm = document.getElementById("contactForm");
    if (contactForm) {
        contactForm.addEventListener("submit", async function (event) {
            event.preventDefault();

            var fd = new FormData(contactForm);
            var payload = {
                name: (fd.get("name") || "").toString().trim(),
                email: (fd.get("email") || "").toString().trim(),
                company_name: (fd.get("company_name") || "").toString().trim(),
                phone_number: (fd.get("phone_number") || "").toString().trim(),
                issue: (fd.get("issue") || "").toString().trim(),
            };

            console.log("Payload being sent:", payload);

            try {
                var res = await fetch("https://gone.alist.limited/api/contact-us", {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        "Accept": "application/json",
                    },
                    body: JSON.stringify(payload),
                });

                var text = await res.text();
                console.log("Status:", res.status);
                console.log("Raw response:", text);

                var data = {};
                try {
                    data = text ? JSON.parse(text) : {};
                } catch (parseErr) {
                    data = {};
                }

                if (!res.ok) {
                    showToast(data.error || data.message || text || "Request failed (" + res.status + ")");
                    return;
                }

                showToast(data.message || "Message sent successfully!");
                contactForm.reset();

            } catch (err) {
                console.error("Fetch error:", err);
                showToast("Network error. Please try again.");
            }
        });
    }

        // ---- Solutions page tabs ----
    var solutionsTabs = document.querySelectorAll(".solutions-tab");
    if (solutionsTabs.length) {
        solutionsTabs.forEach(function (tab) {
            tab.addEventListener("click", function () {
                solutionsTabs.forEach(function (t) {
                    t.classList.remove("active");
                });
                tab.classList.add("active");
            });
        });
    }
});