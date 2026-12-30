// ===== MOOVID — INTERACTIONS =====

// Animation d'ouverture
const introSplash = document.getElementById("intro-splash");
if (introSplash) {
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let splashClosed = false;

    const closeSplash = () => {
        if (splashClosed) return;
        splashClosed = true;
        introSplash.classList.add("hidden");
        introSplash.setAttribute("aria-hidden", "true");
        document.body.style.overflow = "";
        window.setTimeout(() => { introSplash.style.display = "none"; }, 600);
    };

    if (prefersReducedMotion) {
        introSplash.style.display = "none";
        introSplash.setAttribute("aria-hidden", "true");
    } else {
        document.body.style.overflow = "hidden";
        window.setTimeout(closeSplash, 1100);
    }
}

// Menu mobile
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

if (menuToggle && navMenu) {
    menuToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.toggle("active");
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute("aria-label", isOpen ? "Fermer le menu" : "Ouvrir le menu");
        menuToggle.textContent = isOpen ? "×" : "☰";
    });

    navMenu.querySelectorAll("a").forEach(link => {
        link.addEventListener("click", () => {
            navMenu.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Ouvrir le menu");
            menuToggle.textContent = "☰";
        });
    });

    document.addEventListener("click", event => {
        if (!navMenu.contains(event.target) && !menuToggle.contains(event.target)) {
            navMenu.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Ouvrir le menu");
            menuToggle.textContent = "☰";
        }
    });
}

// Préremplir le service choisi dans les tarifs
const formuleInput = document.getElementById("formule-input");
document.querySelectorAll("[data-formule]").forEach(link => {
    link.addEventListener("click", () => {
        if (formuleInput) formuleInput.value = link.dataset.formule || "";
    });
});

// Adresse e-mail de contact : définie dans le lien mailto du HTML
const emailLink = document.getElementById("lien-email");
const emailAddress = emailLink ? emailLink.getAttribute("href").replace(/^mailto:/, "") : "";
const visibleEmail = document.getElementById("adresse-visible");
if (visibleEmail && emailAddress) visibleEmail.textContent = emailAddress;

// Formulaire : prépare un e-mail, sans traitement ni paiement en ligne
const contactForm = document.getElementById("contact-form");
if (contactForm && emailAddress) {
    contactForm.addEventListener("submit", event => {
        event.preventDefault();
        if (!contactForm.reportValidity()) return;

        const data = new FormData(contactForm);
        const fields = [
            ["Nom", data.get("nom")],
            ["E-mail du client", data.get("client_email")],
            ["Service", data.get("service")],
            ["Formule / tarif envisagé", data.get("formule") || "Non précisé"],
            ["Durée de la vidéo", data.get("duree") || "Non précisée"],
            ["Budget estimé", data.get("budget") || "Non précisé"],
            ["Délai souhaité", data.get("delai") || "Non précisé"]
        ];

        const body = fields.map(([label, value]) => `${label} : ${value}`).join("\n")
            + `\n\nDescription du projet :\n${data.get("message")}`
            + "\n\nMerci.";
        const subject = `Demande de collaboration MOOVID — ${data.get("service")}`;
        const mailto = `mailto:${emailAddress}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        // mailto peut être limité par certains navigateurs pour les très longs messages.
        window.location.href = mailto;
    });
}

// Lecture au survol des vidéos du portfolio (ordinateur uniquement)
if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".project-card").forEach(card => {
        const video = card.querySelector("video");
        if (!video || video.hasAttribute("controls")) return;

        card.addEventListener("mouseenter", () => {
            if (video.paused) {
                video.dataset.survol = "1";
                video.play().catch(() => {});
            }
        });

        card.addEventListener("mouseleave", () => {
            if (video.dataset.survol) {
                video.pause();
                video.currentTime = 0;
                delete video.dataset.survol;
            }
        });
    });
}

// Lecteur vidéo plein format
const lightbox = document.getElementById("video-lightbox");
const lightboxVideo = document.getElementById("lightbox-video");
const lightboxClose = document.getElementById("lightbox-close");
let activePreviewVideo = null;
let previousBodyOverflow = "";

function openLightbox(src, previewVideo) {
    if (!lightbox || !lightboxVideo || !src) return;
    activePreviewVideo = previewVideo || null;
    if (activePreviewVideo) activePreviewVideo.pause();

    previousBodyOverflow = document.body.style.overflow;
    lightboxVideo.src = src;
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    if (lightboxClose) lightboxClose.focus();
    lightboxVideo.play().catch(() => {});
}

function closeLightbox() {
    if (!lightbox || !lightboxVideo || !lightbox.classList.contains("active")) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = previousBodyOverflow;

    if (activePreviewVideo && activePreviewVideo.autoplay) {
        activePreviewVideo.play().catch(() => {});
    }
    activePreviewVideo = null;
}

document.querySelectorAll(".project-video, .video-frame").forEach(box => {
    const video = box.querySelector("video");
    if (!video) return;

    const triggerOpen = () => {
        const src = video.getAttribute("src") || video.currentSrc;
        openLightbox(src, video);
    };

    box.addEventListener("click", triggerOpen);
    box.addEventListener("keydown", event => {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            triggerOpen();
        }
    });
});

if (lightbox && lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", event => {
        if (event.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && lightbox.classList.contains("active")) closeLightbox();
    });
}

// Pause des vidéos qui sortent de l'écran
if ("IntersectionObserver" in window) {
    const videoObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            const video = entry.target;
            if (video === lightboxVideo) return;

            if (entry.intersectionRatio < 0.25) {
                if (!video.paused) {
                    video.pause();
                    video.dataset.pauseAuto = "1";
                    delete video.dataset.survol;
                }
            } else if (video.autoplay && video.dataset.pauseAuto) {
                video.play().catch(() => {});
                delete video.dataset.pauseAuto;
            }
        });
    }, { threshold: [0, 0.25] });

    document.querySelectorAll("video").forEach(video => {
        if (video !== lightboxVideo) videoObserver.observe(video);
    });
}

// Apparition des sections et cartes au défilement
const prefersReducedMotionScroll = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const revealElements = document.querySelectorAll(".section");
const revealItems = document.querySelectorAll(".project-card, .formule, .info-card, .faq-item");

if ("IntersectionObserver" in window && !prefersReducedMotionScroll) {
    const sectionObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            entry.target.classList.toggle("visible", entry.isIntersecting);
        });
    }, { threshold: 0.05 });

    revealElements.forEach(section => {
        section.classList.add("reveal");
        sectionObserver.observe(section);
    });

    const itemObserver = new IntersectionObserver(entries => {
        entries.forEach(entry => {
            entry.target.classList.toggle("visible", entry.isIntersecting);
        });
    }, { threshold: 0.08, rootMargin: "0px 0px -20px 0px" });

    // Délai progressif à l'intérieur de chaque grille / liste
    document.querySelectorAll(".portfolio-grid, .formules, .steps-grid, .conditions-grid, .faq-list").forEach(group => {
        group.querySelectorAll(".project-card, .formule, .info-card, .faq-item").forEach((item, index) => {
            item.classList.add("reveal-item");
            item.style.setProperty("--delay", `${Math.min(index, 5) * 70}ms`);
            itemObserver.observe(item);
        });
    });
} else {
    revealElements.forEach(section => section.classList.add("visible"));
    revealItems.forEach(item => item.classList.add("visible"));
}

// Barre de progression, ombre navbar et léger parallaxe sur le visuel d'accueil
const navbar = document.querySelector(".navbar");
const heroVisual = document.querySelector(".hero-visual");
const progressBar = document.createElement("div");
progressBar.className = "scroll-progress";
progressBar.setAttribute("aria-hidden", "true");
document.body.prepend(progressBar);

let scrollTicking = false;
const updateScrollEffects = () => {
    const scrollY = window.scrollY || window.pageYOffset;
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    const progress = Math.min(Math.max(scrollY / maxScroll, 0), 1);

    progressBar.style.transform = `scaleX(${progress})`;
    if (navbar) navbar.classList.toggle("scrolled", scrollY > 20);

    if (heroVisual && !prefersReducedMotionScroll && scrollY < window.innerHeight) {
        heroVisual.style.transform = `translateY(${(scrollY * 0.08).toFixed(1)}px)`;
    }
    scrollTicking = false;
};

window.addEventListener("scroll", () => {
    if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
    }
}, { passive: true });
updateScrollEffects();

// Année automatique dans le pied de page
const yearElement = document.getElementById("current-year");
if (yearElement) yearElement.textContent = new Date().getFullYear();
