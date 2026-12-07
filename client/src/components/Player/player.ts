import './player.css';
import { el } from 'redom';
import type { Track } from '../../types';
import placeholderUrl from '../../assets/placeholder.png';
import {
    heartIcon, playIcon, pauseIcon,
    skipSecondsLeft, skipSecondsRight,
    skipForward, skipBack,
    volumeOnIcon,
    volumeOffIcon
} from '../../assets/icons';
import { fetchFavorites, addFavorite, removeFavorite } from '../../api/api';
import { currentUser } from '../../api/session';

const SKIP_SECONDS = 10;


export function parseDuration(duration: number): number {
    const minutes = Math.floor(duration);
    const seconds = Math.round((duration - minutes) * 100);
    return minutes * 60 + seconds;
}

function formatTime(totalSeconds: number): string {
    const m = Math.floor(totalSeconds / 60);
    const s = Math.floor(totalSeconds % 60);
    return `${m}:${String(s).padStart(2, '0')}`;
}

export class Player {
    private tracks: Track[] = [];
    private currentIndex = 0;
    private isPlaying = false;
    private playedSec = 0;
    private timerId: number | null = null;
    private favoriteIds = new Set<number>();  

    private titleLabel = el('.player__title');
    private artistLabel = el('.player__artist');
    private currentTimeLabel = el('.player__time');
    private totalTimeLabel = el('.player__time.player__time--total');
    private timeline = el('.player__timeline', {
        onclick: (e: MouseEvent) => this.seek(e),
    });
    private playBtn = el('button.player__btn.player__btn--play', {
        onclick: () => this.toggle(),
    });
    private favBtn = el('button.player__btn.player__fav', {
        onclick: () => this.toggleFavorite(),
    }, '');
    private cover = el('img.player__cover') as HTMLImageElement;
    private volume = Number(localStorage.getItem('player-volume') ?? '100') / 100;
    private isMuted = false;
    private volumeBeforeMute = this.volume;

    private volumeIconBtn = el('button.player__btn.player__volume-icon', {
        onclick: () => this.toggleMute(),
    });
    private volumeSlider = el('input.player__volume') as HTMLInputElement;

    private prevBtn = el('button.player__btn.player__prev', { onclick: () => this.prev() });
    private skipBackBtn = el('button.player__btn.player__skipBack', { onclick: () => this.skip(-SKIP_SECONDS) });
    private skipFwdBtn = el('button.player__btn.player__skipFwd', { onclick: () => this.skip(SKIP_SECONDS) });
    private nextBtn = el('button.player__btn.player__next', { onclick: () => this.next() });


    el = el('.player',
        el('.player__left-wrapper', this.cover,
            el('.player__info',
                el('.player__title-wrapper', this.titleLabel, this.favBtn), this.artistLabel),),


        el('.player__controls',
            el('.player__buttons',
                this.prevBtn,
                this.skipBackBtn,
                this.playBtn,
                this.skipFwdBtn,
                this.nextBtn,
            ),
                el('.player__progress-row',
                    this.currentTimeLabel,
                    this.timeline,
                    this.totalTimeLabel,
                ),
            ),
            el('.player__volume-row',
                this.volumeIconBtn,
                this.volumeSlider,
            ),

        );
    private onFavoritesChanged: () => void;

    constructor(tracks: Track[], onFavoritesChanged: () => void) {
        this.tracks = tracks;
        this.onFavoritesChanged = onFavoritesChanged;
        this.volumeSlider.type = 'range';
        this.volumeSlider.min = '0';
        this.volumeSlider.max = '100';
        this.volumeSlider.step = '1';
        this.volumeSlider.addEventListener('input', () => {
            this.setVolume(Number(this.volumeSlider.value) / 100);
        });
        this.favBtn.innerHTML = heartIcon;
        this.prevBtn.innerHTML = skipBack;
        this.skipBackBtn.innerHTML = skipSecondsLeft;
        this.skipFwdBtn.innerHTML = skipSecondsRight;
        this.nextBtn.innerHTML = skipForward;
        this.playBtn.innerHTML = playIcon;
        this.volumeIconBtn.innerHTML = volumeOnIcon;

        window.addEventListener('keydown', (e) => this.handleKeydown(e));
        this.render();
        this.renderVolume();
        void this.loadFavorites();
    }

    playTrack(track: Track) {
        const index = this.tracks.findIndex((t) => t.id === track.id);
        if (index === -1) return;
        this.playTrackByIndex(index);
    }

    private playTrackByIndex(index: number) {
        
        this.resetTimer();          
        this.currentIndex = index;
        this.playedSec = 0;         
        this.play();               
    }


    private get currentTrack(): Track {
        return this.tracks[this.currentIndex];
    }

    private get currentDuration(): number {
        return parseDuration(this.currentTrack.duration);
    }

    private renderCover() {
        const src = this.currentTrack.cover ?? placeholderUrl;
        if (this.cover.getAttribute('src') !== src) {
            this.cover.src = src;
        }
        this.cover.onerror = () => {
            this.cover.onerror = null;
            this.cover.src = placeholderUrl;
        };
        this.cover.alt = this.currentTrack.title;
    }



    toggle() {
        if (this.isPlaying) {
            this.pause();
        } else {
            this.play();
        }
    }

    toggleMute() {
        if (this.isMuted) {
            this.volume = this.volumeBeforeMute;
        } else {
            this.volumeBeforeMute = this.volume;
            this.volume = 0;
        }
        this.isMuted = !this.isMuted;
        this.renderVolume();
        this.persistVolume();
    }

    private setVolume(value: number) {
        this.volume = Math.min(Math.max(value, 0), 1);
        if (this.volume > 0) {
            this.isMuted = false;
        }
        this.renderVolume();
        this.persistVolume();
    }

    private persistVolume() {
        localStorage.setItem('player-volume', String(Math.round(this.volume * 100)));
    }

    private renderVolume() {
        this.volumeSlider.value = String(Math.round(this.volume * 100));
        this.volumeIconBtn.innerHTML =
            this.volume === 0 ? volumeOffIcon : volumeOnIcon;

        this.volumeSlider.style.setProperty(
            '--volume',
            `${this.volume * 100}%`,
        );

        if (this.volume > 0) {
            this.volumeSlider.disabled = false;
        } else if (this.isMuted) {
            this.volumeSlider.disabled = true;
        } else {
            this.volumeSlider.disabled = false;
        }
    }


    private play() {
        this.render();
        if (this.playedSec >= this.currentDuration) {
            this.playedSec = 0;
        }
        this.isPlaying = true;
        this.playBtn.innerHTML = pauseIcon;
        this.timerId = window.setInterval(() => {
            this.playedSec += 0.25;
            if (this.playedSec >= this.currentDuration) {
                this.next();
                return;
            }
            this.renderProgress();
        }, 250);
    }

    private pause() {
        if (this.timerId !== null) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
        this.isPlaying = false;
        this.playBtn.innerHTML = playIcon;
        this.renderProgress();
    }

    private resetTimer() {
        if (this.timerId !== null) {
            clearInterval(this.timerId);
            this.timerId = null;
        }
    }

    private setPlayedSec(value: number) {
        this.playedSec = Math.min(Math.max(value, 0), this.currentDuration);
        this.renderProgress();
    }

    skip(sec: number) {
        this.setPlayedSec(this.playedSec + sec);
    }

    seek(event: MouseEvent) {
        const rect = this.timeline.getBoundingClientRect();
        const fraction = Math.min(
            Math.max((event.clientX - rect.left) / rect.width, 0),
            1,
        );
        this.setPlayedSec(fraction * this.currentDuration);
    }

    next() {
        this.resetTimer();
        this.currentIndex = (this.currentIndex + 1) % this.tracks.length;
        this.playedSec = 0;
        if (this.isPlaying) {
            this.play();
        } else {
            this.render();
        }
    }

    prev() {
        if (this.playedSec > 3) {
            this.setPlayedSec(0);
            return;
        }
        this.resetTimer();
        this.currentIndex =
            (this.currentIndex - 1 + this.tracks.length) % this.tracks.length;
        this.playedSec = 0;
        if (this.isPlaying) {
            this.play();
        } else {
            this.render();
        }
    }

    

    private async loadFavorites() {
        if (!currentUser()) return;
        try {
            const favs = await fetchFavorites();
            this.favoriteIds = new Set(favs.map((t) => t.id));
        } catch {

        }
        this.renderFavoriteButton();
    }

    async toggleFavorite() {
        if (!currentUser()) return;
        
        const id = this.currentTrack.id;
        const wasFav = this.favoriteIds.has(id);
        if (wasFav) {
            this.favoriteIds.delete(id);
        } else {
            this.favoriteIds.add(id);
        }
        this.renderFavoriteButton();
        
        try {
        if (wasFav) {
            await removeFavorite(id);
        } else {
            await addFavorite(id);
        }
        this.onFavoritesChanged();   
    } catch (error) {
        console.error('Не удалось обновить избранное из плеера', error);
        if (wasFav) {
            this.favoriteIds.add(id);
        } else {
            this.favoriteIds.delete(id);
        }
        this.renderFavoriteButton();
    }
    }

    private renderFavoriteButton() {
        const isFavorite = this.favoriteIds.has(this.currentTrack.id);
        this.favBtn.classList.toggle('player__fav--active', isFavorite);
    }



    private handleKeydown(event: KeyboardEvent) {
        const target = event.target as HTMLElement;
        if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') return;

        switch (event.code) {
            case 'Space':
                event.preventDefault();
                this.toggle();
                break;
            case 'ArrowLeft':
                event.preventDefault();
                this.skip(-SKIP_SECONDS);
                break;
            case 'ArrowRight':
                event.preventDefault();
                this.skip(SKIP_SECONDS);
                break;
        }
    }


    private render() {
        const track = this.currentTrack;
        this.titleLabel.textContent = track.title;
        this.artistLabel.textContent = track.artist;
        this.renderCover();
        this.renderFavoriteButton();
        this.renderProgress();
    }

    private renderProgress() {
        const duration = this.currentDuration;
        this.currentTimeLabel.textContent =
            `${formatTime(this.playedSec)}`;
        this.totalTimeLabel.textContent = `${formatTime(duration)}`;
        this.timeline.style.setProperty(
            '--progress',
            `${(this.playedSec / duration) * 100}%`,
        );
    }
}
