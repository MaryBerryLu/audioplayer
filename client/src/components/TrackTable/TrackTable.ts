import './trackTable.css';
import { el } from 'redom';
import type{ Track } from '../../types/index';
import { fetchTracks, fetchFavorites, addFavorite, removeFavorite } from '../../api/api';
import { currentUser } from '../../api/session';
import { calendarIcon, clockIcon, dotsIcon, heartIcon} from '../../assets/icons';
import { formatDuration, timeAgo } from '../../utils/date';
import type { Filter } from '../Sidebar/Sidebar';
import placeholder from '../../assets/placeholder.png';
import { BASE_URL } from '../../api/api';

export class TrackTable {
    el: HTMLElement;
    private filter: Filter = 'all';
    private tracks: Track[] = [];
    private favoriteIds = new Set<number>();
    private query = '';
    private title: HTMLElement;
    private onPlay: (track: Track) => void;

    constructor(onPlay: (track: Track) => void) {
        this.onPlay = onPlay;
        this.el = el('.track-table', (this.title = el('h1.track-table__h', 'Аудиофайлы и треки')));
    }

    setQuery(query: string) {
        this.query = query.toLowerCase();
        this.render();         
    }

    async setFilter(filter: Filter) {
        this.filter = filter;
        try {
            if (filter === 'favorites' && currentUser()) {
                const favs = await fetchFavorites();
                this.favoriteIds = new Set(favs.map((t) => t.id));
                this.tracks = favs;
            } else {
                this.tracks = await fetchTracks();
                if (currentUser()) {
                    const favs = await fetchFavorites();
                    this.favoriteIds = new Set(favs.map((t) => t.id));
                }
            }
            this.render();
        } catch {
            this.el.innerHTML = '';
            this.el.append(el('.track-table__loading', 'Не удалось загрузить треки'));
        }
    }

    private iconSpan(html: string) {
        const span = el('span.track-table__icon');
        span.innerHTML = html;
        return span;
    }

    private render() {
        this.el.innerHTML = '';

        this.title.textContent =
            this.filter === 'favorites' ? 'Избранное' : 'Аудиофайлы и треки';

        const header = el('tr.track-table__row',
            el('th.track-table__th', '№'),
            el('th.track-table__th', 'Название'),
            el('th.track-table__th', 'Альбом'),
            el('th.track-table__th', this.iconSpan(calendarIcon)),
            el('th.track-table__th'),
            el('th.track-table__th', this.iconSpan(clockIcon)),
            el('th.track-table__th'),
        );

        const visible = this.tracks.filter((t) =>
            t.title.toLowerCase().includes(this.query) ||
            t.artist.toLowerCase().includes(this.query),
        );

        const rows = visible.map((track, index) => this.renderRow(track, index + 1));

        this.el.append(
            this.title,
            el('table.track-table__table',
                el('thead', header),
                el('tbody', ...rows),
            ),
        );
    }

    private renderRow(track: Track, index: number) {
        const isFav = this.favoriteIds.has(track.id);

        const avatar = el('img.track-table__avatar', {
            src: track.cover 
                ? `${BASE_URL}${track.cover}`
                : placeholder,
            alt: track.title,
            
        });
        const favBtn = el('button.track-table__fav', { title: isFav ? 'Убрать из избранного' : 'В избранное' });
        favBtn.innerHTML = heartIcon;
        favBtn.classList.toggle('track-table__fav--active', isFav); 
        favBtn.onclick = (e) => {
            e.stopPropagation();
            void this.toggleFavorite(track);
        }


        const dotsBtn = el('button.track-table__dots', { title: 'Меню трека' });
        dotsBtn.innerHTML = dotsIcon;
        dotsBtn.onclick = (e) => e.stopPropagation();

        const row = el('tr.track-table__row',
            el('td.track-table__td track-table__td--num', String(index)),
            el('td.track-table__td',
                el('.track-table__track', avatar,
                    el('.track-table__names',
                        el('.track-table__title', track.title),
                        el('.track-table__artist', track.artist),
                    ),
                ),
            ),
            el('td.track-table__td', track.album ?? '—'),
            el('td.track-table__td',
                el('.track-table__date-row', track.addedAt ? timeAgo(track.addedAt) : '—'),
            
            ),
            el('td.track-table__td', favBtn),
            
            el('td.track-table__td',
                el('.track-table__duration-row', formatDuration(track.duration)),
            ),
            el('td.track-table__td', dotsBtn),
        );
        row.onclick = () => this.onPlay(track);
        row.classList.add('track-table__row--clikable');
        return row;
    }

    

    private async toggleFavorite(track: Track) {
        if (!currentUser()) {
            return;
        }
        const wasFav = this.favoriteIds.has(track.id);
        try {
            if (wasFav) {
                this.favoriteIds.delete(track.id);
                await removeFavorite(track.id);
            } else {
                this.favoriteIds.add(track.id);
                await addFavorite(track.id);
            }
            if (this.filter === 'favorites' && wasFav) {
                await this.setFilter('favorites');
            } else {
                this.render();
            }
        } catch {
            if (wasFav) this.favoriteIds.add(track.id);
            else this.favoriteIds.delete(track.id);
        }
    }
}
