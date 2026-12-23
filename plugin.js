// MyOnline 1.4 · Lampa · ES5
(function () {
    'use strict';
    if (window.myOnlineV1) return;
    window.myOnlineV1 = true;
    var archive = 'https://archive.org/';
    var catalogKey = 'myonline_catalog_v1';
    var enc = encodeURIComponent;

    function notify(message) { Lampa.Noty.show(message); }
    function close() { Lampa.Controller.toggle('full_start'); }
    function menu(title, items, back) {
        Lampa.Select.show({
            title: title, items: items, onBack: back,
            onSelect: function (item) { item.run(); }
        });
    }
    function option(title, run) {
        return { title: String(title).replace(/[<>]/g, ''), run: run };
    }
    function request(url, success, quiet) {
        var xhr = new XMLHttpRequest();
        function fail(msg) { if (quiet) success(null); else notify(msg); }
        if (!quiet) notify('Загрузка…');
        xhr.open('GET', url, true);
        xhr.timeout = quiet ? 8000 : 18000;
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
    function attach(e) {
        if (e.type !== 'complite' || !e.data || !e.data.movie) return;
        var root = e.object.activity.render();
        if (root.find('.view--myonline').length) return;
        var m = e.data.movie;
        var title = m.title || m.name || '';
        var original = m.original_title || m.original_name || title;
        var type = m.first_air_date || m.number_of_seasons || !m.title && m.name ? 'tv' : 'movie';
        var key = 'myonline_url_' + type + '_' + (m.id || title);
        var active;
        function play(url, label) {
            close();
            Lampa.Player.play({ title: label || title, url: url });
        }
        function load(url, done) {
            close();
            if (active) active.abort();
            active = requestForCard(url, done);
        }
        function requestForCard(url, done) {
            return request(url, function (data) {
                if ($.contains(document, button[0])) done(data);
            });
        }
        var generation = 0;
        function search() {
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
                if (year && !d.year && !(runtime && names.some(function (name) { return clean(name) === t; })) && (' ' + t + ' ').indexOf(' ' + year + ' ') < 0) return false;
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
                    var seconds = Number(f.length);
                    // Both Archive mirrors identify this non-MP4 payload as MPEG4.
                    if (f.sha1 === 'ff5b49a86c3067121d27c3157a0a080c3f315c82') return;
                    if (!seconds || f.private || !/\.mp4$/i.test(f.name) ||
                        /trailer|sample|preview|extras|трейлер/i.test(f.name)) return;
                    if (runtime ? Math.abs(seconds / 60 - runtime) > Math.max(1, runtime * 0.06) : seconds < 3600) return;
                    var lang = String(meta.language || '').toLowerCase();
                    var label = {eng:'англ.', en:'англ.', ru:'рус.', rus:'рус.'}[lang] || 'язык не указан';
                    var h = Number(f.height) || 0;
                    found.push({
                        height: h, seconds: seconds, id: id, lang: label,
                        url: archive + 'download/' + enc(id) + '/' + f.name.split('/').map(enc).join('/')
                    });
                });
            }
            var catalogUrl = Lampa.Storage.get(catalogKey, '');
            var remaining = catalogUrl ? 2 : 1;
            var personal = [];
            function show() {
                if (--remaining || token !== generation || !$.contains(document, button[0])) return;
                var heading = title + (year ? ' (' + year + ')' : '');
                var groups = [], urls = {}, seen = {};
                function row(name, detail, action) {
                    var entry = option(name, action);
                    entry.subtitle = String(detail).replace(/[<>]/g, '');
                    return entry;
                }
                function group(name, variants) {
                    if (!variants.length) return;
                    groups.push(row(name, variants.map(function (v) { return v.quality; })
                        .filter(function (q, i, a) { return a.indexOf(q) === i; }).join(' · '), function () {
                        menu(heading + ' · ' + name, variants.map(function (v) {
                            return row(v.quality + ' · ' + v.voice, v.detail, function () {
                                play(v.url, heading);
                            });
                        }), sources);
                    }));
                }
                function sources() {
                    if (token !== generation || !$.contains(document, button[0])) return;
                    menu(heading, groups.concat([
                        row('Повторить поиск', 'Заново проверить источники', search),
                        row('Настройки', 'Личный каталог и прямая ссылка', home)
                    ]), close);
                }
                personal.sort(function (a, b) {
                    return (parseInt(b.quality, 10) || 0) - (parseInt(a.quality, 10) || 0);
                });
                group('Мой каталог', personal.filter(function (r) {
                    if (urls[r.url]) return false;
                    urls[r.url] = true;
                    return true;
                }).map(function (r) {
                    return { quality: r.quality || 'Авто', voice: r.voice || 'Без метки', detail: heading, url: r.url };
                }));
                var saved = Lampa.Storage.get(key, '');
                if (/^https?:\/\/\S+$/i.test(saved) && !urls[saved]) {
                    groups.push(row('Сохранённое видео', heading, function () { play(saved, heading); }));
                }
                found.sort(function (a, b) {
                    return b.height - a.height || a.url.localeCompare(b.url);
                });
                var queue = found.filter(function (v) {
                    var k = v.id + ':' + v.height + ':' + Math.round(v.seconds / 60);
                    if (seen[k] || urls[v.url]) return false;
                    seen[k] = true;
                    return true;
                }).slice(0, 6);
                if (!queue.length) {
                    notify(errors ? 'Архив ответил не полностью' : 'В архиве подходящих версий нет');
                    return sources();
                }
                groups.push(row('Internet Archive', 'Проверить воспроизведение и выбрать качество', function () {
                    close();
                    notify('Проверяю запуск видео на устройстве…');
                    var ready = [], index = 0, pending = queue.length;
                    function next() {
                        if (index >= queue.length || token !== generation) return;
                        var file = queue[index++];
                        var video = document.createElement('video'), done = false;
                        var timer = setTimeout(function () { finish(false); }, 20000);
                        function finish(ok) {
                            if (done) return;
                            done = true;
                            clearTimeout(timer);
                            var height = video.videoHeight || file.height;
                            video.ontimeupdate = video.onerror = null;
                            video.pause();
                            video.removeAttribute('src');
                            video.load();
                            if (token !== generation || !$.contains(document, button[0])) return;
                            if (ok) ready.push({ height: height, file: file });
                            if (--pending) return next();
                            if (!ready.length) {
                                notify('Не удалось запустить видео. Проверьте сеть или выберите другой источник');
                                return sources();
                            }
                            ready.sort(function (a, b) { return b.height - a.height; });
                            var choices = [], keys = {};
                            ready.forEach(function (v) {
                                var f = v.file, minutes = Math.round(f.seconds / 60);
                                var key = v.height + ':' + minutes + ':' + f.lang;
                                if (keys[key]) return;
                                keys[key] = true;
                                choices.push(row(title + ' · ' + (v.height ? v.height + 'p' : 'MP4'),
                                    minutes + ' мин · ' + f.lang + ' · Internet Archive',
                                    function () { play(f.url, heading); }));
                            });
                            menu(heading, choices, sources);
                        }
                        video.muted = true;
                        video.preload = 'auto';
                        video.ontimeupdate = function () {
                            if (video.currentTime >= 0.3 && video.videoWidth > 0) finish(true);
                        };
                        video.onerror = function () { finish(false); };
                        video.setAttribute('playsinline', '');
                        video.src = file.url;
                        var started = video.play();
                        if (started && started.catch) started.catch(function (err) {
                            if (!done && err.name === 'NotAllowedError') {
                                notify('Автопроверка заблокирована браузером');
                            }
                            finish(false);
                        });
                    }
                    next();
                    next();
                }));
                sources();
            }
            if (catalogUrl) request(catalogUrl, function (rows) {
                if (!Array.isArray(rows)) errors++;
                else personal = rows.filter(function (r) {
                    return r && r.type === 'movie' && m.id && String(r.id) === String(m.id) &&
                        /^https?:\/\/\S+$/i.test(r.url);
                });
                show();
            }, true);
            function batch(list, address, consume, next) {
                var cursor = 0, pending = list.length;
                if (!pending) return next();
                function worker() {
                    if (cursor >= list.length) return;
                    var item = list[cursor++];
                    request(address(item), function (data) {
                        if (token !== generation || !$.contains(document, button[0])) return;
                        if (data) consume(data, item);
                        else errors++;
                        if (--pending) worker();
                        else next();
                    }, true);
                }
                for (var i = 0; i < Math.min(3, list.length); i++) worker();
            }
            close();
            notify('Проверяю название, год и длительность…');
            batch(names, function (name) {
                var q = 'mediatype:movies AND title:"' + name.replace(/["\\]/g, ' ') + '" AND format:"MPEG4"';
                if (year && !runtime) q += ' AND (year:' + year + ' OR title:' + year + ')';
                return archive + 'advancedsearch.php?q=' + enc(q) +
                    '&fl[]=identifier&fl[]=title&fl[]=year&sort[]=downloads%20desc&rows=100&output=json';
            }, function (data) {
                if (!data.response || !Array.isArray(data.response.docs)) { errors++; return; }
                data.response.docs.forEach(function (d) {
                    if (!match(d) || candidates.indexOf(d.identifier) >= 0) return;
                    if (year && clean(d.title).indexOf(year) >= 0) candidates.unshift(d.identifier);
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
        function catalog(url) {
            load(url, function (rows) {
                if (!Array.isArray(rows)) return notify('Нужен JSON-массив');
                var matches = rows.filter(function (r) {
                    return r && r.type === type && m.id && String(r.id) === String(m.id) &&
                        /^https?:\/\/\S+$/i.test(r.url);
                });
                if (!matches.length) return notify('Нет записей для ' + type + ' ' + m.id);
                function choose(list, fields, back) {
                    if (!fields.length) {
                        return menu('Качество', list.map(function (r) {
                            return option(r.quality || 'Авто', function () {
                                play(r.url, title + (r.episode ? ' S' + r.season + ' E' + r.episode : ''));
                            });
                        }), back);
                    }
                    var field = fields[0], labels = [];
                    function value(r) { return String(r[field] || 'По умолчанию'); }
                    list.forEach(function (r) { if (labels.indexOf(value(r)) < 0) labels.push(value(r)); });
                    function show() {
                        menu({ season: 'Сезон', episode: 'Серия', voice: 'Озвучка' }[field],
                            labels.map(function (label) {
                                return option(label, function () {
                                    choose(list.filter(function (r) { return value(r) === label; }), fields.slice(1), show);
                                });
                            }), back);
                    }
                    show();
                }
                choose(matches, type === 'tv' ? ['season', 'episode', 'voice'] : ['voice'], home);
            });
        }
        function home() {
            var items = [];
            if (type === 'movie') items.push(option('Найти фильм · Internet Archive', search));
            var url = Lampa.Storage.get(catalogKey, '');
            if (url) items.push(option('Мой каталог', function () { catalog(url); }));
            items.push(option('Ссылка на каталог JSON', function () { edit(catalogKey, 'Адрес каталога', catalog); }));
            items.push(option('Открыть по ссылке', function () { edit(key, 'MP4 или M3U8', play); }));
            menu('MyOnline 1.4 · ' + title, items, close);
        }
        var button = $('<div class="full-start__button selector view--myonline"><span>MyOnline</span></div>');
        button.on('hover:long', function () {
            generation++;
            home();
        });
        button.on('hover:enter', function () {
            if (type === 'movie') return search();
            var url = Lampa.Storage.get(catalogKey, '');
            if (url) catalog(url);
            else home();
        });
        var anchor = root.find('.view--torrent').first();
        if (!anchor.length) anchor = root.find('.full-start__button').first();
        anchor.after(button);
    }
    Lampa.Listener.follow('full', attach);
})();
