// Keep the original image links usable with no JavaScript or with a modified click.
const viewer = document.querySelector('.figure-viewer');
if (viewer && typeof viewer.showModal === 'function') {
  const image = viewer.querySelector('img');
  const fullSize = viewer.querySelector('a');
  const caption = viewer.querySelector('#figure-caption');
  const detail = viewer.querySelector('#figure-detail');
  const zoom = viewer.querySelector('.viewer-zoom');

  function setZoom(enlarged) {
    detail.classList.toggle('zoomed', enlarged);
    zoom.textContent = enlarged ? 'Fit' : 'Zoom in';
  }

  zoom.addEventListener('click', () => setZoom(!detail.classList.contains('zoomed')));
  image.addEventListener('click', event => {
    const x = event.offsetX / image.clientWidth;
    const y = event.offsetY / image.clientHeight;
    setZoom(!detail.classList.contains('zoomed'));
    // Center the selected part of the plot, including on touch screens.
    detail.scrollLeft = x * image.clientWidth - detail.clientWidth / 2;
    detail.scrollTop = y * image.clientHeight - detail.clientHeight / 2;
  });

  for (const link of document.querySelectorAll('.enlarge')) {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
      event.preventDefault();
      const figure = link.closest('figure');
      image.src = fullSize.href = link.href;
      image.alt = figure.querySelector('img').alt;
      caption.textContent = figure.querySelector('figcaption span').textContent;
      setZoom(false);
      viewer.showModal();
      viewer.scrollTop = 0;
    });
  }

  viewer.querySelector('.viewer-close').addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const rect = viewer.getBoundingClientRect();
    if (event.clientX < rect.left || event.clientX > rect.right ||
        event.clientY < rect.top || event.clientY > rect.bottom) viewer.close();
  });
}
