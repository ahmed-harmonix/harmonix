/* Developer line at the very end of the drawer.
   Number and address copied from the Harmonix source (Brand.tsx), not guessed. */
(function () {
    var WA = 'https://wa.me/201115740975';
    var MAIL = 'mailto:ahassangad205@gmail.com';
    var PHONE = '+201115740975';
    var EMAIL = 'ahassangad205@gmail.com';

    function build() {
        var wrap = document.createElement('div');
        wrap.className = 'drawer-item drawer-dev';
        var name = document.createElement('span');
        name.className = 'drawer-name';
        name.textContent = 'المطور';
        var meta = document.createElement('span');
        meta.className = 'drawer-meta';
        var wa = document.createElement('a');
        wa.href = WA; wa.target = '_blank'; wa.rel = 'noopener noreferrer'; wa.textContent = PHONE;
        var mail = document.createElement('a');
        mail.href = MAIL; mail.textContent = EMAIL;
        meta.appendChild(wa);
        meta.appendChild(document.createTextNode('·'));
        meta.appendChild(mail);
        wrap.appendChild(name);
        wrap.appendChild(meta);
        return wrap;
    }

    function attach() {
        var drawer = document.querySelector('.drawer');
        if (!drawer || drawer.querySelector('.drawer-dev')) return;
        drawer.appendChild(build());
    }

    document.addEventListener('DOMContentLoaded', function () {
        attach();
        setInterval(attach, 1200);
    });
})();
