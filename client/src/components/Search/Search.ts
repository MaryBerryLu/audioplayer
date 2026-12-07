import './Search.css';
import { el } from 'redom';
import { searchIcon } from '../../assets/icons';

export class Search {
    private icon = el('span.search__icon');
    private onQuery: (query: string) => void;

    el = el('.search',
            this.icon,
            this.createSearchInput(),
    );

    constructor(onQuery: (query: string) => void) {
        this.onQuery = onQuery;
        this.icon.innerHTML = searchIcon;
    }

    private createSearchInput(): HTMLInputElement {
        const input = document.createElement('input');
        input.type = 'search';
        input.className = 'search__input';
        input.placeholder = 'ЧТО БУДЕМ ИСКАТЬ?';

        let timerId: number | undefined;

        input.addEventListener('input', () => {
            window.clearTimeout(timerId);
            timerId = window.setTimeout(() => this.onQuery(input.value), 300);
        });

        return input;
    }
}
