/* "المطور" as the last row of the drawer; it opens ./dev.html.
   Texts, icons and links are copied from the Harmonix source (Brand.tsx). */
(function () {
    function build() {
        var a = document.createElement('a');
        a.className = 'drawer-item drawer-dev-link';
        a.href = './dev.html';
        var name = document.createElement('span');
        name.className = 'drawer-name';
        name.textContent = 'المطور';
        var chev = document.createElement('span');
        chev.className = 'chevron';
        chev.textContent = '‹';
        a.appendChild(name);
        a.appendChild(chev);
        return a;
    }

    function attach() {
        var drawer = document.querySelector('.drawer');
        if (!drawer || drawer.querySelector('.drawer-dev-link')) return;
        drawer.appendChild(build());
    }

    document.addEventListener('DOMContentLoaded', function () {
        attach();
        setInterval(attach, 1200);
    });
})();
