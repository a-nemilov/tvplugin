// MyOnline 1.0 · Lampa · ES5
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
    function request(url, success) {
        var xhr = new XMLHttpRequest();
        notify('Загрузка…');
        xhr.open('GET', url, true);
        xhr.timeout = 18000;
        xhr.onerror = xhr.ontimeout = function () { notify('Нет ответа. Проверьте сеть и доступ CORS'); };
        xhr.onload = function () {
            if (xhr.status !== 200) return notify('Ошибка HTTP ' + xhr.status);
            var data;
            try { data = JSON.parse(xhr.responseText); }
            catch (err) { return notify('Ответ не в формате JSON'); }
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
        function files(item, back) {
            load(archive + 'metadata/' + enc(item.identifier), function (data) {
                var choices = (data.files || []).filter(function (file) {
                    return !file.private && /\.mp4$/i.test(file.name);
                }).map(function (file) {
                    var label = (file.height ? file.height + 'p · ' : '') + file.name;
                    return option(label, function () {
                        play(archive + 'download/' + enc(item.identifier) + '/' +
                            file.name.split('/').map(enc).join('/'), item.title || title);
                    });
                });
                if (!choices.length) return notify('Нет доступных MP4');
                menu('Файл и качество', choices, back);
            });
        }
        function search(name) {
            var q = 'mediatype:movies AND title:"' + name.replace(/["\\]/g, ' ') + '" AND format:"MPEG4"';
            load(archive + 'advancedsearch.php?q=' + enc(q) +
                '&fl[]=identifier&fl[]=title&rows=20&output=json', function (data) {
                var docs = data.response && data.response.docs;
                if (!docs || !docs.length) return notify('В Internet Archive совпадений нет');
                function results() {
                    menu('Internet Archive · ' + name, docs.map(function (doc) {
                        return option(doc.title || doc.identifier, function () { files(doc, results); });
                    }), home);
                }
                results();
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
            var items = [option('Internet Archive · ' + original, function () { search(original); })];
            if (original !== title) items.push(option('Internet Archive · ' + title, function () { search(title); }));
            var url = Lampa.Storage.get(catalogKey, '');
            if (url) items.push(option('Мой каталог', function () { catalog(url); }));
            items.push(option('Ссылка на каталог JSON', function () { edit(catalogKey, 'Адрес каталога', catalog); }));
            items.push(option('Открыть по ссылке', function () { edit(key, 'MP4 или M3U8', play); }));
            menu('MyOnline · ' + type + ' ' + (m.id || ''), items, close);
        }
        var button = $('<div class="full-start__button selector view--myonline"><span>MyOnline</span></div>');
        button.on('hover:enter', home);
        var anchor = root.find('.view--torrent').first();
        if (!anchor.length) anchor = root.find('.full-start__button').first();
        anchor.after(button);
    }
    Lampa.Listener.follow('full', attach);
})();
