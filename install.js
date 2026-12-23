// «А, пойдем пить чай» — stable installation URL. Resolve the current commit once per launch.
(function () {
    'use strict';
    if (window.myOnlineLoader || window.myOnlineV1) return;
    window.myOnlineLoader = true;
    var repo = 'a-nemilov/tvplugin';
    var key = 'myonline_last_commit';
    var previous;
    try { previous = localStorage.getItem(key); } catch (ignore) {}
    function valid(s) { return /^[0-9a-f]{40}$/.test(s || ''); }
    function load(ref) {
        var script = document.createElement('script');
        script.src = 'https://cdn.jsdelivr.net/gh/' + repo + '@' + ref + '/plugin.js';
        script.onload = function () {
            if (valid(ref) && window.myOnlineV1) {
                try { localStorage.setItem(key, ref); } catch (ignore) {}
            }
        };
        script.onerror = function () {
            if (valid(previous) && previous !== ref) return load(previous);
            if (ref !== 'main') { previous = null; return load('main'); }
            window.myOnlineLoader = false;
            Lampa.Noty.show('«А, пойдем пить чай» не загрузился. Проверьте доступ к jsDelivr');
        };
        (document.head || document.documentElement).appendChild(script);
    }
    var xhr = new XMLHttpRequest();
    function fallback() { load(valid(previous) ? previous : 'main'); }
    xhr.open('GET', 'https://api.github.com/repos/' + repo + '/commits/main?ts=' + Math.floor(Date.now() / 60000), true);
    xhr.timeout = 6500;
    xhr.onerror = xhr.ontimeout = fallback;
    xhr.onload = function () {
        var sha;
        try { sha = JSON.parse(xhr.responseText).sha; } catch (ignore) {}
        if (valid(sha)) load(sha);
        else fallback();
    };
    xhr.send();
})();
