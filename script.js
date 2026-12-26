// ===== Menu mobile =====
const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

menuToggle.addEventListener("click", () => {
    navMenu.classList.toggle("active");
});

navMenu.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => navMenu.classList.remove("active"));
});

// ===== Lecture au survol (uniquement pour les vidéos sans contrôles) =====
if (window.matchMedia("(hover: hover)").matches) {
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

// ===== Lecteur vidéo plein format (respecte le format d'origine) =====
const lightbox = document.getElementById("video-lightbox");
const lightboxVideo = document.getElementById("lightbox-video");
const lightboxClose = document.getElementById("lightbox-close");

function openLightbox(src) {
    if (!lightbox || !lightboxVideo || !src) return;
    lightboxVideo.src = src;
    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    lightboxVideo.play().catch(() => {});
}

function closeLightbox() {
    if (!lightbox || !lightboxVideo) return;
    lightboxVideo.pause();
    lightboxVideo.removeAttribute("src");
    lightboxVideo.load();
    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
}

document.querySelectorAll(".project-video, .video-frame").forEach(box => {
    const video = box.querySelector("video");
    if (!video) return;

    box.addEventListener("click", () => {
        const src = video.getAttribute("src") || video.currentSrc;
        video.pause();
        openLightbox(src);
    });
});

if (lightbox && lightboxClose) {
    lightboxClose.addEventListener("click", closeLightbox);
    lightbox.addEventListener("click", (e) => {
        if (e.target === lightbox) closeLightbox();
    });
    document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && lightbox.classList.contains("active")) {
            closeLightbox();
        }
    });
}

// ===== Pause des vidéos qui sortent de l'écran =====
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

// ===== Apparition des sections au défilement =====
const sectionObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            sectionObserver.unobserve(entry.target);
        }
    });
}, { threshold: 0 });

document.querySelectorAll(".section").forEach(section => {
    section.classList.add("reveal");
    sectionObserver.observe(section);
});