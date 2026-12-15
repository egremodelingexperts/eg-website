document.querySelectorAll<HTMLElement>("[data-carousel]").forEach((carousel) => {
  const slides = Array.from(carousel.querySelectorAll<HTMLElement>("[data-slide]"));
  const dots = Array.from(carousel.querySelectorAll<HTMLButtonElement>("[data-dot]"));
  const status = carousel.querySelector<HTMLElement>("[data-status]");
  let current = 0;

  const show = (index: number) => {
    current = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      slide.hidden = slideIndex !== current;
    });
    dots.forEach((dot, dotIndex) => {
      dot.setAttribute("aria-current", String(dotIndex === current));
    });
    if (status) status.textContent = `Image ${current + 1} of ${slides.length}`;
  };

  carousel.querySelector("[data-previous]")?.addEventListener("click", () => show(current - 1));
  carousel.querySelector("[data-next]")?.addEventListener("click", () => show(current + 1));
  dots.forEach((dot, index) => dot.addEventListener("click", () => show(index)));
  carousel.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      show(current - 1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      show(current + 1);
    }
  });
});
