/* RSS Rev3, 2026-11-29: synchronize Zendesk visibility with the whole intro lifecycle. */
define([], function () {
    'use strict';

    return function (config, element) {
        var hero = element;
        var video = hero.querySelector('.rss-home-hero__video');
        var skipButton = hero.querySelector('[data-rss-video-skip]');
        var isMobile = window.matchMedia('(max-width: 767px)').matches;
        var videoUrl = isMobile ?
            hero.getAttribute('data-rss-video-mobile') :
            hero.getAttribute('data-rss-video-desktop');
        var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        var started = false;
        var completed = false;
        var helpTimer;
        var helpAttempts = 0;

        function syncHelpVisibility() {
            window.clearTimeout(helpTimer);
            if (typeof window.zE === 'function') {
                window.zE('webWidget', completed ? 'show' : 'hide');
                return;
            }
            // Read the current completion state when Zendesk eventually loads.
            // Never queue a stale hide after an end, skip, or autoplay failure.
            helpAttempts += 1;
            if (helpAttempts < 480) {
                helpTimer = window.setTimeout(syncHelpVisibility, 250);
            }
        }

        function alignSkipTarget() {
            var width, height, scale;
            if (!video || !video.videoWidth || !video.videoHeight) {
                return;
            }
            width = hero.clientWidth;
            height = hero.clientHeight;
            scale = Math.min(width / video.videoWidth, height / video.videoHeight);
            hero.style.setProperty('--rss-video-top', ((height - video.videoHeight * scale) / 2) + 'px');
            hero.style.setProperty('--rss-video-right', ((width - video.videoWidth * scale) / 2) + 'px');
        }

        function getCookie(name) {
            var prefix = name + '=';
            var parts = document.cookie ? document.cookie.split(';') : [];
            var i;
            var item;

            for (i = 0; i < parts.length; i += 1) {
                item = parts[i].trim();
                if (item.indexOf(prefix) === 0) {
                    return decodeURIComponent(item.substring(prefix.length));
                }
            }

            return null;
        }

        function showPodiums() {
            var firstPanel;

            if (completed) {
                return;
            }

            completed = true;
            document.body.classList.remove('rss-intro-playing');
            syncHelpVisibility();

            if (skipButton) {
                skipButton.hidden = true;
                if (document.activeElement === skipButton) {
                    firstPanel = hero.querySelector('.rss-home-hero__panel');
                }
            }
            hero.classList.remove('rss-home-hero--video-playing');
            hero.classList.add('rss-home-hero--video-complete');

            if (firstPanel) {
                firstPanel.focus();
            }

            if (video) {
                video.pause();
                window.setTimeout(function () {
                    video.removeAttribute('src');
                    video.load();
                }, 220);
            }
        }

        function startVideo() {
            var playPromise;

            if (started || completed) {
                return;
            }

            started = true;

            if (!video || !videoUrl || reduceMotion) {
                showPodiums();
                return;
            }

            video.muted = true;
            video.playsInline = true;
            video.addEventListener('playing', function () {
                if (completed) {
                    video.pause();
                    return;
                }
                alignSkipTarget();

                hero.classList.add('rss-home-hero--video-playing');
                if (skipButton) {
                    skipButton.hidden = false;
                }
            }, {once: true});
            video.addEventListener('ended', showPodiums, {once: true});
            video.addEventListener('error', showPodiums, {once: true});
            video.addEventListener('abort', showPodiums, {once: true});
            video.setAttribute('src', videoUrl);
            video.load();

            playPromise = video.play();

            if (playPromise && typeof playPromise.catch === 'function') {
                playPromise.catch(showPodiums);
            }
        }

        if (video) {
            video.addEventListener('loadedmetadata', alignSkipTarget);
            if (window.ResizeObserver) {
                new ResizeObserver(alignSkipTarget).observe(hero);
            } else {
                window.addEventListener('resize', alignSkipTarget);
            }
        }

        if (skipButton) {
            skipButton.addEventListener('click', showPodiums);
        }

        if (!video || !videoUrl || reduceMotion) {
            showPodiums();
            return;
        }

        document.body.classList.add('rss-intro-playing');
        syncHelpVisibility();

        if (document.getElementById('rss-cookie-consent') &&
            getCookie('cookienotice') === null) {
            window.addEventListener('rss:cookie-consent-resolved', startVideo, {once: true});
            return;
        }

        startVideo();
    };
});
