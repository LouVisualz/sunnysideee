/* Sunnyside Atlanta store: Tebex Headless shop, basket, FiveM sign-in and checkout on one page. */
(function () {
    'use strict';
    var S = window.STORE || {};
    var API = 'https://headless.tebex.io/api';
    var ACC = API + '/accounts/' + S.tebexToken;
    var KEY = 'ssatl_basket', PENDING = 'ssatl_pending_add';
    var PREVIEW = !S.tebexToken;
    var $ = function (s, r) { return (r || document).querySelector(s); };
    var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
    var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- helpers ---------- */
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
    function money(n, cur) {
        if (!Number(n)) return 'Free';
        try { return new Intl.NumberFormat('en-US', { style: 'currency', currency: cur || 'USD' }).format(n); }
        catch (e) { return Number(n).toFixed(2) + ' ' + (cur || ''); }
    }
    function store(k, v) { try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return null; } }
    function req(method, url, body) {
        return fetch(url, { method: method, headers: body ? { 'Content-Type': 'application/json', Accept: 'application/json' } : { Accept: 'application/json' }, body: body ? JSON.stringify(body) : undefined })
            .then(function (r) {
                return r.text().then(function (t) {
                    var d = null; try { d = t ? JSON.parse(t) : null; } catch (e) {}
                    if (!r.ok) throw new Error((d && (d.detail || d.title || d.message)) || 'Request failed (' + r.status + ')');
                    return d;
                });
            });
    }
    var toastTimer;
    function toast(msg, err) {
        var t = $('#toast'); t.textContent = msg; t.className = 'toast' + (err ? ' err' : ''); t.hidden = false;
        clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.hidden = true; }, 4200);
    }
    function home() { return location.origin + location.pathname; }
    var cartSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>';
    var tickSvg = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';

    /* ---------- static links from config ---------- */
    function wireLinks() {
        $$('.discord-link, #discordBtn, #live').forEach(function (a) { a.href = S.discord || '#'; });
        if (S.cfxJoin) {
            var url = 'https://cfx.re/join/' + S.cfxJoin;
            $$('.join-link').forEach(function (a) { a.href = url; a.hidden = false; });
            var play = $('#playLink'); if (play) { play.href = url; play.target = '_blank'; play.rel = 'noopener'; }
            $$('.join-only').forEach(function (e) { e.hidden = false; });
            $('#connectCmd').textContent = 'connect cfx.re/join/' + S.cfxJoin;
            $('#copyBtn').addEventListener('click', function () {
                var txt = $('#connectCmd').textContent;
                (navigator.clipboard ? navigator.clipboard.writeText(txt) : Promise.reject()).then(function () { toast('Copied. Paste it into F8 in FiveM.'); }, function () { toast('Select the line and copy it with Ctrl+C.'); });
            });
        }
        $('#footNote').textContent = S.footerNote || '';
        $('#year').textContent = new Date().getFullYear();
    }

    /* ---------- top bar, lights, snow ---------- */
    function topbar() {
        var bar = $('#topbar'), txt = $('#topText'), ann = S.announcement || {}, xmas = S.christmas || {};
        if (ann.text) {
            txt.innerHTML = esc(ann.text) + (ann.link ? ' <a href="' + esc(ann.link) + '">Shop now</a>' : '');
            bar.hidden = false;
        } else if (xmas.enabled) {
            var target = new Date(xmas.date).getTime();
            var tick = function () {
                var ms = target - Date.now();
                if (ms <= 0) { txt.textContent = 'Merry Christmas from Sunnyside Atlanta.'; return; }
                var d = Math.floor(ms / 864e5), h = Math.floor(ms / 36e5) % 24, m = Math.floor(ms / 6e4) % 60;
                txt.innerHTML = 'Happy holidays from Sunnyside Atlanta. <span class="cd">' + (d ? d + 'd ' : '') + h + 'h ' + m + 'm</span> to Christmas.';
            };
            tick(); setInterval(tick, 30000); bar.hidden = false;
        }
        if (xmas.enabled) {
            var l = $('#lights'), cols = ['#ff3a52', '#2fbf71', '#ffd166', '#f2f3f7'], html = '';
            for (var i = 0; i < 60; i++) html += '<i style="left:' + (i * 1.7 + .6) + '%;background:' + cols[i % 4] + ';box-shadow:0 0 10px ' + cols[i % 4] + ';animation-delay:' + (i % 5) * .45 + 's"></i>';
            l.innerHTML = html; l.hidden = false;
            snow();
        }
    }
    function snow() {
        var c = $('#snow'), x = c.getContext('2d'), flakes = [], w, h, running = true;
        function size() { w = c.width = c.offsetWidth; h = c.height = c.offsetHeight; }
        size(); addEventListener('resize', size);
        for (var i = 0; i < 70; i++) flakes.push({ x: Math.random(), y: Math.random(), r: Math.random() * 1.8 + .6, s: Math.random() * .3 + .15, d: Math.random() * 6 });
        new IntersectionObserver(function (e) { running = e[0].isIntersecting; if (running) requestAnimationFrame(draw); }).observe(c);
        function draw(t) {
            if (!running) return;
            x.clearRect(0, 0, w, h); x.fillStyle = 'rgba(255,255,255,.75)';
            flakes.forEach(function (f) {
                f.y += f.s / h * 2.2; if (f.y > 1) { f.y = -.02; f.x = Math.random(); }
                x.beginPath(); x.arc(f.x * w + Math.sin(t / 1600 + f.d) * 14, f.y * h, f.r, 0, 6.3); x.fill();
            });
            requestAnimationFrame(draw);
        }
    }

    /* ---------- header fold ---------- */
    function header() {
        var head = $('#head'), folded = false;
        var on = function () { var f = scrollY > 120; if (f !== folded) { folded = f; head.classList.toggle('folded', f); } };
        addEventListener('scroll', on, { passive: true }); on();
    }

    /* ---------- live Discord counts (real numbers from the invite) ---------- */
    /* Live counts from Discord's public invite API (no bot or token: a token must never be in a website).
       Refreshes every 60 s while the page is visible, and right away when the visitor comes back to the tab.
       Numbers count up/down smoothly to the new value. */
    function discordCounts() {
        var m = String(S.discord || '').match(/(?:discord\.gg|discord\.com\/invite)\/([\w-]+)/);
        if (!m) return;
        var url = 'https://discord.com/api/v10/invites/' + m[1] + '?with_counts=true';
        var f = new Intl.NumberFormat('en-US'), shown = { liveOnline: 0, liveMembers: 0 }, timer = null, last = 0;
        function roll(id, to) {
            var el = $('#' + id), from = shown[id]; shown[id] = to;
            if (!from || reduceMotion || from === to) { el.textContent = f.format(to); return; }
            var t0 = performance.now();
            (function step(t) {
                var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
                el.textContent = f.format(Math.round(from + (to - from) * e));
                if (k < 1) requestAnimationFrame(step);
            })(t0);
        }
        function pull() {
            last = Date.now();
            fetch(url, { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
                if (!d || !d.approximate_member_count) return;
                roll('liveOnline', d.approximate_presence_count || 0);
                roll('liveMembers', d.approximate_member_count);
                $('#live').hidden = false;
            }).catch(function () {});
        }
        function start() { clearInterval(timer); timer = setInterval(pull, 60000); }
        document.addEventListener('visibilitychange', function () {
            if (document.hidden) { clearInterval(timer); return; }
            if (Date.now() - last > 30000) pull();
            start();
        });
        pull(); start();
    }

    /* ---------- catalogue ---------- */
    var cats = [], pkgs = [], byId = {}, active = 'all';
    function load() {
        var get = PREVIEW ? Promise.resolve([]) : req('GET', ACC + '/categories?includePackages=1').then(function (d) { return d.data || []; });
        return get.then(function (list) {
            var hide = (S.hiddenCategories || []).map(function (s) { return String(s).toLowerCase(); });
            cats = list.filter(function (c) { return (c.packages || []).length && hide.indexOf(String(c.name).toLowerCase()) === -1; });
            pkgs = []; byId = {};
            cats.forEach(function (c) { c.packages.forEach(function (p) { if (byId[p.id]) return; p._cat = c.name; p._order = pkgs.length; byId[p.id] = p; pkgs.push(p); }); });
        });
    }
    function isSub(p) { return p.type === 'subscription'; }
    /* Tebex sends expiry_period: { count: 1, unit: 'week' } */
    function period(p) { var e = p.expiry_period || {}, u = e.unit || 'month'; return e.count > 1 ? e.count + ' ' + u + 's' : u; }
    function periodTag(p) { var e = p.expiry_period || {}, u = e.unit || 'month'; return e.count > 1 ? 'Every ' + period(p) : { day: 'Daily', week: 'Weekly', month: 'Monthly', year: 'Yearly' }[u] || 'Subscription'; }
    function per(p) { return isSub(p) ? ' <small>/ ' + esc(period(p)) + '</small>' : ''; }
    function priceHtml(p) {
        return (p.discount > 0 && p.base_price > p.total_price ? '<s>' + money(p.base_price, p.currency) + '</s>' : '') + money(p.total_price, p.currency) + per(p);
    }
    function img(p, alt) { return p.image ? '<img src="' + esc(p.image) + '" alt="' + esc(alt ? p.name : '') + '" loading="lazy">' : '<img src="/assets/img/tile.jpg" alt="" loading="lazy">'; }
    function addButton(p) {
        var inB = inBasket(p.id);
        return '<button type="button" class="btn ' + (inB ? 'in' : 'btn-red') + ' add" data-add="' + p.id + '" aria-label="' + (inB ? 'In your basket: ' : 'Add to basket: ') + esc(p.name) + '">' + (inB ? tickSvg : cartSvg) + '</button>';
    }
    function card(p) {
        var off = p.discount > 0 && p.base_price ? Math.round((1 - p.total_price / p.base_price) * 100) : 0;
        return '<article class="card" data-id="' + p.id + '">' +
            '<button type="button" class="open" data-open="' + p.id + '" aria-label="Details: ' + esc(p.name) + '"></button>' +
            (off > 0 ? '<span class="tag">-' + off + '%</span>' : '') + (isSub(p) ? '<span class="tag sub">' + esc(periodTag(p)) + '</span>' : '') +
            '<div class="media">' + img(p, true) + '</div>' +
            '<div class="body"><span class="cat">' + esc(p._cat) + '</span><h3>' + esc(p.name) + '</h3>' +
            '<div class="foot-row"><span class="price">' + priceHtml(p) + '</span>' + addButton(p) + '</div></div></article>';
    }
    function renderChips() {
        var html = '<button type="button" class="chip" role="tab" data-cat="all" aria-selected="' + (active === 'all') + '">Everything <em>' + pkgs.length + '</em></button>';
        cats.forEach(function (c) { html += '<button type="button" class="chip" role="tab" data-cat="' + esc(c.name) + '" aria-selected="' + (active === c.name) + '">' + esc(c.name) + ' <em>' + c.packages.length + '</em></button>'; });
        $('#chips').innerHTML = html;
        $('#footCats').innerHTML = '<a href="#shop">All packages</a>' + cats.slice(0, 7).map(function (c) { return '<a href="#shop" data-jump="' + esc(c.name) + '">' + esc(c.name) + '</a>'; }).join('');
    }
    function renderGrid() {
        var q = $('#search').value.trim().toLowerCase(), sort = $('#sort').value;
        var list = pkgs.filter(function (p) { return (active === 'all' || p._cat === active) && (!q || (p.name + ' ' + p._cat).toLowerCase().indexOf(q) !== -1); });
        list.sort(function (a, b) { return sort === 'low' ? a.total_price - b.total_price : sort === 'high' ? b.total_price - a.total_price : a._order - b._order; });
        $('#grid').innerHTML = list.map(card).join('');
        $('#noMatch').hidden = !!list.length || !pkgs.length;
        $('#chips').hidden = !pkgs.length;
        $('.tools').hidden = !pkgs.length;
        $('.shop-head p').hidden = !pkgs.length;
        if (!pkgs.length) $('#grid').innerHTML = '<div class="soon"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9Z"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/></svg>' +
            '<h3>Packages are coming soon</h3><p class="mute">The store is being stocked. Join the Discord to hear the moment it opens.</p>' +
            '<a class="btn btn-red" href="' + esc(S.discord || '#') + '" target="_blank" rel="noopener">Join our Discord</a></div>';
    }
    function renderPick() {
        var p = pkgs.filter(function (x) { return x.discount > 0; })[0] || pkgs[0];
        var el = $('#pick'); if (!p) return;
        el.innerHTML = img(p) + '<div><small>' + (p.discount > 0 ? 'On sale' : 'Popular pick') + '</small><b>' + esc(p.name) + '</b><span>' + priceHtml(p) + '</span></div>';
        el.setAttribute('aria-label', 'View ' + p.name);
        el.onclick = function () { openProduct(p.id); };
        el.hidden = false;
    }
    function shopEvents() {
        $('#chips').addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; active = b.getAttribute('data-cat'); renderChips(); renderGrid(); });
        $('#search').addEventListener('input', renderGrid);
        $('#sort').addEventListener('change', renderGrid);
        $('#footCats').addEventListener('click', function (e) { var a = e.target.closest('[data-jump]'); if (a) { active = a.getAttribute('data-jump'); renderChips(); renderGrid(); } });
        document.addEventListener('click', function (e) {
            var add = e.target.closest('[data-add]');
            if (add) { e.preventDefault(); if (inBasket(add.getAttribute('data-add'))) openDrawer(); else location.href = String(S.tebexDomain || 'https://sunnysideatlanta.tebex.io').replace(/\/$/, '') + '/package/' + add.getAttribute('data-add'); return; }
            var open = e.target.closest('[data-open]');
            if (open) openProduct(open.getAttribute('data-open'));
        });
    }

    /* ---------- product modal (deep link: #item-ID) ---------- */
    var lastFocus = null;
    function openProduct(id, noHash) {
        var p = byId[id]; if (!p) return;
        $('#mMedia').innerHTML = img(p, true);
        $('#mCat').textContent = p._cat;
        $('#mName').textContent = p.name;
        $('#mPrice').innerHTML = priceHtml(p);
        renderModalBuy(p);
        $('#mDesc').innerHTML = p.description || '<p>No description yet.</p>'; /* written by the server owner in Tebex */
        showLayer($('#modal'));
        if (!noHash) history.replaceState(null, '', '#item-' + id);
    }
    function renderModalBuy(p) {
        var inB = inBasket(p.id);
        $('#mBuy').innerHTML = inB ? '<button type="button" class="btn btn-ghost btn-lg btn-block" data-view-basket>In your basket. View basket</button>'
            : '<button type="button" class="btn btn-red btn-lg btn-block" data-add="' + p.id + '">' + cartSvg + 'Add to basket</button>' +
              (isSub(p) ? '<p class="fine" style="margin-top:10px">Renews every ' + esc(period(p)) + ' until you cancel.</p>' : '');
        var v = $('[data-view-basket]'); if (v) v.onclick = function () { closeLayers(); openDrawer(); };
    }

    /* ---------- layers: modal + drawer ---------- */
    function showLayer(el) {
        lastFocus = document.activeElement;
        $$('.modal, .drawer').forEach(function (x) { if (x !== el) x.hidden = true; });
        $('#scrim').hidden = false; el.hidden = false; document.body.classList.add('locked');
        var f = $('[data-close]', el); if (f) f.focus();
    }
    function closeLayers() {
        $$('.modal, .drawer').forEach(function (x) { x.hidden = true; });
        $('#scrim').hidden = true; document.body.classList.remove('locked');
        if (/^#item-/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search);
        if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function layers() {
        $('#scrim').addEventListener('click', closeLayers);
        $$('[data-close]').forEach(function (b) { b.addEventListener('click', closeLayers); });
        $('#modal').addEventListener('click', function (e) { if (e.target === this) closeLayers(); });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') closeLayers();
            if (e.key === 'Tab') {  /* keep focus inside an open layer */
                var open = $$('.modal:not([hidden]), .drawer:not([hidden])')[0]; if (!open) return;
                var f = $$('a[href], button:not([disabled]), input, select', open).filter(function (x) { return x.offsetParent; });
                if (!f.length) return;
                if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
                else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
            }
        });
        $('#cartBtn').addEventListener('click', openDrawer);
        $('#signBtn').addEventListener('click', function () { if (basket && basket.username) openDrawer(); else signIn(); });
    }

    /* ---------- basket ---------- */
    var basket = null;
    function loadBasket() {
        var id = store(KEY);
        if (!id || PREVIEW) return Promise.resolve(null);
        return req('GET', ACC + '/baskets/' + id).then(function (d) {
            if (d.data.complete) { store(KEY, null); return (basket = null); }
            return (basket = d.data);
        }).catch(function () { store(KEY, null); return (basket = null); });
    }
    function ensureBasket() {
        if (basket) return Promise.resolve(basket);
        return req('POST', ACC + '/baskets', { complete_url: home() + '?done=1', cancel_url: home(), complete_auto_redirect: true })
            .then(function (d) { store(KEY, d.data.ident); return (basket = d.data); });
    }
    function signIn() {
        if (PREVIEW) { toast('Sign-in works once the Tebex token is set.'); return Promise.resolve(); }
        return ensureBasket().then(function (b) {
            return req('GET', ACC + '/baskets/' + b.ident + '/auth?returnUrl=' + encodeURIComponent(home() + '?signed=1'));
        }).then(function (links) {
            var list = Array.isArray(links) ? links : (links.data || [links]);
            if (!list[0] || !list[0].url) throw new Error('FiveM sign-in is not available right now.');
            location.href = list[0].url;
        }).catch(function (e) { toast(e.message, true); });
    }
    function inBasket(id) { return !!(basket && (basket.packages || []).some(function (p) { return String(p.id) === String(id); })); }
    function addPackage(id, btn) {
        if (PREVIEW) return;
        if (btn) btn.classList.add('busy');
        ensureBasket().then(function (b) {
            if (!b.username) { try { sessionStorage.setItem(PENDING, id); } catch (e) {} toast('Sign in with FiveM so Tebex knows who gets it.'); setTimeout(signIn, 700); return; }
            return req('POST', API + '/baskets/' + b.ident + '/packages', { package_id: Number(id), quantity: 1 }).then(function (d) {
                basket = d.data; afterChange(); toast('Added to your basket.'); syncCreator();
                var c = $('#cartBtn'); c.classList.remove('bump'); void c.offsetWidth; c.classList.add('bump');
            });
        }).catch(function (e) { toast(e.message, true); }).then(function () { if (btn) btn.classList.remove('busy'); });
    }
    function removePackage(id) {
        return req('POST', API + '/baskets/' + basket.ident + '/packages/remove', { package_id: Number(id) }).then(function (d) { basket = d.data; afterChange(); });
    }
    function afterChange() {
        updateHeader(); renderGrid(); renderBasket();
        var openId = (location.hash.match(/^#item-(.+)$/) || [])[1];
        if (openId && byId[openId] && !$('#modal').hidden) renderModalBuy(byId[openId]);
    }
    function updateHeader() {
        var n = basket ? (basket.packages || []).reduce(function (a, p) { return a + ((p.in_basket && p.in_basket.quantity) || 1); }, 0) : 0;
        $('#cartCount').textContent = n;
        $('#cartBtn').setAttribute('aria-label', 'Open basket, ' + n + (n === 1 ? ' item' : ' items'));
        var sb = $('#signBtn');
        if (basket && basket.username) { sb.classList.add('signed'); sb.innerHTML = '<span class="dot"></span><span class="lbl">' + esc(basket.username) + '</span>'; sb.setAttribute('aria-label', 'Signed in as ' + basket.username); }
    }
    function openDrawer() { renderBasket(); showLayer($('#drawer')); }
    function renderBasket() {
        var body = $('#basketBody'), items = basket ? basket.packages || [] : [], cur = basket ? basket.currency : 'USD';
        var html = '';
        if (basket && basket.username) html += '<div class="signed-as"><span>Delivering to <b>' + esc(basket.username) + '</b></span><button type="button" id="signOut">Not you?</button></div>';
        else html += '<div class="signin-box"><p>Sign in with FiveM so Tebex can deliver to your character.</p><button type="button" class="btn btn-red btn-block" id="drawerSign">Sign in with FiveM</button></div>';
        if (!items.length) {
            html += '<div class="b-empty"><svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="M5 8h14l-1.2 11.1a2 2 0 0 1-2 1.9H8.2a2 2 0 0 1-2-1.9Z"/><path d="M9 11V7a3 3 0 0 1 6 0v4"/></svg>Your basket is empty. Pick something from the shop.</div>';
            body.innerHTML = html; $('#drawer .drawer-foot') && $('#drawer .drawer-foot').remove(); wireBasket(); return;
        }
        html += items.map(function (p) {
            var q = (p.in_basket && p.in_basket.quantity) || 1, price = p.in_basket ? p.in_basket.price : p.total_price, src = byId[p.id] || p;
            return '<div class="b-item">' + img(src) + '<div><b>' + esc(p.name) + '</b><span>' + (q > 1 ? q + ' × ' : '') + money(price, cur) + (isSub(src) ? ' / ' + esc(period(src)) : '') + '</span></div>' +
                '<button type="button" class="icon-btn" data-remove="' + p.id + '" aria-label="Remove ' + esc(p.name) + '">&times;</button></div>';
        }).join('');
        var coupons = basket.coupons || [];
        html += (coupons.length ? '<div class="coupons">' + coupons.map(function (c) { var code = c.code || c.coupon_code; return '<span class="coupon">' + esc(code) + '<button type="button" data-uncoupon="' + esc(code) + '" aria-label="Remove code ' + esc(code) + '">&times;</button></span>'; }).join('') + '</div>' : '') +
            '<form class="coupon-form" id="couponForm"><label class="sr" for="couponIn">Coupon or gift card</label><input id="couponIn" name="c" placeholder="Coupon or gift card" autocomplete="off" required><button class="btn btn-ghost" type="submit">Apply</button></form>';
        if (ccGroups().length) {
            var pick = ccPick();
            html += '<div class="cc-line">' + (pick ? 'Creator code: <b>' + esc(pick) + '</b>, your discount is applied at checkout. <button type="button" data-creator-go>Change</button>'
                : 'Get ' + esc(ccDeal()) + ' with a creator code. <button type="button" data-creator-go>Pick a code</button>') + '</div>';
        }
        body.innerHTML = html;
        var foot = $('#drawer .drawer-foot');
        if (!foot) { foot = document.createElement('div'); foot.className = 'drawer-foot'; $('#drawer').appendChild(foot); }
        foot.innerHTML = '<div class="total"><span>Total</span><b>' + money(basket.total_price, cur) + '</b></div>' +
            '<button type="button" class="btn btn-red btn-lg btn-block" id="checkoutBtn"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2"><rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/></svg>Check out with Tebex</button>' +
            '<p class="fine">Purchases are digital and cannot be refunded once delivered. Chargebacks lead to a permanent ban. <a href="#help" data-close-go>Read more</a></p>';
        wireBasket();
    }
    function wireBasket() {
        var d = $('#drawer');
        $$('[data-remove]', d).forEach(function (b) { b.onclick = function () { b.classList.add('busy'); removePackage(b.getAttribute('data-remove')).catch(function (e) { toast(e.message, true); }); }; });
        $$('[data-uncoupon]', d).forEach(function (b) { b.onclick = function () { coupon(b.getAttribute('data-uncoupon'), true); }; });
        var f = $('#couponForm'); if (f) f.onsubmit = function (e) { e.preventDefault(); coupon(f.c.value.trim()); };
        var s = $('#drawerSign'); if (s) s.onclick = function () { s.classList.add('busy'); signIn(); };
        var o = $('#signOut'); if (o) o.onclick = function () { store(KEY, null); basket = null; location.href = home(); };
        var c = $('#checkoutBtn'); if (c) c.onclick = checkout;
        var go = $('[data-close-go]', d); if (go) go.onclick = function () { closeLayers(); };
    }
    function coupon(code, remove) {
        if (!code) return;
        req('POST', ACC + '/baskets/' + basket.ident + '/coupons' + (remove ? '/remove' : ''), { coupon_code: code })
            .then(loadBasket).then(function () { afterChange(); toast(remove ? 'Code removed.' : 'Code applied.'); })
            .catch(function (e) { toast(e.message, true); });
    }
    function checkout() {
        var btn = $('#checkoutBtn');
        if (!basket.username) { signIn(); return; }
        btn.classList.add('busy');
        syncCreator().then(launchCheckout);
    }
    function launchCheckout() {
        var btn = $('#checkoutBtn');
        if (window.Tebex && Tebex.checkout) {
            Tebex.checkout.init({ ident: basket.ident, theme: 'dark', colors: [{ name: 'primary', color: S.brand.primary }, { name: 'secondary', color: S.brand.secondary }] });
            Tebex.checkout.on('close', function () { btn.classList.remove('busy'); });
            Tebex.checkout.on('payment:complete', function () { location.href = home() + '?done=1'; });
            Tebex.checkout.launch();
        } else {
            req('GET', ACC + '/baskets/' + basket.ident).then(function (d) { location.href = (d.data.links && d.data.links.checkout) || ('https://pay.tebex.io/' + basket.ident); });
        }
    }

    /* ---------- creator codes ----------
       The shopper's pick is kept in the browser, then attached to the Tebex basket (Headless API
       creator-codes endpoint) whenever a basket exists: on add, on opening the basket and at checkout. */
    var CC = 'ssatl_creator', CC_SENT = 'ssatl_creator_sent';
    function ccGroups() { return (S.creatorCodes || []).filter(function (g) { return g && (g.codes || []).length; }); }
    function ccPick() { return store(CC) || ''; }
    function ccDeal() { return S.creatorDiscount ? String(S.creatorDiscount) : 'a discount'; }
    function renderCreators() {
        var groups = ccGroups(), sec = $('#creators');
        sec.hidden = !groups.length; $('#creatorsNav').hidden = !groups.length;
        if (!groups.length) return;
        var pick = ccPick();
        $('#ccDeal').textContent = ccDeal();
        $('#ccGroups').innerHTML = groups.map(function (g) {
            return '<div class="cc-group"><h3>' + esc(g.group) + '</h3><div class="cc-list">' + g.codes.map(function (c) {
                var on = pick.toLowerCase() === String(c).toLowerCase();
                return '<button type="button" class="cc' + (on ? ' on' : '') + '" data-creator="' + esc(c) + '" aria-pressed="' + on + '">' +
                    '<span class="cc-av" aria-hidden="true">' + esc(String(c).charAt(0).toUpperCase()) + '</span>' +
                    '<span class="cc-name"><b>' + esc(c) + '</b><small>' + esc(g.group.replace(/s$/, '')) + '</small></span>' +
                    '<span class="cc-act">' + (on ? tickSvg + 'Supporting' : 'Use code') + '</span></button>';
            }).join('') + '</div></div>';
        }).join('');
        $('#ccCurrent').innerHTML = pick ? 'Supporting <b>' + esc(pick) + '</b> <button type="button" data-creator-clear>Remove</button>' : '';
    }
    function setCreator(code) {
        store(CC, code || null);
        renderCreators(); renderBasket();
        toast(code ? 'Creator code ' + code + ' saved. Your discount is applied at checkout.' : 'Creator code removed.');
        syncCreator();
    }
    function syncCreator() {
        if (PREVIEW || !basket || !basket.ident) return Promise.resolve();
        var want = ccPick(), sent = store(CC_SENT) || '', key = basket.ident + ':' + want;
        if (sent === key) return Promise.resolve();
        var base = ACC + '/baskets/' + basket.ident + '/creator-codes';
        var oldCode = sent.indexOf(basket.ident + ':') === 0 ? sent.slice(basket.ident.length + 1) : '';
        var call = want ? req('POST', base, { creator_code: want })
                        : (oldCode ? req('POST', base + '/remove') : Promise.resolve());
        return call.then(function () { store(CC_SENT, key); })
            .catch(function (e) { if (want) toast('Creator code ' + want + ': ' + e.message, true); });
    }
    function creatorEvents() {
        document.addEventListener('click', function (e) {
            var b = e.target.closest('[data-creator]');
            if (b) { var c = b.getAttribute('data-creator'); setCreator(ccPick().toLowerCase() === c.toLowerCase() ? '' : c); return; }
            if (e.target.closest('[data-creator-clear]')) setCreator('');
            if (e.target.closest('[data-creator-go]')) { closeLayers(); location.hash = '#creators'; }
        });
    }

    /* ---------- boot ---------- */
    function returnFlags() {
        var q = new URLSearchParams(location.search);
        if (q.get('done') === '1') { store(KEY, null); basket = null; toast('Thank you! Your purchase is on its way. Reconnect to the city if it does not show up.'); }
        if (q.has('done') || q.has('signed')) history.replaceState(null, '', location.pathname + location.hash);
        return q.get('signed') === '1';
    }
    function boot() {
        wireLinks(); topbar(); header(); layers(); shopEvents(); discordCounts(); creatorEvents(); renderCreators();
        $('#previewNote').hidden = !PREVIEW;
        var signed = returnFlags();
        Promise.all([load(), loadBasket()]).then(function () {
            renderChips(); renderGrid(); renderPick(); updateHeader(); syncCreator();
            var pend = null; try { pend = sessionStorage.getItem(PENDING); sessionStorage.removeItem(PENDING); } catch (e) {}
            if (signed && basket && basket.username) { toast('Signed in as ' + basket.username + '.'); if (pend && byId[pend]) addPackage(pend); }
            var m = location.hash.match(/^#item-(.+)$/); if (m && byId[m[1]]) openProduct(m[1], true);
        }).catch(function (e) {
            $('#grid').innerHTML = '<p class="empty" style="grid-column:1/-1">The shop could not load (' + esc(e.message) + '). ' +
                (S.tebexDomain ? '<a class="btn btn-ghost btn-sm" href="' + esc(S.tebexDomain) + '">Open the Tebex store</a>' : 'Please try again in a minute.') + '</p>';
        });
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
