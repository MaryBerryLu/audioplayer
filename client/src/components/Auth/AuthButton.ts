import { logout, currentUser } from '../../api/session';
import './auth.css';
import { el } from 'redom';
import { LoginModal } from './LoginModal';
import { arrowIcon } from '../../assets/icons';
import { ProfileModal } from './ProfileModal';
import { getAvatar } from '../../api/profileImage';

export class AuthButton {
    el: HTMLElement;
    private modal: LoginModal;
    private onChange: () => void;
    private username: string | null = null;
    private menu: HTMLElement | null = null;
    private profileModal: ProfileModal;

    constructor(onChange: () => void) {
        this.onChange = onChange;
        this.el = el('button.auth-button');
        this.modal = new LoginModal(() => this.refresh());
        this.profileModal = new ProfileModal();
        this.refresh();
    }

    refresh() {
    this.closeMenu();
    this.username = currentUser();
    this.el.innerHTML = '';
    if (this.username) {
        const avatarData = getAvatar(this.username);

        let avatar: HTMLElement;
        if (avatarData) {
            avatar = el('img.auth-button__avatar') as HTMLImageElement;
            (avatar as HTMLImageElement).src = avatarData;
        } else {
            avatar = el('span.auth-button__avatar', this.username[0].toUpperCase());
        }

        const name = el('span.auth-button__name', this.username);
        const arrow = el('span.auth-button__arrow');
        arrow.innerHTML = arrowIcon;

        this.el.append(avatar, name, arrow);
        this.el.onclick = () => this.openMenu();
    } else {
        this.el.textContent = 'Вход/Регистрация';
        this.el.onclick = () => this.modal.open();
    }
}


    private openMenu() {
        if (this.menu) {
            this.closeMenu();
            return;
        }
        this.menu = el('.auth-menu',
            el('button.auth-menu__item', { onclick: () => this.onMenu('profile') }, 'Профиль'),
            el('button.auth-menu__item', { onclick: () => this.onMenu('logout') }, 'Выйти'),
        );
        
        this.el.append(this.menu);
        this.el.classList.add('is-menu-open');

        setTimeout(() => document.addEventListener('click', this.onOutsideClick));

    }

    private closeMenu() {
        if(!this.menu) return;
        this.menu.remove();
        this.menu = null;
        document.removeEventListener('click', this.onOutsideClick);
        this.el.classList.remove('is-menu-open');
    }

    private onOutsideClick = (e: MouseEvent) => {
        if (!this.el.contains(e.target as Node)) {
            this.closeMenu();
        }
    };

    private onMenu(action: string) {
        this.closeMenu();
        if (action === 'logout') {
            logout();
            this.refresh();
            this.onChange();
        }
        if (action === 'profile') {
            this.profileModal.open();
        }
    }
}



