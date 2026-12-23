// А, пойдем пить чай 2.4 · Lampa · ES5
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
        xhr.timeout = quiet ? 15000 : 18000;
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
            var catalogUrl = Lampa.Storage.get(catalogKey, '');
            var remaining = catalogUrl ? 2 : 1;
            var personal = [];
            function show() {
                if (--remaining || token !== generation || !$.contains(document, button[0])) return;
                var message = '';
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
                    menu(heading + ' · А, пойдем пить чай 2.4', groups.concat([
                        row(message || 'Повторить поиск', message ? 'OK — повторить поиск' : 'Заново проверить источники', search),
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
                    return b.height - a.height || a.id.length - b.id.length || a.url.localeCompare(b.url);
                });
                var queue = found.filter(function (v) {
                    var k = v.id + ':' + v.height + ':' + Math.round(v.seconds / 60);
                    if (seen[k] || urls[v.url] || (v.hash && seen[v.hash])) return false;
                    if (v.hash) seen[v.hash] = true;
                    seen[k] = true;
                    return true;
                }).slice(0, 6);
                if (!queue.length) {
                    message = errors ? 'Не удалось получить все ответы архива' : 'В Internet Archive нет подходящей полной версии';
                    return sources();
                }
                groups.push(row('Internet Archive', 'Выбрать качество · ' + queue.length + ' видео', function () {
                    var choices = [], keys = {};
                    queue.forEach(function (f) {
                        var minutes = Math.round(f.seconds / 60);
                        var key = f.height + ':' + minutes + ':' + f.lang;
                        keys[key] = (keys[key] || 0) + 1;
                        choices.push(row(title + ' · ' + (f.height ? f.height + 'p' : 'MP4'),
                            minutes + ' мин · ' + f.lang + (keys[key] > 1 ? ' · Запасной вариант ' + (keys[key] - 1) : ' · Internet Archive'),
                            function () { play(f.url, heading); }));
                    });
                    menu(heading, choices, sources);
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
                var x = new XMLHttpRequest(), sent = false;
                function end(text) {
                    if (sent || stopped) return;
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
                xhr = new XMLHttpRequest();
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
            function online() {
                var token = ++generation, pending = 2, results = [], ended = false;
                var heading = title + (m.release_date || m.first_air_date ? ' (' + String(m.release_date || m.first_air_date).slice(0, 4) + ')' : '');
                function current() { return token === generation && $.contains(document, button[0]); }
                function item(name, detail, fn) {
                    var entry = option(name, fn);
                    entry.subtitle = String(detail || '').replace(/[<>]/g, '');
                    return entry;
                }
                function qualityRank(row) {
                    var q = String(row.quality || '');
                    if (/4k|uhd/i.test(q)) return 2160;
                    var size = /(?:^|[^0-9])(\d{3,4})\s*[x×]\s*(\d{3,4})/i.exec(q);
                    var label = /(?:^|[^0-9])(\d{3,4})(?:p|$)/i.exec(q);
                    return size ? +size[2] : label ? +label[1] : 0;
                }
                function pick(rows, fields, back, retryAll) {
                    rows = rows.slice().sort(function (a, b) { return qualityRank(b) - qualityRank(a); });
                    if (!current()) return;
                    if (!fields.length) {
                        var qualities = {}, list = [];
                        rows.forEach(function (r) {
                            var q = String(r.quality || 'Авто');
                            if (/^\d+$/.test(q)) q += 'p';
                            if (!Object.prototype.hasOwnProperty.call(qualities, q) && /^[0-9]{3,4}p$/.test(q)) qualities[q] = r.url;
                            list.push(item('Смотреть · ' + q, r.source + ' · ' + (r.voice || 'Озвучка не указана'), function () {
                                close();
                                var payload = {title: heading + (r.episode ? ' · S' + r.season + ' E' + r.episode : ''), url:r.url};
                                if (Object.keys(qualities).length > 1) payload.quality = qualities;
                                Lampa.Player.play(payload);
                            }));
                        });
                        return menu(heading, list, back);
                    }
                    var field = fields[0], groups = [], names = [];
                    rows.forEach(function (r) {
                        var name = String(r[field] || 'Не указано');
                        var index = names.indexOf(name);
                        if (index < 0) {
                            index = names.length;
                            names.push(name);
                            groups.push({ name:name, rows:[] });
                        }
                        groups[index].rows.push(r);
                    });
                    if (field === 'voice' && groups.length === 1) return pick(rows, fields.slice(1), back);
                    if (field === 'season' || field === 'episode') groups.sort(function (a,b) {return +a.name - +b.name;});
                    function show() {
                        if (!current()) return;
                        var items = groups.map(function (g) {
                            var tags = [];
                            g.rows.forEach(function (r) {
                                var q = String(r.quality || 'Авто');
                                if (/^\d+$/.test(q)) q += 'p';
                                if (tags.indexOf(q) < 0) tags.push(q);
                            });
                            var prefix = field === 'season' ? 'Сезон ' : field === 'episode' ? 'Серия ' : '';
                            return item(prefix + g.name, (field === 'source' && type === 'tv' ? 'Вариантов: ' + g.rows.length + ' · ' : '') + tags.join(' · '), function () { pick(g.rows, fields.slice(1), show); });
                        });
                        if (field === 'source' && retryAll) items.push(item('Проверить все источники', 'Дождаться ответов · до 15 секунд', retryAll));
                        if (field === 'source' && type === 'movie') items.push(item('Другие источники', 'Архив и личная библиотека', other));
                        menu(heading, items, back);
                    }
                    show();
                }
                function series() {
                    var imdb = m.imdb_id || (m.external_ids || {}).imdb_id || '';
                    var year = String(m.first_air_date || m.year || '').slice(0, 4);
                    function retry() {
                        if (!current()) return;
                        menu(heading, [item('Повторить поиск', 'Не удалось получить список серий', online),
                            item('Назад', 'Вернуться к карточке', close)], close);
                    }
                    function episodes(season, list, back) {
                        if (!current()) return;
                        function show() { episodes(season, list, back); }
                        menu(heading + ' · Сезон ' + season, list.map(function (ep) {
                            function findEpisode(waitAll) {
                                var providers = ['VideoDB', 'Kinogo', 'Zetflix', 'VeoVeo', 'Filmix', 'Kinotochka'];
                                var pending = providers.length, variants = [], failed = 0;
                                var finished = false, grace, jobs = [];
                                function present() {
                                    if (finished) return;
                                    finished = true;
                                    clearTimeout(grace);
                                    jobs.forEach(function (job) { if (job.readyState !== 4) job.abort(); });
                                    if (!current()) return;
                                    if (!variants.length) {
                                        notify(failed ? 'Не все источники ответили. Попробуйте ещё раз' : 'Для этой серии пока нет видео');
                                        return show();
                                    }
                                    variants.sort(function (a,b) {
                                        return providers.indexOf(a.source) - providers.indexOf(b.source);
                                    });
                                    pick(variants, ['source','voice'], show, function () { findEpisode(true); });
                                }
                                var params = {id:m.id, imdb_id:imdb, kinopoisk_id:m.kinopoisk_id || m.kp_id,
                                    title:title, original_title:original, serial:1, year:year,
                                    rchtype:'cors', season:season, episode:ep.number};
                                var query = Object.keys(params).filter(function (k) { return params[k]; })
                                    .map(function (k) { return k + '=' + enc(params[k]); }).join('&');
                                notify('Ищу HD и озвучки · S' + season + ' E' + ep.number);
                                providers.forEach(function (provider) {
                                    jobs.push(request('https://app.bwa.ad/lite/' + provider.toLowerCase() + '?' + query, function (data) {
                                        if (!current()) return;
                                        if (!data || !Array.isArray(data.streams)) failed++;
                                        else data.streams.forEach(function (stream) {
                                            if (!stream || !/^https:\/\/[^\s/]+\/\S+/i.test(stream.url)) return;
                                            variants.push({source:provider, voice:stream.voice || 'Основная',
                                                quality:stream.quality || 'Авто', url:stream.url,
                                                season:season, episode:ep.number});
                                        });
                                        if (!--pending) return present();
                                        if (!waitAll && !grace && variants.some(function (r) { return qualityRank(r) >= 720; })) grace = setTimeout(present, 2200);
                                    }, true));
                                });
                            }
                            return item('Серия ' + ep.number, ep.name || title, function () { findEpisode(false); });
                        }), back);
                    }
                    function render(rows) {
                        if (!current()) return;
                        var seasons = {};
                        (Array.isArray(rows) ? rows : []).forEach(function (ep) {
                            if (!ep || !(+ep.season > 0 && +ep.number > 0)) return;
                            if (!seasons[ep.season]) seasons[ep.season] = [];
                            seasons[ep.season].push(ep);
                        });
                        var ids = Object.keys(seasons).sort(function (a,b) { return a-b; });
                        if (!ids.length) return retry();
                        function show() {
                            menu(heading, ids.map(function (n) {
                                return item('Сезон ' + n, 'Серий: ' + seasons[n].length, function () {
                                    episodes(+n, seasons[n], show);
                                });
                            }), close);
                        }
                        show();
                    }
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
                function other() {
                    if (type === 'movie') return search();
                    series();
                }
                function finish() {
                    if (ended || !current()) return;
                    ended = true;
                    clearTimeout(timer);
                    if (!results.length) return other();
                    pick(results, type === 'tv' ? ['source','season','episode','voice'] : ['source','voice'], close);
                }
                function collect(rows) {
                    if (ended || !current()) return;
                    if (Array.isArray(rows)) rows.forEach(function (r) {
                        if (!r || !/^https?:\/\/[^\s/]+\//i.test(r.url) || !r.source || (type === 'tv' && !r.episode)) return;
                        if (!results.some(function (v) { return v.url === r.url && v.episode === r.episode && v.voice === r.voice; })) results.push(r);
                    });
                    if (!--pending) finish();
                }
                var timer = setTimeout(finish, 16000);
                notify('Андрей, пойдём пить чай…');
                try { extraSources(m, collect); } catch (err) { collect([]); }
                if (m.original_language && m.original_language !== 'ja' && m.original_language !== 'zh') collect([]);
                else try { animeSources(m, collect); } catch (err) { collect([]); }
            }
        function home() {
            var items = [];
            if (type === 'movie') items.push(option('Найти фильм · Internet Archive', search));
            var url = Lampa.Storage.get(catalogKey, '');
            if (url) items.push(option('Мой каталог', function () { catalog(url); }));
            items.push(option('Ссылка на каталог JSON', function () { edit(catalogKey, 'Адрес каталога', catalog); }));
            items.push(option('Открыть по ссылке', function () { edit(key, 'MP4 или M3U8', play); }));
            menu('А, пойдем пить чай 2.4 · ' + title, items, close);
        }
        var button = $('<div class="full-start__button selector view--myonline"><span>А, пойдем пить чай</span></div>');
        button.on('hover:long', function () {
            generation++;
            home();
        });
        button.on('hover:enter', function () {
            online();
        });
        var anchor = root.find('.view--torrent').first();
        if (!anchor.length) anchor = root.find('.full-start__button').first();
        anchor.after(button);
    }
    Lampa.Listener.follow('full', attach);
})();
