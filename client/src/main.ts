import './styles/main.css';
import { fetchTracks } from './api/api';
import { Player } from './components/Player/player';
import { Search } from './components/Search/Search';
import { el, mount } from 'redom';
import { Sidebar } from './components/Sidebar/Sidebar';
import type { Filter } from './components/Sidebar/Sidebar';
import { TrackTable } from './components/TrackTable/TrackTable';
import { AuthButton } from './components/Auth/AuthButton';
import { appIcon } from './assets/icons'; 

const app = document.querySelector('#app')!;

let currentFilter: Filter = 'all';

void fetchTracks().then((tracks) => {
    let trackTableRef: TrackTable;
    const player = new Player(tracks, () => {
        void trackTableRef.setFilter(currentFilter);
    });

    const trackTable = new TrackTable((track) => player.playTrack(track));
    trackTableRef = trackTable;

    const applyFilter = (filter: Filter) => {
        currentFilter = filter;
            mobileNav.querySelectorAll('.mobile-nav__btn').forEach((b) =>
            b.classList.toggle('mobile-nav__btn--active', b.dataset.filter === filter),
        );
        void trackTable.setFilter(filter);
    };

    const logo = el('span.logo');
    logo.innerHTML = appIcon;

    const mobileNav = el('.mobile-nav',
        el('button.mobile-nav__btn', { dataset: { filter: 'all' }, onclick: () => applyFilter('all') }, 'Аудиокомпозиции'),
        el('button.mobile-nav__btn', { dataset: { filter: 'favorites' }, onclick: () => applyFilter('favorites') }, 'Избранное'),
    );

    const authButton = new AuthButton(() => {
        void trackTable.setFilter(currentFilter);
    });

    const sidebar = new Sidebar((filter) => {
        currentFilter = filter;
        void trackTable.setFilter(filter);
    });

    const search = new Search((query) => trackTable.setQuery(query));
    search.el.classList.add('search--grow');

    const main = el('.main',
        el('.main__header', logo, search.el, authButton.el),
        mobileNav,
        el('.main__content', trackTable.el),
    );

    mount(app, el('.app', sidebar.el, main));

    app.append(player.el);

    applyFilter('all');
});
