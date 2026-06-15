document.addEventListener('DOMContentLoaded', () => {
    const scriptURL = 'https://script.google.com/macros/s/AKfycbyB-EvmZZgQX1FyhPPRnWqMeyOv1uL6ZwLMEb0kbBZKhvh8bdI0Ic8U3kTn5qKDcQfx/exec';
    const openBtn = document.getElementById('open-btn');
    const coverPage = document.getElementById('cover-page');
    const mainContent = document.getElementById('main-content');
    const bottomNav = document.getElementById('bottom-nav');
    const heroSection = document.querySelector('.hero-section');
    const heroEnd = document.getElementById('hero-end');
    const youtubePlayerElement = document.getElementById('youtube-player');
    const musicToggle = document.getElementById('music-toggle');
    const youtubeVideoId = 'LywpoPDAaKA';
    let youtubePlayer = null;
    let youtubeReady = false;
    let musicIsPlaying = false;
    let shouldPlayWhenReady = false;

    function setMusicButtonState(isPlaying) {
        if (!musicToggle) return;

        musicIsPlaying = isPlaying;
        musicToggle.classList.toggle('is-playing', isPlaying);
        musicToggle.innerHTML = isPlaying
            ? '<i class="fa-solid fa-pause"></i>'
            : '<i class="fa-solid fa-music"></i>';
    }

    function playYoutubeMusic() {
        if (!musicToggle) return;

        shouldPlayWhenReady = true;
        musicToggle.classList.remove('hidden');

        if (youtubeReady && youtubePlayer && typeof youtubePlayer.playVideo === 'function') {
            youtubePlayer.playVideo();
            setMusicButtonState(true);
        }
    }

    function pauseYoutubeMusic() {
        shouldPlayWhenReady = false;

        if (youtubePlayer && typeof youtubePlayer.pauseVideo === 'function') {
            youtubePlayer.pauseVideo();
        }

        setMusicButtonState(false);
    }

    function loadYoutubePlayer() {
        if (!youtubePlayerElement) return;

        window.onYouTubeIframeAPIReady = () => {
            youtubePlayer = new YT.Player('youtube-player', {
                videoId: youtubeVideoId,
                playerVars: {
                    controls: 0,
                    loop: 1,
                    modestbranding: 1,
                    playlist: youtubeVideoId,
                    playsinline: 1,
                    rel: 0
                },
                events: {
                    onReady: () => {
                        youtubeReady = true;
                        if (shouldPlayWhenReady) playYoutubeMusic();
                    },
                    onStateChange: (event) => {
                        if (event.data === YT.PlayerState.PLAYING) {
                            setMusicButtonState(true);
                        } else if (event.data === YT.PlayerState.PAUSED || event.data === YT.PlayerState.ENDED) {
                            setMusicButtonState(false);
                        }
                    }
                }
            });
        };

        if (window.YT && window.YT.Player) {
            window.onYouTubeIframeAPIReady();
            return;
        }

        const tag = document.createElement('script');
        tag.src = 'https://www.youtube.com/iframe_api';
        document.head.appendChild(tag);
    }

    function updateBottomNavVisibility() {
        if (!bottomNav || !mainContent || mainContent.classList.contains('hidden')) return;

        const thresholdElement = heroEnd || heroSection;
        const heroBottom = thresholdElement
            ? thresholdElement.offsetTop + thresholdElement.offsetHeight
            : window.innerHeight;
        bottomNav.classList.toggle('hidden', window.scrollY < heroBottom - 1);
    }

    function saveCurrentScrollPosition() {
        sessionStorage.setItem('invitationScrollY', String(window.scrollY));
    }

    document.querySelectorAll('[data-save-scroll]').forEach(link => {
        link.addEventListener('click', saveCurrentScrollPosition);
    });

    window.addEventListener('scroll', updateBottomNavVisibility, { passive: true });
    window.addEventListener('resize', updateBottomNavVisibility);
    loadYoutubePlayer();

    if (musicToggle) {
        musicToggle.addEventListener('click', () => {
            if (!musicIsPlaying) {
                playYoutubeMusic();
            } else {
                pauseYoutubeMusic();
            }
        });
    }

    if (openBtn) {
        openBtn.addEventListener('click', () => {
            coverPage.classList.add('slide-up');

            setTimeout(() => {
                mainContent.classList.remove('hidden');
                coverPage.style.display = 'none';
                updateBottomNavVisibility();
                playYoutubeMusic();
            }, 800);
        });
    }

    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.get('opened') === 'true' || window.location.hash === '#main' || window.location.hash === '#rsvp' || window.location.hash === '#gift') {
        coverPage.style.display = 'none';
        mainContent.classList.remove('hidden');

        const savedScrollY = Number(sessionStorage.getItem('invitationScrollY') || 0);
        if (savedScrollY > 0) {
            requestAnimationFrame(() => {
                window.scrollTo(0, savedScrollY);
                updateBottomNavVisibility();
            });
        } else {
            updateBottomNavVisibility();
        }

        if (musicToggle) musicToggle.classList.remove('hidden');
    }

    // SPA HASH ROUTING LOGIC
    const rsvpPage = document.getElementById('page-rsvp');
    const giftPage = document.getElementById('page-gift');

    function handleHashChange() {
        const hash = window.location.hash;

        // Save scroll position before hiding main page
        if ((hash === '#rsvp' || hash === '#gift') && !mainContent.classList.contains('hidden')) {
            saveCurrentScrollPosition();
        }

        if (hash === '#rsvp') {
            mainContent.classList.add('hidden');
            if (giftPage) giftPage.classList.add('hidden');
            if (rsvpPage) {
                rsvpPage.classList.remove('hidden');
                window.scrollTo(0, 0);
            }
        } else if (hash === '#gift') {
            mainContent.classList.add('hidden');
            if (rsvpPage) rsvpPage.classList.add('hidden');
            if (giftPage) {
                giftPage.classList.remove('hidden');
                window.scrollTo(0, 0);
            }
        } else {
            // Main page
            if (rsvpPage) rsvpPage.classList.add('hidden');
            if (giftPage) giftPage.classList.add('hidden');
            if (coverPage.style.display === 'none') {
                mainContent.classList.remove('hidden');

                // Restore scroll position when returning
                const savedScrollY = Number(sessionStorage.getItem('invitationScrollY') || 0);
                if (savedScrollY > 0) {
                    requestAnimationFrame(() => {
                        window.scrollTo(0, savedScrollY);
                        updateBottomNavVisibility();
                    });
                } else {
                    updateBottomNavVisibility();
                }
            }
        }
    }
    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Run on init


    const revealElements = document.querySelectorAll('.hero-section > *, .card-details, .profile-separator');
    revealElements.forEach(el => el.classList.add('reveal'));

    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, { threshold: 0.15 });

        revealElements.forEach(el => revealObserver.observe(el));
    } else {
        revealElements.forEach(el => el.classList.add('is-visible'));
    }

    const rsvpContainer = document.getElementById('rsvp-container');
    if (rsvpContainer) {
        function normalizeRsvp(row) {
            return {
                name: row.name || row.NAMA || '',
                attendance: row.attendance || row.STATUS || '',
                guests: row.guests || row.JUMLAH || '',
                timestamp: row.timestamp || row.TIMESTAMP || ''
            };
        }

        function escapeHtml(value) {
            return String(value)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;')
                .replace(/'/g, '&#039;');
        }

        function renderRsvpList(rsvpList) {
            const normalizedList = rsvpList
                .map(normalizeRsvp)
                .filter(rsvp => rsvp.name);

            rsvpContainer.innerHTML = '';

            if (normalizedList.length === 0) {
                rsvpContainer.innerHTML = '<p style="text-align: center; color: var(--text-light);">Belum ada konfirmasi kehadiran.</p>';
                return;
            }

            normalizedList.slice().reverse().forEach(rsvp => {
                const el = document.createElement('div');
                el.className = 'rsvp-entry';

                let statusLabel = 'Masih Ragu';
                let statusColor = '#f0ad4e';
                if (rsvp.attendance === 'hadir') {
                    statusLabel = 'Hadir';
                    statusColor = 'var(--leaf-green)';
                } else if (rsvp.attendance === 'tidak_hadir') {
                    statusLabel = 'Tidak Hadir';
                    statusColor = 'var(--terracotta)';
                }

                el.innerHTML = `
                    <div class="rsvp-name">${escapeHtml(rsvp.name)}</div>
                    <div class="rsvp-meta">
                        <span style="color: ${statusColor}; font-weight: bold;">${statusLabel}</span>
                        <span>${escapeHtml(rsvp.guests)} Orang</span>
                    </div>
                `;
                rsvpContainer.appendChild(el);
            });
        }

        function loadRsvpsFromSheet() {
            const callbackName = `renderRsvpFromSheet_${Date.now()}`;
            const script = document.createElement('script');

            window[callbackName] = (data) => {
                const rsvpList = Array.isArray(data) ? data : data.data || [];
                localStorage.setItem('rsvpList', JSON.stringify(rsvpList));
                renderRsvpList(rsvpList);
                delete window[callbackName];
                script.remove();
            };

            script.onerror = () => {
                const localRsvpList = JSON.parse(localStorage.getItem('rsvpList') || '[]');
                renderRsvpList(localRsvpList);
                delete window[callbackName];
                script.remove();
            };

            script.src = `${scriptURL}?callback=${callbackName}&t=${Date.now()}`;
            document.body.appendChild(script);
        }

        rsvpContainer.innerHTML = '<p style="text-align: center; color: var(--text-light);">Memuat daftar kehadiran...</p>';
        loadRsvpsFromSheet();
    }

    // RSVP Form Submission & Gift Copying Logic
    const rsvpForm = document.getElementById('rsvpForm');
    if (rsvpForm) {
        const btn = document.getElementById('submitBtn');
        const defaultBtnText = btn.innerHTML;

        function saveLocalRsvp() {
            const name = document.getElementById('name').value;
            const attendance = document.getElementById('attendance').value;
            const guests = document.getElementById('guests').value;
            const rsvpList = JSON.parse(localStorage.getItem('rsvpList') || '[]');

            rsvpList.push({ name, attendance, guests, timestamp: new Date().toISOString() });
            localStorage.setItem('rsvpList', JSON.stringify(rsvpList));
        }

        function showSuccessAndReturn() {
            saveLocalRsvp();
            const toast = document.getElementById('toast');
            document.getElementById('toast-message').innerText = "Terima kasih! RSVP berhasil dikirim.";
            toast.classList.add('show');

            // Reload RSVPs dynamically
            const rsvpContainerLocal = document.getElementById('rsvp-container');
            if (rsvpContainerLocal) {
                const localRsvpList = JSON.parse(localStorage.getItem('rsvpList') || '[]');
                renderRsvpList(localRsvpList);
            }

            setTimeout(() => {
                toast.classList.remove('show');
                window.location.hash = '#main';
            }, 2000);
        }

        function submitToGoogleSheet() {
            const payload = {
                NAMA: document.getElementById('name').value,
                STATUS: document.getElementById('attendance').value,
                JUMLAH: document.getElementById('guests').value,
                TIMESTAMP: new Date().toISOString()
            };

            return fetch(scriptURL, {
                method: 'POST',
                mode: 'no-cors',
                body: JSON.stringify(payload)
            });
        }

        rsvpForm.addEventListener('submit', (e) => {
            e.preventDefault();
            btn.innerHTML = 'Mengirim... <i class="fa-solid fa-spinner fa-spin"></i>';
            btn.disabled = true;

            submitToGoogleSheet()
                .then(showSuccessAndReturn)
                .catch(error => {
                    console.error('Error!', error.message);
                    alert('Maaf, RSVP belum berhasil dikirim ke Google Sheet. Silakan cek koneksi lalu coba lagi.');
                    btn.innerHTML = defaultBtnText;
                    btn.disabled = false;
                });
        });
    }

    window.copyRekening = function (rek) {
        navigator.clipboard.writeText(rek).then(() => {
            const toast = document.getElementById('toast');
            document.getElementById('toast-message').innerText = "Nomor rekening disalin!";
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 2500);
        }).catch(err => {
            console.error('Failed to copy: ', err);
            alert('Gagal menyalin nomor rekening');
        });
    };

    const targetDate = new Date('2026-06-24T08:00:00+07:00').getTime();

    function updateCountdown() {
        const daysEl = document.getElementById('days');
        if (!daysEl) return;

        const now = new Date().getTime();
        const distance = targetDate - now;

        if (distance < 0) {
            daysEl.innerText = '00';
            document.getElementById('hours').innerText = '00';
            document.getElementById('minutes').innerText = '00';
            document.getElementById('seconds').innerText = '00';
            return;
        }

        const days = Math.floor(distance / (1000 * 60 * 60 * 24));
        const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((distance % (1000 * 60)) / 1000);

        daysEl.innerText = days.toString().padStart(2, '0');
        document.getElementById('hours').innerText = hours.toString().padStart(2, '0');
        document.getElementById('minutes').innerText = minutes.toString().padStart(2, '0');
        document.getElementById('seconds').innerText = seconds.toString().padStart(2, '0');
    }

    setInterval(updateCountdown, 1000);
    updateCountdown();

    const canvas = document.getElementById('canvas-bg');
    const ctx = canvas.getContext('2d');
    let width;
    let height;

    function resize() {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
    }

    window.addEventListener('resize', resize);
    resize();

    class FallingAccent {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height - height;
            this.size = Math.random() * 8 + 6;
            this.speedY = Math.random() * 0.95 + 0.45;
            this.speedX = Math.random() * 0.8 - 0.4;
            this.type = Math.random() > 0.42 ? 'petal' : 'leaf';
            const colors = this.type === 'petal'
                ? ['#f7b8c4', '#ffd6df', '#f3a7ad', '#fff2f4']
                : ['#8fbd94', '#a7cfb6', '#6f9f76', '#c8dfb7'];
            this.color = colors[Math.floor(Math.random() * colors.length)];
            this.angle = Math.random() * 360;
            this.spin = Math.random() * 0.035 - 0.0175;
            this.sway = Math.random() * Math.PI * 2;
        }

        update() {
            this.y += this.speedY;
            this.x += this.speedX + Math.sin(this.sway) * 0.65;
            this.angle += this.spin;
            this.sway += 0.025;

            if (this.y > height + this.size) {
                this.y = -this.size;
                this.x = Math.random() * width;
            }
            if (this.x > width + this.size) {
                this.x = -this.size;
            } else if (this.x < -this.size) {
                this.x = width + this.size;
            }
        }

        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate(this.angle);
            ctx.fillStyle = this.color;
            ctx.globalAlpha = this.type === 'petal' ? 0.45 : 0.38;

            if (this.type === 'petal') {
                ctx.beginPath();
                ctx.moveTo(0, -this.size);
                ctx.bezierCurveTo(this.size * 0.78, -this.size * 0.35, this.size * 0.62, this.size * 0.72, 0, this.size);
                ctx.bezierCurveTo(-this.size * 0.62, this.size * 0.72, -this.size * 0.78, -this.size * 0.35, 0, -this.size);
                ctx.fill();
            } else {
                ctx.beginPath();
                ctx.ellipse(0, 0, this.size * 0.42, this.size, 0, 0, Math.PI * 2);
                ctx.fill();
                ctx.strokeStyle = 'rgba(92, 75, 65, 0.22)';
                ctx.lineWidth = 1;
                ctx.beginPath();
                ctx.moveTo(0, -this.size * 0.7);
                ctx.lineTo(0, this.size * 0.78);
                ctx.stroke();
            }

            ctx.restore();
        }
    }

    const fallingAccents = [];
    for (let i = 0; i < 20; i++) {
        fallingAccents.push(new FallingAccent());
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (const accent of fallingAccents) {
            accent.update();
            accent.draw();
        }

        requestAnimationFrame(animate);
    }

    animate();
});
