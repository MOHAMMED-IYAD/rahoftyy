document.addEventListener('DOMContentLoaded', () => {
    const lightbox = document.getElementById('lightbox'), img = document.getElementById('lightboxImage');
    document.querySelectorAll('.gallery-item').forEach(item => item.addEventListener('click', () => {
        const src = item.dataset.image;
        img.src = src;
        img.onerror = () => { lightbox.classList.remove('active'); alert(document.documentElement.lang === 'ar' ? 'أضف الصورة أولًا داخل assets/images/ ثم حدّث المسار في index.html.' : 'Add the image inside assets/images/ and update its path in index.html first.') };
        lightbox.classList.add('active');
    }));
    document.getElementById('lightboxClose')?.addEventListener('click', () => lightbox.classList.remove('active'));
    lightbox?.addEventListener('click', e => { if (e.target === lightbox) lightbox.classList.remove('active') });
});
