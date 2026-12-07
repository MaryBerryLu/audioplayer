import './sidebar.css';
import { el } from 'redom';
import { appIcon, musicIcon } from '../../assets/icons';

export type Filter = 'all' | 'favorites';

export class Sidebar {
    el: HTMLElement;
    private allBtn: HTMLElement;
    private favBtn: HTMLElement;
    private onFilter: (filter: Filter) => void;
    private active: Filter = 'all'

    constructor(
        onFilter: (filter: Filter) => void,
        active: Filter = 'all',
    ) {
        this.onFilter = onFilter;
        this.active = active;
        const logo = el('.sidebar__logo');
        logo.innerHTML = appIcon;   

        this.favBtn = el('button.sidebar__item', { onclick: () => this.select('favorites') });
        this.favBtn.innerHTML = musicIcon;
        this.favBtn.append(el('span.sidebar__item-text', 'Избранное'));
        this.allBtn = el('button.sidebar__item', { onclick: () => this.select('all') });
        this.allBtn.innerHTML = musicIcon;
        this.allBtn.append(el('span.sidebar__item-text', 'Аудиокомпозиции'));
        
        this.markActive();

        this.el = el('.sidebar', logo, el('.sidebar__nav', this.favBtn, this.allBtn));
    }

    select(filter: Filter) {
        this.active = filter;
        this.markActive();
        this.onFilter(filter);
    }

    private markActive() {
        this.allBtn.classList.toggle('sidebar__item--active', this.active === 'all');
        this.favBtn.classList.toggle('sidebar__item--active', this.active === 'favorites');
    }
}
