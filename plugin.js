// Буратино 3.17 · Lampa · ES5
(function () {
    'use strict';
    if (window.myOnlineV1) return;
    window.myOnlineV1 = true;
    var archive = 'https://archive.org/';
    var catalogKey = 'myonline_catalog_v1';
    var enc = encodeURIComponent;

    function notify(message) { Lampa.Noty.show(message); }
    function menu(title, items, back) {
        Lampa.Select.show({
            title: title, items: items, onBack: back,
            onSelect: function (item) { item.run(); }
        });
    }
    function option(title, run) {
        return { title: String(title).replace(/[<>]/g, ''), run: run };
    }
    var brand = 'Буратино 3.17';
    // Lampa uses the saved extension entry for the name in Settings.
    function nameInstalledPlugin() {
        var plugins = window.Lampa && Lampa.Plugins;
        if (!plugins || typeof plugins.get !== 'function' || typeof plugins.save !== 'function') return;
        var changed = false;
        plugins.get().forEach(function (entry) {
            var url = entry && entry.url;
            if (typeof url !== 'string') return;
            if (!/^https?:\/\/(?:cdn\.jsdelivr\.net\/gh\/a-nemilov\/tvplugin@[^/]+|a-nemilov\.github\.io\/tvplugin)\/(?:install|plugin)\.js(?:[?#]|$)/i.test(url)) return;
            if (entry.name) return;
            entry.name = 'Буратино';
            changed = true;
        });
        if (changed) plugins.save();
    }
    nameInstalledPlugin();
    var puppet = '<svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12Q11 -3 22 7l6 7-20 4 4-8-6 3M10 13l15-3M15 6l5-1M9 18l-3 7 5-1-1 5 5-1 1 6-5 4h17l-5-5c3-1 4-4 4-7l11-4-12-1-1-6M20 28q2 3 6 1M15 22c-5-3-5 6 0 5"/><circle cx="21.5" cy="20" r="1.55" stroke="none" fill="currentColor"/><circle cx="4" cy="14" r="2.3" fill="currentColor"/></svg>';
    var teaStyles = [
        '.tea-room{position:relative;height:100%;overflow:hidden;color:#fff;background:#0b1316;line-height:1.3}',
        '.tea-art,.tea-shade{position:absolute;inset:0;top:0;left:0;width:100%;height:100%;object-fit:cover;object-position:50% 24%}',
        '.tea-shade{background:linear-gradient(90deg,#0b1316 0%,rgba(11,19,22,.78) 42%,rgba(11,19,22,.25)),linear-gradient(0deg,#0b1316 8%,rgba(11,19,22,.79) 57%,transparent)}',
        '.tea-inner{position:relative;box-sizing:border-box;height:100%;padding:2em 4% 0;display:flex;flex-direction:column}',
        '.tea-brand,.tea-tools,.tea-line,.tea-layout{display:flex;align-items:center}',
        '.tea-brand{font-size:.94em;font-weight:600;color:#f6d799}.tea-brand svg{width:1.6em;height:1.6em;margin-right:.65em}',
        '.tea-title{font-size:2.25em;font-weight:700;margin:.23em 0 .12em;white-space:nowrap;text-overflow:ellipsis;overflow:hidden}',
        '.tea-summary,.tea-caption,.tea-label{color:#c7d1d2;font-size:.88em}',
        '.tea-tools{align-items:center;margin:.85em 0;padding-right:.25em;flex-shrink:0}.tea-tool{min-width:0;flex:1;margin-right:.65em;padding:.6em .9em;background:rgba(39,51,55,.95);border-radius:.55em;cursor:pointer}',
        '.tea-tool:last-child{margin-right:0}.tea-tool strong,.tea-name,.tea-caption{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
        '.tea-tool strong{font-size:1.04em}.tea-label{font-size:.78em;margin-bottom:.18em}.tea-label:after{content:"▾";float:right}',
        '.tea-layout{flex:1;min-height:0;align-items:flex-start}.tea-side{flex:0 0 17%;margin-right:1.5em;max-height:100%;overflow:auto}.tea-poster{display:block;width:100%;max-height:52vh;border-radius:.68em;object-fit:cover}.tea-service,.tea-refresh{padding:.5em .7em;border-radius:.55em;background:#273337;cursor:pointer;text-align:center}.tea-service{margin-top:.55em;font-size:.85em}.tea-refresh{display:flex;align-items:center;justify-content:center;flex:0 0 2.4em;height:2.4em;box-sizing:border-box;padding:0;font-size:1em;line-height:1}.tea-refresh .tea-loader{display:block}',
        '.tea-list{flex:1;min-width:0;height:100%;overflow:auto;padding:0 .25em 2em;box-sizing:border-box;scrollbar-width:none}.tea-list::-webkit-scrollbar{display:none}',
        '.tea-line{padding:.82em 1em;margin-bottom:.45em;border-radius:.55em;background:#202c30;cursor:pointer;min-height:2.5em}',
        '.tea-tool[data-tea="source"],.tea-tool[data-tea="voice"],.tea-tool[data-tea="quality"]{flex:0 1 auto;max-width:33%}.tea-tool[data-tea="retry"],.tea-refresh{margin-left:auto}.tea-line.tea-stream{min-height:0;padding:.38em .7em;margin-bottom:.26em}.tea-stream .tea-caption{margin-top:0;font-size:.78em}.tea-stream .tea-name{font-size:1em}',
        '.tea-tools .tea-compact{display:flex;align-items:center;box-sizing:border-box;height:2.4em;min-height:0;padding:0 .95em;line-height:1;white-space:nowrap}.tea-compact .tea-filter-text{min-width:0;overflow:hidden;text-overflow:ellipsis}.tea-compact .tea-filter-arrow{flex:none;margin-left:.5em}.tea-room .tea-filter-active:not(.focus){background:#394744;box-shadow:inset 0 0 0 1px #b59b63;color:#ffe5ad}',
        '.tea-tools.tea-season-tools{margin:1.15em 0}.tea-tools .tea-gear{margin-left:auto}.tea-tools .tea-refresh+.tea-gear{margin-left:.4em}.tea-layout{align-items:flex-start}.tea-side{padding-top:0}',
        '.tea-body{flex:1;min-width:0}.tea-name{font-weight:600;font-size:1.1em}.tea-caption{margin-top:.15em}.tea-tail{color:#f6d799;margin-left:1em;font-weight:600}',
        '.tea-room .selector.focus{background:#f8e1b6;color:#142024;box-shadow:none}.tea-room .focus .tea-caption,.tea-room .focus .tea-label,.tea-room .focus .tea-tail{color:#304245}',
        '.tea-room .selector.focus:after{display:none}.tea-line .time-line{position:relative;height:.2em;margin-top:.45em;border-radius:1em;overflow:hidden}',
        '.tea-room .tea-shade{background:linear-gradient(90deg,#0b1316 0%,rgba(11,19,22,.97) 65%,rgba(11,19,22,.91)),linear-gradient(0deg,#0b1316,transparent)}',
        '.tea-tool[data-tea="season"]{flex:0 0 auto;width:auto}.tea-room .tea-line.tea-watched{opacity:.5!important}.tea-room .tea-line.tea-watched.focus{opacity:.8!important}.tea-still{width:6em;height:3.4em;object-fit:cover;border-radius:.3em;margin-right:.8em}.tea-side-note{font-size:.8em;margin-top:.7em;color:#c7d1d2}.tea-synopsis{display:-webkit-box;-webkit-line-clamp:4;-webkit-box-orient:vertical;overflow:hidden}.tea-room .focus .time-line>div{background:#304245!important}',
        '.tea-status{padding:1em 0;color:#e0e9e8;display:flex;align-items:center;gap:.7em}.tea-loader{width:1.15em;height:1.15em;border:.14em solid rgba(246,215,153,.3);border-top-color:#f6d799;border-radius:50%;animation:tea-spin .8s linear infinite;flex:0 0 auto}@keyframes tea-spin{to{transform:rotate(360deg)}}'
    ].join('\n');
    $('<style>').text(teaStyles).appendTo('head');
    function attach(e) {
        if (e.type !== 'complite' || !e.data || !e.data.movie) return;
        var root = e.object.activity.render();
        if (root.find('.view--myonline').length) return;
        var button = $('<div class="full-start__button selector view--myonline"></div>').append(puppet).append($('<span>').text(brand));
        button.on('hover:enter', function () {
            Lampa.Activity.push({ component:'tea_online', title:brand, movie:e.data.movie, url:'' });
        });
        var anchor = root.find('.view--torrent').first();
        if (!anchor.length) anchor = root.find('.full-start__button').first();
        if (anchor.length) anchor.after(button);
        else root.find('.full-start__buttons,.full-start-new__buttons').first().append(button);
    }
    function TeaScreen(object) {
        var self = this, m = object.movie, alive = true, running = false, focusKey = 'first';
        var button = $('<div class="tea-room"><div class="tea-shade"></div><div class="tea-inner"><div class="tea-title"></div><div class="tea-summary"></div><div class="tea-tools"></div><div class="tea-layout"><div class="tea-side"></div><div class="tea-list"></div></div></div></div>');
        var tools = button.find('.tea-tools'), list = button.find('.tea-list');
        function close() { if (alive && running) Lampa.Controller.toggle('content'); }
        function image(path, size) {
            if (!path) return '';
            if (/^https?:\/\//.test(path)) return path;
            return Lampa.TMDB && Lampa.TMDB.image ? Lampa.TMDB.image('t/p/' + size + path) : 'https://image.tmdb.org/t/p/' + size + path;
        }
        function picture(path, size, cls, container) {
            if (path) $('<img alt="">').addClass(cls).on('error', function () { $(this).remove(); })
                .attr('src', image(path, size)).prependTo(container);
        }
        function refocus() {
            if (!running || !alive) return;
            var selected = button.find('[data-tea="' + focusKey + '"]')[0] || list.find('.selector')[0] || tools.find('.selector')[0] ;
            Lampa.Controller.collectionSet(button);
            Lampa.Controller.collectionFocus(selected, button);
        }
        function alignList(row) {
            var viewport = list[0], bounds = viewport.getBoundingClientRect();
            var first = viewport.firstElementChild;
            if (!first || !viewport.clientHeight) return;
            var current = row.getBoundingClientRect();
            if (current.bottom > bounds.bottom) {
                first = row;
                while (first.previousElementSibling &&
                    current.bottom - first.previousElementSibling.getBoundingClientRect().top <= viewport.clientHeight) {
                    first = first.previousElementSibling;
                }
            } else if (current.top < bounds.top) {
                first = row;
            } else {
                while (first !== row && first.getBoundingClientRect().top < bounds.top - 1)
                    first = first.nextElementSibling;
            }
            var position = Math.max(0, viewport.scrollTop + first.getBoundingClientRect().top - bounds.top);
            var deficit = Math.ceil(position - (viewport.scrollHeight - viewport.clientHeight));
            if (deficit > 0) {
                var padding = parseFloat(window.getComputedStyle(viewport).paddingBottom) || 0;
                viewport.style.paddingBottom = (padding + deficit) + 'px';
            }
            viewport.scrollTop = position;
        }
        function control(el, id, fn) {
            el.attr('data-tea', id).on('hover:focus', function () {
                focusKey = id;
                if (this.parentNode !== list[0]) return;
                if (typeof el.data('episode') === 'object') showEpisodeNote(el.data('episode'));
                alignList(this);
            }).on('hover:enter', fn);
            return el;
        }
        function tool(label, value, id, fn) {
            var el = $('<div class="selector tea-tool"><div class="tea-label"></div><strong></strong></div>');
            el.find('.tea-label').text(label);
            el.find('strong').text(value);
            tools.append(control(el, id, fn));
        }
        function line(name, caption, tag, id, fn, ep, progress) {
            var el = $('<div class="selector tea-line"><div class="tea-body"><div class="tea-name"></div><div class="tea-caption"></div></div><div class="tea-tail"></div></div>');
            el.find('.tea-name').text(name);
            el.find('.tea-caption').text(caption);
            el.find('.tea-tail').text(tag);
            if (ep) {
                progress = progress || timeline(ep);
                if (progress.percent > 0 && progress.percent < 90 && Lampa.Timeline.render)
                    el.find('.tea-body').append(Lampa.Timeline.render(progress));
                if (id.indexOf('ep') === 0) {
                    el.data('episode', ep);
                    if (progress.percent >= 90) el.addClass('tea-watched');
                    picture(ep.still, 'w300', 'tea-still', el);
                }
            }
            if (id.indexOf('stream') === 0) el.addClass('tea-stream');
            list.append(control(el, id, fn));
            return el;
        }
        function updatePlugin() {
            notify('Проверяю обновление «Буратино»…');
            var xhr = new XMLHttpRequest();
            xhr.open('GET', 'https://api.github.com/repos/a-nemilov/tvplugin/commits/main?ts=' + Date.now(), true);
            xhr.timeout = 8000;
            xhr.onerror = xhr.ontimeout = function () { notify('Не удалось проверить обновление. Проверьте сеть.'); };
            xhr.onload = function () {
                var sha;
                try { sha = JSON.parse(xhr.responseText).sha; } catch (ignore) {}
                if (xhr.status < 200 || xhr.status >= 300 || !/^[0-9a-f]{40}$/.test(sha || '')) {
                    notify('Не удалось проверить обновление.');
                    return;
                }
                var previous = '';
                try { previous = localStorage.getItem('myonline_last_commit') || ''; } catch (ignore) {}
                if (sha === previous) {
                    notify('«Буратино» уже обновлён.');
                    return;
                }
                try { localStorage.setItem('myonline_last_commit', sha); } catch (ignore) {}
                notify('Обновление найдено. Перезапускаю Lampa…');
                setTimeout(function () { window.location.reload(); }, 900);
            };
            xhr.send();
        }
        function reset(message) {
            tools.removeClass('tea-season-tools').empty().append(control($('<div class="selector tea-refresh tea-gear" title="Настройки" aria-label="Настройки">⚙</div>'), 'service', serviceMenu));
            button.find('.tea-count,.tea-synopsis').empty();
            list.empty().css('padding-bottom', '');
        }
        function loading(message) {
            reset();
            var status = $('<div class="tea-status"><span class="tea-loader"></span><span></span></div>');
            status.find('span').last().text(message);
            tools.find('.tea-gear').before($('<div class="tea-refresh" aria-hidden="true"><span class="tea-loader"></span></div>'));
            status.find('.tea-loader').remove();
            list.append(status);
            refocus();
        }
        function backward() {
            if (mode === 'archive' && hadPrimary) return startSearch();
            if (mode === 'streams' && type === 'tv') {
                focusKey = 'ep' + currentEp.number;
                return showEpisodes();
            }
            Lampa.Activity.backward();
        }
        this.create = function () {
            picture(m.backdrop_path || m.poster_path, 'w1280', 'tea-art', button);
            var side = button.find('.tea-side');
            picture(m.poster_path, 'w342', 'tea-poster', side);
            side.append('<div class="tea-side-note tea-count"></div><div class="tea-side-note tea-synopsis"></div>');

            button.find('.tea-title').text(title);
            button.find('.tea-summary').text([year, type === 'tv' ? 'Сериал' : 'Фильм', original !== title ? original : ''].filter(Boolean).join('  ·  '));
            self.activity.loader(false);
            startSearch();
            return button;
        };
        this.render = function (js) { return js ? button[0] : button; };
        this.start = function () {
            running = true;
            function move(dir) {
                var row = list.find('[data-tea="' + focusKey + '"]')[0];
                if (dir === 'right' && row) return serviceMenu();
                if (dir === 'up' && row === list.find('.selector')[0] && row && tools.find('.selector').length) {
                    focusKey = tools.find('.selector').first().attr('data-tea');
                    return refocus();
                }
                if (Navigator.canmove(dir)) Navigator.move(dir);
                else if (dir === 'up') Lampa.Controller.toggle('head');
            }
            Lampa.Controller.add('content', {
                toggle:refocus, back:backward, up:function () {move('up');}, down:function () {move('down');},
                left:function () {move('left');}, right:function () {move('right');}
            });
            close();
        };
        this.pause = this.stop = function () { running = false; };
        this.destroy = function () { alive = running = false; generation++; jobsInFlight.slice().forEach(function (job) { job.abort(); }); button.remove(); };
        var title = m.title || m.name || '';
        var original = m.original_title || m.original_name || title;
        var type = m.first_air_date || m.number_of_seasons || !m.title && m.name ? 'tv' : 'movie';
        var key = 'myonline_url_' + type + '_' + (m.id || title);
        var jobsInFlight = [];
        function http() {
            var x = new XMLHttpRequest();
            jobsInFlight.push(x);
            x.addEventListener('loadend', function () {
                var i = jobsInFlight.indexOf(x);
                if (i >= 0) jobsInFlight.splice(i, 1);
            });
            return x;
        }
        function request(url, success, quiet, timeout) {
            var xhr = http();
            function fail(msg) { if (quiet) success(null, msg); else notify(msg); }
            if (!quiet) notify('Загрузка…');
            xhr.open('GET', url, true);
            xhr.timeout = timeout || (quiet ? 15000 : 18000);
            xhr.onerror = xhr.ontimeout = function () { fail('Нет ответа. Проверьте сеть и доступ CORS'); };
            xhr.onload = function () {
                if (xhr.status !== 200) return fail('Ошибка HTTP ' + xhr.status);
                var data;
                try { data = JSON.parse(xhr.responseText); }
                catch (err) { return fail('Ответ не в формате JSON'); }
                success(data);
            };
            xhr.send();
            return xhr;
        }

        function search() {
            mode = 'archive';
            var token = ++generation;
            var year = String(m.release_date || m.year || '').slice(0, 4);
            if (!/^\d{4}$/.test(year)) year = '';
            var runtime = parseFloat(m.runtime) || 0;
            var names = [original];
            if (title && title !== original) names.push(title);
            var found = [], candidates = [], errors = 0;
            function clean(s) {
                return String(s).toLowerCase().replace(/ё/g, 'е').replace(/[\s\u2010-\u2015.,:!?'"/_()\[\]-]+/g, ' ').trim();
            }
            function match(d) {
                if (!d.identifier || !d.title || (year && d.year && String(d.year) !== year)) return false;
                var t = clean(d.title);
                if (year && !d.year && !(names.some(function (name) { return clean(name) === t; })) && (' ' + t + ' ').indexOf(' ' + year + ' ') < 0) return false;
                return names.some(function (name) {
                    var n = clean(name);
                    if (!n || (t !== n && t.indexOf(n + ' ') !== 0)) return false;
                    return t.slice(n.length).trim().split(' ').every(function (word) {
                        return !word || word === year || /^(?:hd|full|4k|web|dl|dual|blu|ray|bluray|\d{3,4}p|\d+fps)$/.test(word);
                    });
                });
            }
            function parse(data, id) {
                var meta = data.metadata || {};
                if (meta['access-restricted-item'] === 'true' || !Array.isArray(data.files)) return;
                data.files.forEach(function (f) {
                    var seconds = String(f.length || '').split(':').reduce(function (n, part) { return n * 60 + Number(part); }, 0);
                    // Both Archive mirrors identify this non-MP4 payload as MPEG4.
                    if (f.sha1 === 'ff5b49a86c3067121d27c3157a0a080c3f315c82') return;
                    if (!isFinite(seconds) || seconds <= 0 || f.private || !/\.mp4$/i.test(f.name) ||
                        /trailer|sample|preview|extras|трейлер/i.test(f.name)) return;
                    if (runtime ? Math.abs(seconds / 60 - runtime) > Math.max(1, runtime * 0.06) : seconds < 3600) return;
                    var lang = String(meta.language || '').toLowerCase();
                    var label = {eng:'англ.', en:'англ.', ru:'рус.', rus:'рус.'}[lang] || 'язык не указан';
                    var h = Number(f.height) || 0;
                    found.push({
                        height: h, seconds: seconds, id: id, lang: label, hash: f.sha1,
                        url: archive + 'download/' + enc(id) + '/' + f.name.split('/').map(enc).join('/')
                    });
                });
            }

            loading('Поиск в Internet Archive…');
            function show() {
                if (!alive || token !== generation) return;
                var seen = {};
                var rows = found.sort(function (a,b) {return b.height-a.height;}).filter(function (r) {
                    var id = r.hash || r.url;
                    if (seen[id]) return false;
                    seen[id] = true;
                    return true;
                }).slice(0,6).map(function (r) {
                    return {source:'Internet Archive', voice:r.lang + ' · ' + Math.round(r.seconds / 60) + ' мин',
                        quality:r.height ? r.height + 'p' : 'MP4', url:r.url};
                });
                display(rows, {});
                mode = 'archive';
                if (errors && !rows.length) notify('Архив недоступен или ответил не полностью');
            }
            function batch(list, address, consume, next) {
                var cursor = 0, pending = list.length;
                if (!pending) return next();
                function worker() {
                    if (cursor >= list.length) return;
                    var item = list[cursor++];
                    request(address(item), function (data) {
                        if (token !== generation || !alive) return;
                        if (data) consume(data, item);
                        else errors++;
                        if (--pending) worker();
                        else next();
                    }, true);
                }
                for (var i = 0; i < Math.min(3, list.length); i++) worker();
            }
            batch(names, function (name) {
                var q = 'mediatype:movies AND title:"' + name.replace(/["\\]/g, ' ') + '" AND format:"MPEG4"';
                return archive + 'advancedsearch.php?q=' + enc(q) +
                    '&fl[]=identifier&fl[]=title&fl[]=year&sort[]=downloads%20desc&rows=100&output=json';
            }, function (data) {
                if (!data.response || !Array.isArray(data.response.docs)) { errors++; return; }
                data.response.docs.forEach(function (d) {
                    if (!match(d) || candidates.indexOf(d.identifier) >= 0) return;
                    if (year && (String(d.year) === year || clean(d.title).indexOf(year) >= 0)) candidates.unshift(d.identifier);
                    else candidates.push(d.identifier);
                });
            }, function () {
                batch(candidates.slice(0, 9), function (id) { return archive + 'metadata/' + enc(id); }, parse, show);
            });
        }
        function edit(storage, label, start) {
            Lampa.Input.edit({ title: label, value: Lampa.Storage.get(storage, ''), free: true }, function (input) {
                close();
                if (typeof input !== 'string') return;
                var url = input.trim();
                if (url && !/^https?:\/\/[^\s/]+(?:\/\S*)?$/i.test(url)) return notify('Нужна ссылка HTTP или HTTPS');
                Lampa.Storage.set(storage, url);
                if (url) start(url);
            });
        }
        function extraSources(movie, callback) {
            var id = movie.id, imdb = movie.imdb_id || (movie.external_ids || {}).imdb_id;
            var kp = movie.kinopoisk_id || movie.kp_id, title = movie.title || movie.original_title || '';
            var pending = 2, rows = [], stopped = false;
            var timer = setTimeout(finish, 12000);
            function finish() {
                if (stopped) return;
                stopped = true;
                clearTimeout(timer);
                callback(rows);
            }
            function complete() {
                if (!--pending) finish();
            }
            function read(url, ms, done) {
                if (stopped) return;
                var x = http(), sent = false;
                function end(text) {
                    if (sent || stopped || !alive) return;
                    sent = true;
                    done(text);
                }
                try {
                    x.open('GET', url, true);
                    x.timeout = ms;
                    x.onerror = x.ontimeout = x.onabort = function () { end(''); };
                    x.onload = function () { end(x.status === 200 ? x.responseText : ''); };
                    x.send();
                } catch (e) { end(''); }
            }
            function parse(text) {
                try { return JSON.parse(text); } catch (e) { return null; }
            }
            function collaps(code) {
                var ref = /^tt\d+$/.test(code) ? 'imdb/' + code : /^\d+$/.test(kp) ? 'kp/' + kp : '';
                if (!ref) return complete();
                read('https://api.kinogram.best/embed/' + ref, 3500, function (html) {
                    var body = html.split('makePlayer({').pop();
                    var hls = /\bsource\s*:\s*\{[^{}]*?\bhls\s*:\s*("[^"]+")/.exec(body);
                    var url = hls && parse(hls[1]);
                    if (!url || !/^https:\/\/[^\s/]+\/\S+\.m3u8(?:\?\S*)?$/i.test(url) || /blocked:\s*true/.test(body)) return complete();
                    var names = /"names"\s*:\s*(\[[^\]]*\])/.exec(body);
                    var tracks = names && parse(names[1]);
                    read(url, 3500, function (m3u) {
                        if (/^#EXTM3U/.test(m3u) && /#EXT-X-STREAM-INF|#EXTINF/.test(m3u)) {
                            rows.push({url:url, quality:'Авто', voice:Array.isArray(tracks) ? tracks.join(' / ') : 'Дорожки плеера', source:'Collaps'});
                        }
                        complete();
                    });
                });
            }
            if (movie.first_air_date || movie.number_of_seasons || movie.media_type === 'tv' || !title) return finish();
            var q = [], params = {id:id, imdb_id:imdb, kinopoisk_id:kp, title:title, original_title:movie.original_title || title,
                serial:0, year:String(movie.release_date || movie.year || '').slice(0,4), rchtype:'cors'};
            Object.keys(params).forEach(function (k) {
                if (params[k] || params[k] === 0) q.push(k + '=' + encodeURIComponent(params[k]));
            });
            read('https://app.bwa.ad/lite/rutubemovie?' + q.join('&'), 10500, function (text) {
                var data = parse(text), found = [];
                if (data && Array.isArray(data.streams)) data.streams.forEach(function (s) {
                    if (s && typeof s.url === 'string' && /^https:\/\/[^\s/]+\/\S+\.(?:m3u8|mp4)(?:\?\S*)?$/i.test(s.url)) {
                        found.push({url:s.url, quality:s.quality || 'Авто', voice:s.voice || 'Основная', source:'RutubeMovie'});
                    }
                });
                rows = found.concat(rows);
                if (found.length) {
                    clearTimeout(timer);
                    timer = setTimeout(finish, 1600);
                }
                complete();
            });
            if (imdb || kp || !/^\d+$/.test(id) || (movie.source && movie.source !== 'tmdb')) return collaps(imdb);
            try {
                var tmdb = Lampa.TMDB;
                if (!tmdb || !tmdb.api || !tmdb.key) return complete();
                read(tmdb.api('movie/' + id + '/external_ids?api_key=' + tmdb.key()), 3000, function (text) {
                    collaps((parse(text) || {}).imdb_id);
                });
            } catch (e) { complete(); }
        }
        function animeSources(movie, callback) {
            movie = movie || {};
            var api = 'https://anilibria.top/api/v1/';
            var titles = [], keys = [], index = 0;
            var year = parseInt(movie.first_air_date || movie.release_date || movie.year, 10);
            var media = movie.media_type || movie.type;
            var series = media === 'tv' || !!movie.first_air_date || !!movie.number_of_seasons;
            var film = !series && (media === 'movie' || !!movie.release_date);

            function key(text) {
                return String(text || '').toLowerCase().replace(/ё/g, 'е')
                    .replace(/[^a-z0-9а-яіїєґ\u3040-\u30ff\u3400-\u9fff]+/g, '');
            }
            [movie.title, movie.name, movie.original_title, movie.original_name].forEach(function (title) {
                if (typeof title !== 'string') return;
                title = title.trim().replace(/\s*\((?:19|20)\d\d\)$/, '');
                var normalized = key(title);
                if (normalized && keys.indexOf(normalized) < 0) {
                    keys.push(normalized);
                    titles.push(title);
                }
            });

            function get(path, done) {
                var xhr, sent = false;
                function finish(data) {
                    if (sent) return;
                    sent = true;
                    done(data);
                }
                try {
                    xhr = http();
                    xhr.open('GET', api + path, true);
                    xhr.timeout = 5000;
                    xhr.onerror = xhr.onabort = xhr.ontimeout = function () { finish(null); };
                    xhr.onload = function () {
                        var data = null;
                        if (xhr.status === 200) {
                            try { data = JSON.parse(xhr.responseText); } catch (ignore) {}
                        }
                        finish(data);
                    };
                    xhr.send();
                } catch (error) {
                    finish(null);
                }
            }

            function matches(release) {
                if (!release || !/^\d+$/.test(release.id) || release.is_blocked_by_geo ||
                    release.is_blocked_by_copyrights || (year && Number(release.year) !== year)) return false;
                var type = release.type && release.type.value;
                if ((series && type === 'MOVIE') || (film && type && type !== 'MOVIE')) return false;
                var name = release.name || {};
                return [name.main, name.english, name.alternative].some(function (label) {
                    return typeof label === 'string' && keys.indexOf(key(label)) !== -1;
                });
            }

            function search() {
                if (index >= titles.length) return callback([]);
                var query;
                try { query = encodeURIComponent(titles[index++]); } catch (error) { return search(); }
                get('app/search/releases?query=' + query, function (list) {
                    if (!Array.isArray(list)) return callback([]);
                    var found = list.filter(matches);
                    if (!found.length) return search();
                    if (found.length !== 1) return callback([]);
                    get('anime/releases/' + found[0].id, function (release) {
                        if (!matches(release) || release.id !== found[0].id ||
                            !Array.isArray(release.episodes)) return callback([]);
                        var rows = [], isMovie = release.type && release.type.value === 'MOVIE';
                        release.episodes.forEach(function (ep) {
                            if (!ep || !(Number(ep.ordinal) > 0) || !isFinite(ep.ordinal)) return;
                            [1080, 720, 480].forEach(function (quality) {
                                var url = ep['hls_' + quality];
                                if (typeof url !== 'string' ||
                                    !/^https:\/\/[a-z0-9.-]+\/[^?#\s]+\.m3u8(?:\?[^\s]*)?$/i.test(url)) return;
                                rows.push({
                                    url: url, quality: quality, voice: 'AniLibria', source: 'AniLibria',
                                    season: isMovie ? 0 : 1, episode: isMovie ? 0 : Number(ep.ordinal)
                                });
                            });
                        });
                        callback(rows.sort(function (a, b) {
                            return a.episode - b.episode || b.quality - a.quality;
                        }));
                    });
                });
            }
            search();
        }
        function qualityRank(row) {
            var q = String(row.quality || '');
            if (/4k|uhd/i.test(q)) return 2160;
            var size = /(?:^|[^0-9])(\d{3,4})\s*[x×]\s*(\d{3,4})/i.exec(q);
            var label = /(?:^|[^0-9])(\d{3,4})(?:p|$)/i.exec(q);
            return size ? +size[2] : label ? +label[1] : 0;
        }
        var year = String(m.first_air_date || m.release_date || m.year || '').slice(0, 4);
        var imdb = m.imdb_id || (m.external_ids || {}).imdb_id || '';
        var mode = 'loading', hadPrimary = false, generation = 0, seasons = {}, seasonIds = [], season = 1;
        var currentEp, streams = [], library = [], anime = [], cache = {}, filters = {};
        var prefKey = 'tea_pref_' + type + '_' + (m.id || title);
        var pref = Lampa.Storage.get(prefKey, {}) || {};
        function qLabel(r) {
            var q = String(r.quality || 'Авто');
            return /^\d+$/.test(q) ? q + 'p' : q;
        }
        function timeline(ep) {
            var seed = ep.number ? [ep.season, ep.season > 10 ? ':' : '', ep.number, original].join('') : original;
            return Lampa.Timeline.view(Lampa.Utils.hash(seed), {card:m, season:ep.season, episode:ep.number});
        }
        function sorted(rows, preferred) {
            function score(r) {
                return (r.voice === preferred.voice ? 100000 : 0) + (qLabel(r) === preferred.quality ? 20000 : 0) +
                    (r.source === preferred.source ? 500 : 0) + qualityRank(r);
            }
            return rows.slice().sort(function (a,b) {return score(b) - score(a);});
        }
        function payload(ep, selected, rows) {
            var quality = {};
            rows.forEach(function (r) {
                if (r.source === selected.source && r.voice === selected.voice && /^\d{3,4}p$/.test(qLabel(r))) quality[qLabel(r)] = r.url;
            });
            var data = { title:title + (ep.number ? ' · S' + ep.season + ' E' + ep.number : ''),
                url:selected.url, card:m, timeline:timeline(ep), season:ep.season, episode:ep.number };
            if (Object.keys(quality).length > 1) data.quality = quality;
            return data;
        }
        function launch(r) {
            var ep = currentEp;
            pref = {source:r.source, voice:r.voice, quality:qLabel(r), season:ep.season, number:ep.number};
            Lampa.Storage.set(prefKey, pref);
            var first = payload(ep, r, streams);
            var playlist = [first];
            if (ep.number) {
                var upcoming = seasons[ep.season].filter(function (next) {
                    return next.number > ep.number;
                });
                playlist = playlist.concat(upcoming.map(function (next) {
                    var cell = {title:title + ' · S' + next.season + ' E' + next.number, timeline:timeline(next)};
                    cell.season = next.season;
                    cell.episode = next.number;
                    cell.url = function (done) {
                        var playing = Lampa.Player.playdata && Lampa.Player.playdata();
                        resolveEpisode(next, false, function (rows) {
                            if (!alive || (playing && Lampa.Player.playdata() !== playing)) return;
                            if (!rows.length) {
                                if (Lampa.Player.close) Lampa.Player.close();
                                focusKey = 'ep' + next.number;
                                showEpisodes();
                                notify('Серия ' + next.number + ' пока недоступна');
                                return;
                            } else {
                                var choice = sorted(rows, pref)[0];
                                var data = payload(next, choice, rows);
                                Object.keys(data).forEach(function (k) {cell[k] = data[k];});
                                pref.number = next.number;
                                Lampa.Storage.set(prefKey, pref);
                            }
                            done();
                        });
                    };
                    return cell;
                }));
            }
            Lampa.Player.playlist(playlist);
            Lampa.Player.play(first);
        }
        function options(label, values, callback, selected, format) {
            menu(label, values.map(function (v) {
                var item = option(format ? format(v) : v, function () {
                    callback(v);
                    close();
                });
                item.selected = v === selected;
                return item;
            }), close);
        }
        function seasonTool() {
            var seasonButton = compactFilter('Сезон ' + season);
            tools.addClass('tea-season-tools').prepend(control(seasonButton, 'season', function () {
                options('Сезон', seasonIds, function (id) { season = +id; focusKey = 'first'; showEpisodes(); });
            }));
        }
        var seasonMetadata = {};
        function showEpisodeNote(ep) {
            button.find('.tea-synopsis').text(ep && ep.overview || '');
        }
        function loadSeasonMetadata(number) {
            var tmdb = Lampa.TMDB;
            if (seasonMetadata[number] || !tmdb || !tmdb.api || !tmdb.key ||
                !/^\d+$/.test(m.id) || ['tmdb', 'cub'].indexOf(m.source || 'tmdb') < 0) return;
            seasonMetadata[number] = true;
            request(tmdb.api('tv/' + m.id + '/season/' + number + '?language=ru-RU&api_key=' + enc(tmdb.key())), function (data) {
                if (!alive || !data || !Array.isArray(data.episodes)) return;
                var entries = {};
                data.episodes.forEach(function (ep) { entries[ep.episode_number] = ep; });
                (seasons[number] || []).forEach(function (ep) {
                    var details = entries[ep.number];
                    if (!details) return;
                    ep.name = details.name || ep.name;
                    ep.still = details.still_path;
                    ep.runtime = details.runtime;
                    ep.overview = details.overview;
                });
                if (mode === 'episodes' && season === number) showEpisodes();
            }, true, 5000);
        }
        function showEpisodes() {
            generation++;
            mode = 'episodes';
            reset();
            seasonTool();
            var episodes = seasons[season];
            if (focusKey === 'first') {
                var next = episodes.filter(function (ep) {
                    var percent = timeline(ep).percent || 0;
                    return percent > 0 && percent < 90;
                })[0] || episodes.filter(function (ep) { return (timeline(ep).percent || 0) < 90; })[0] || episodes[0];
                focusKey = 'ep' + next.number;
            }
            button.find('.tea-summary').text([year, 'Серий: ' + episodes.length].filter(Boolean).join('  ·  '));
            episodes.forEach(function (ep) {
                var known = cache[ep.season + '-' + ep.number];
                var best = known && known.rows.length ? sorted(known.rows, pref)[0] : null;
                var state = timeline(ep);
                var progress = state.percent || 0;
                var details = [ep.runtime ? ep.runtime + ' мин' : '', best ? qLabel(best) + ' · ' + best.voice : '',
                    progress > 0 && progress < 90 ? Math.floor(progress) + '% · продолжить' : ''];
                line(ep.number + '. ' + (ep.name || 'Серия ' + ep.number), details.filter(Boolean).join(' · '),
                    progress >= 90 ? '✓' : '›', 'ep' + ep.number, function () {
                        openEpisode(ep, false);
                    }, ep, state);
            });
            button.find('.tea-count').text('Просмотрено ' + list.find('.tea-watched').length + ' из ' + episodes.length);
            refocus();
            loadSeasonMetadata(season);
        }
        var episodeReport;
        function openEpisode(ep, waitAll) {
            var ticket = ++generation;
            currentEp = ep;
            episodeReport = null;
            mode = 'streams';
            loading('Ищу озвучки · Серия ' + ep.number + '…');
            resolveEpisode(ep, waitAll, function (rows, report) {
                if (!alive || generation !== ticket) return;
                episodeReport = report;
                display(rows, ep);
            });
        }
        function display(rows, ep) {
            mode = 'streams';
            currentEp = ep;
            filters = {};
            streams = sorted(rows.filter(function (r) { return r && /^https?:\/\/\S+$/i.test(r.url); }), pref);
            focusKey = 'first';
            draw();
        }
        function voiceLabel(voice) {
            var text = voice || 'Основная';
            text = text.replace(/^\s*\(RU\)\s*/i, '');
            var prefix = /^(MVO|МВО|DUB|Дубляж)\s*\|\s*(.+)$/i.exec(text);
            if (!prefix) return {name:text, kind:''};
            return {name:prefix[2], kind:/^(MVO|МВО)$/i.test(prefix[1]) ? 'многоголосый' : 'дубляж'};
        }
        function isFavorite(row) {
            return pref.voice === row.voice && pref.quality === qLabel(row) && pref.source === row.source;
        }
        function displayOrder(a, b) {
            return Number(isFavorite(b)) - Number(isFavorite(a)) || qualityRank(b) - qualityRank(a);
        }
        function compactFilter(label) {
            return $('<div class="selector tea-tool tea-compact"></div>')
                .append($('<span class="tea-filter-text"></span>').text(label))
                .append($('<span class="tea-filter-arrow" aria-hidden="true">▾</span>'));
        }
        var bitrateCache = Object.create(null);
        function hlsBitrate(row, done) {
            if (!/^https?:\/\/[^\s]+\.m3u8(?:[?#]|$)/i.test(row.url)) return;
            var key = JSON.stringify([row.url, qLabel(row)]);
            var cached = bitrateCache[key];
            if (cached) {
                if (cached.waiters) cached.waiters.push(done);
                else done(cached.value);
                return;
            }
            var entry = bitrateCache[key] = {waiters:[done]};
            var xhr = http();
            function finish(value) {
                if (!entry.waiters) return;
                var callbacks = entry.waiters;
                entry.waiters = null;
                entry.value = value;
                callbacks.forEach(function (callback) { callback(value); });
            }
            xhr.open('GET', row.url, true);
            xhr.timeout = 4000;
            xhr.onerror = xhr.ontimeout = xhr.onabort = function () { finish(0); };
            xhr.onprogress = function (event) { if (event.loaded > 65536) xhr.abort(); };
            xhr.onload = function () {
                if (xhr.status !== 200 || !/^#EXTM3U/.test(xhr.responseText)) return finish(0);
                var levels = xhr.responseText.match(/^#EXT-X-STREAM-INF:.*$/gm) || [];
                var height = qualityRank(row);
                var matching = levels.filter(function (level) {
                    var size = /RESOLUTION=\d+x(\d+)/i.exec(level);
                    return size && +size[1] === height;
                });
                var level = matching.length === 1 ? matching[0] : !height && levels.length === 1 ? levels[0] : '';
                var bandwidth = /(?:^|[:,])AVERAGE-BANDWIDTH=(\d+)/.exec(level) ||
                    /(?:^|[:,])BANDWIDTH=(\d+)/.exec(level);
                finish(bandwidth ? +bandwidth[1] : 0);
            };
            xhr.send();
        }
        function draw() {
            reset();
            var ep = currentEp;
            if (ep.number) showEpisodeNote(ep);
            button.find('.tea-summary').text([year, ep.number ? 'Сезон ' + ep.season + '  ·  Серия ' + ep.number : 'Фильм',
                ep.name || ''].filter(Boolean).join('  ·  '));
            function value(r, k) { return k === 'quality' ? qLabel(r) : r[k] || 'Основная'; }
            var visible = streams;
            ['source','voice','quality'].forEach(function (field, index, fields) {
                var label = ['Источник','Озвучка','Качество'][index], values = ['Все'];
                visible.forEach(function (r) {
                    var v = value(r, field);
                    if (values.indexOf(v) < 0) values.push(v);
                });
                if (values.length < 2) return;
                var selected = filters[field] || 'Все';
                var filter = compactFilter(label + ': ' + (field === 'voice' ? voiceLabel(selected).name : selected));
                if (filters[field]) filter.addClass('tea-filter-active');
                tools.find('.tea-gear').before(control(filter, field, function () {
                    options(label, values, function (v) {
                        filters[field] = v === 'Все' ? '' : v;
                        fields.slice(index + 1).forEach(function (k) { filters[k] = ''; });
                        draw();
                    }, selected, field === 'voice' ? function (v) { return voiceLabel(v).name; } : null);
                }));
                if (filters[field]) visible = visible.filter(function (r) { return value(r, field) === filters[field]; });
            });
            var groups = Object.create(null);
            visible.slice().sort(displayOrder).forEach(function (r) {
                var key = JSON.stringify([r.source, r.voice || 'Основная']);
                if (!groups[key]) groups[key] = {row:r, qualities:[]};
                var labels = groups[key].qualities, quality = qLabel(r);
                if (labels.indexOf(quality) === -1) labels.push(quality);
            });
            Object.keys(groups).forEach(function (key, i) {
                var group = groups[key], r = group.row, voice = voiceLabel(r.voice);
                var caption = [r.source, voice.kind, isFavorite(r) ? 'Ваш выбор' : ''].filter(Boolean).join(' · ');
                var quality = qLabel(r) + (group.qualities.length > 1 ? ' +' : '');
                var card = line(voice.name, caption, quality + '  ▷', 'stream' + i,
                    function () { launch(r); }, i === 0 && ep.number ? ep : null);
                if (i < 4) hlsBitrate(r, function (rate) {
                    if (!alive || !rate) return;
                    var label = (rate / 1000000).toFixed(1).replace('.', ',');
                    card.find('.tea-caption').text(caption + ' · ' + label + ' Мбит/с');
                });
            });
            if (!visible.length) list.append($('<div class="tea-status">').text('Нет доступных вариантов. Повторите поиск.'));
            refreshButton(function () {
                if (ep.number) openEpisode(ep, true);
                else startSearch();
            });
            if (!ep.number && !streams.some(function (r) { return r.source === 'Internet Archive'; })) line('Internet Archive', 'Поиск по названию и году', '›', 'archive', search);
            refocus();
        }
        function refreshButton(retry) {
            var refresh = $('<div class="selector tea-refresh" title="Повторить поиск" aria-label="Повторить поиск">↻</div>');
            tools.find('.tea-gear').before(control(refresh, 'retry', retry));
        }
        function serviceMenu() {
            var items = [];
            if (mode === 'streams' && currentEp.number && episodeReport) {
                items.push(option('Ответы источников', showEpisodeReport));
            }
            var episode = mode === 'streams' && currentEp && currentEp.number ? currentEp : null;
            var query = title + (year ? ' ' + year : '');
            if (episode) query += ' сезон ' + episode.season + ' серия ' + episode.number;
            items.push(option('Искать в ВК Видео ↗', function () {
                window.location.assign('https://vkvideo.ru/search?q=' + enc(query));
            }));
            var autoNext = String(Lampa.Storage.field('playlist_next')) === 'true';
            items.push(option('Автопереход: ' + (autoNext ? 'включён' : 'выключен'), function () {
                Lampa.Storage.set('playlist_next', !autoNext);
                serviceMenu();
            }));
            items.push(option('Обновить плагин', function () {
                close();
                updatePlugin();
            }));
            menu('Настройки', items, close);
        }
        function showEpisodeReport() {
        var location = window.location;
        var host = location.host ? location.protocol + '//' + location.host : location.protocol;
        var details = [
            'Lampa · ' + host,
            'Карточка · ' + (m.source || '—') + ' ' + (m.id || '—') + ' · ' + (year || '—'),
            'IMDb · ' + (imdb || '—') + ' / КП · ' + (m.kinopoisk_id || m.kp_id || '—')
        ];
        menu('Ответы источников', details.concat(episodeReport).map(function (result) {
            return option(result, close);
        }), serviceMenu);
        }
        function resolveEpisode(ep, waitAll, done) {
            var id = ep.season + '-' + ep.number;
            var hit = cache[id];
            if (!waitAll && hit && Date.now() - hit.time < 180000) return done(hit.rows, hit.report);
            var local = anime.concat(library).filter(function (r) { return +r.season === ep.season && +r.episode === ep.number; });
            if (local.length && !waitAll) return done(local);
            function complete(rows, report) {
                var all = local.concat(rows);
                if (all.length) cache[id] = {time:Date.now(), rows:all, report:report};
                done(all, report);
            }
            var season = ep.season;
            var providers = ['VideoDB', 'Kinogo', 'Zetflix', 'VeoVeo', 'Filmix', 'Kinotochka'];
            var pending = providers.length, variants = [], failed = 0, report = {};
            var finished = false, jobs = [];
            function present() {
                if (finished) return;
                finished = true;
                jobs.forEach(function (job) { if (job.readyState !== 4) job.abort(); });
                variants.sort(function (a,b) {
                    return providers.indexOf(a.source) - providers.indexOf(b.source);
                });

                if (failed && !variants.length && !local.length && alive) notify('Не все источники ответили');
                complete(variants, providers.map(function (name) { return name + ' · ' + report[name]; }));
            }
            function queryProviders(searchTitle) {
                var params = {id:m.id, imdb_id:imdb, kinopoisk_id:m.kinopoisk_id || m.kp_id,
                    title:searchTitle, original_title:original, serial:1, year:year,
                    rchtype:'cors', season:season, episode:ep.number};
                var query = Object.keys(params).filter(function (k) { return params[k]; })
                    .map(function (k) { return k + '=' + enc(params[k]); }).join('&');
                providers.forEach(function (provider) {
                    jobs.push(request('https://app.bwa.ad/lite/' + provider.toLowerCase() + '?' + query, function (data, error) {
                        var before = variants.length;
                        if (!data || !Array.isArray(data.streams)) failed++;
                        else data.streams.forEach(function (stream) {
                            if (!stream || !/^https:\/\/[^\s/]+\/\S+/i.test(stream.url)) return;
                            variants.push({source:provider, voice:stream.voice || 'Основная',
                                quality:stream.quality || 'Авто', url:stream.url,
                                season:season, episode:ep.number});
                        });
                        var count = variants.length - before;
                        report[provider] = error || (count ? 'Вариантов: ' + count :
                            data && Array.isArray(data.streams) && data.streams.length ? 'Ссылки не подошли' : 'Нет вариантов');
                        if (!--pending) return present();
                    }, true));
                });
            }

            // Some sources match only the Russian title even when IMDb ID is present.
            var tmdb = Lampa.TMDB;
            if (/[а-яё]/i.test(title) || !/^\d+$/.test(m.id) ||
                ['tmdb', 'cub'].indexOf(m.source || 'tmdb') < 0 ||
                !tmdb || !tmdb.api || !tmdb.key) return queryProviders(title);
            request(tmdb.api('tv/' + m.id + '/translations?api_key=' + enc(tmdb.key())), function (data) {
                if (!alive) return;
                var russian = data && Array.isArray(data.translations) && data.translations.filter(function (item) {
                    return item && item.iso_639_1 === 'ru' && item.data && item.data.name;
                })[0];
                queryProviders(russian ? russian.data.name : title);
            }, true, 4000);
        }
        function startSearch() {
            var token = ++generation, catalogUrl = Lampa.Storage.get(catalogKey, '');
            var pending = catalogUrl ? 3 : 2, matches = [], finished = false;
            mode = 'loading';
            library = []; anime = []; cache = {};
            loading('Буратино ищет источники…');
            function current() {return alive && token === generation;}
            function render(rows) {
                if (!current()) return;
                seasons = {};
                (Array.isArray(rows) ? rows : []).concat(library, anime).forEach(function (row) {
                    var s = +row.season, n = +(row.number || row.episode);
                    if (!(s > 0 && n > 0)) return;
                    if (!seasons[s]) seasons[s] = [];
                    if (!seasons[s].some(function (ep) {return ep.number === n;}))
                        seasons[s].push({number:n, season:s, name:row.name});
                });
                seasonIds = Object.keys(seasons).sort(function (a,b) {return a-b;});
                if (!seasonIds.length) {
                    reset('Не удалось получить серии');
                    refreshButton(startSearch);
                    return refocus();
                }
                seasonIds.forEach(function (s) {seasons[s].sort(function (a,b) {return a.number-b.number;});});
                season = seasons[pref.season] ? +pref.season : +seasonIds[0];
                focusKey = 'first';
                showEpisodes();
            }
            function finish() {
                if (finished || !current()) return;
                finished = true;
                clearTimeout(timeout);
                if (type === 'movie') {
                    var saved = Lampa.Storage.get(key, '');
                    if (saved) matches.push({source:'Сохранённое видео', voice:'Моя ссылка', url:saved});
                    var results = matches.concat(library, anime);
                    hadPrimary = results.length > 0;
                    if (!hadPrimary) return search();
                    return display(results, {});
                }
                if (anime.length) return render([]);
                var local = [];
                if (Array.isArray(m.seasons)) m.seasons.forEach(function (s) {
                    if (!s || !s.season_number) return;
                    for (var i = 1; i <= Math.min(2000, s.episode_count); i++)
                        local.push({season:s.season_number, number:i});
                });
                if (local.length && imdb) return render(local);
                var api = 'https://api.tvmaze.com/';
                request(api + (imdb ? 'lookup/shows?imdb=' + enc(imdb) : 'singlesearch/shows?q=' + enc(original)), function (show) {
                    if (!current()) return;
                    if (!show || !show.id || (!imdb && (String(show.name).toLowerCase() !== original.toLowerCase() ||
                        (year && String(show.premiered).slice(0,4) !== year)))) return render(local);
                    imdb = imdb || (show.externals || {}).imdb || '';
                    if (local.length) return render(local);
                    request(api + 'shows/' + show.id + '/episodes', render, true);
                }, true);
            }
            function collect(target) {
                return function (rows) {
                    if (!current() || finished) return;
                    if (Array.isArray(rows)) rows.forEach(function (r) { if (r && /^https?:\/\/\S+$/i.test(r.url)) target.push(r); });
                    if (!--pending) finish();
                };
            }
            var timeout = setTimeout(finish, 16000);
            if (catalogUrl) request(catalogUrl, function (rows) {
                collect(library)(Array.isArray(rows) ? rows.filter(function (r) {
                    if (!r || r.type !== type || String(r.id) !== String(m.id)) return false;
                    r.source = 'Мой каталог';
                    return true;
                }) : []);
            }, true);
            extraSources(m, collect(matches));
            if (!m.original_language || /^(ja|zh)$/.test(m.original_language)) animeSources(m, collect(anime));
            else collect(anime)([]);
        }
    }
    Lampa.Component.add('tea_online', TeaScreen);
    Lampa.Listener.follow('full', attach);
})();
