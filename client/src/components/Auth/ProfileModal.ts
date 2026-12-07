import './auth.css';
import { el, mount, unmount } from 'redom';
import { currentUser } from '../../api/session';
import { updateProfile, saveToken } from '../../api/api';
import { getAvatar, pickAndSaveAvatar } from '../../api/profileImage';

const DESC_PREFIX = 'profile-description-';

export class ProfileModal {
    el: HTMLElement;

    private title = el('.login__title', 'Профиль');
    private message = el('.login__message');

    private avatarView = el('img.profile__avatar') as HTMLImageElement;
    private nameLabel = el('.profile__name');
    private descLabel = el('.profile__desc');

    private avatarEdit = el('img.profile__avatar') as HTMLImageElement;
    private avatarBtn = el('button.login__switch', 'Загрузить фото');
    private usernameInput = el('input.login__input', {
        placeholder: 'Новое имя (пусто — не менять)',
    }) as HTMLInputElement;
    private passwordInput = el('input.login__input', {
        placeholder: 'Новый пароль (пусто — не менять)',
        type: 'password',
    }) as HTMLInputElement;
    private textarea = el('textarea.profile__textarea', {
        placeholder: 'Расскажите о себе',
    }) as HTMLTextAreaElement;

    private viewBlock = el('.profile__view');
    private editBlock = el('.profile__edit');

    constructor() {
        const editBtn = el('button.login__submit',
            { onclick: () => this.showEdit() }, 'Редактировать');
        const closeBtn = el('button.login__switch',
            { onclick: () => this.close() }, 'Закрыть');
        const saveBtn = el('button.login__submit',
            { onclick: () => void this.save() }, 'Сохранить');
        const cancelBtn = el('button.login__switch',
            { onclick: () => this.showView() }, 'Отмена');

        this.avatarBtn.onclick = () => void this.changeAvatar();
        this.editBlock.classList.add('is-hidden');

        this.viewBlock.append(this.avatarView, this.nameLabel, this.descLabel, editBtn, closeBtn);
        this.editBlock.append(
            this.avatarEdit, this.avatarBtn,
            this.usernameInput, this.passwordInput,
            this.textarea, this.message, saveBtn, cancelBtn,
        );

        this.el = el('.login__overlay',
            { onclick: (e: MouseEvent) => { if (e.target === this.el) this.close(); } },
            el('.login', this.title, this.viewBlock, this.editBlock),
        );
    }

    open() {
        const user = currentUser();
        if (!user) return;
        this.showView();
        mount(document.body, this.el);
    }

    close() {
        unmount(document.body, this.el);
    }

    private renderView() {
        const user = currentUser()!;
        const avatar = getAvatar(user);
        if (avatar) {
            this.avatarView.src = avatar;
            this.avatarView.classList.remove('is-hidden');
        } else {
            this.avatarView.classList.add('is-hidden');
        }
        this.nameLabel.textContent = `Имя: ${user}`;
        const desc = localStorage.getItem(DESC_PREFIX + user);
        this.descLabel.textContent = desc
            ? `Описание: ${desc}`
            : 'Описание пока не заполнено';
    }

    private showEdit() {
        const user = currentUser()!;
        this.usernameInput.value = '';
        this.passwordInput.value = '';
        this.textarea.value = localStorage.getItem(DESC_PREFIX + user) ?? '';
        this.message.textContent = '';

        const avatar = getAvatar(user);
        if (avatar) this.avatarEdit.src = avatar;
        else this.avatarEdit.removeAttribute('src');

        this.viewBlock.classList.add('is-hidden');
        this.editBlock.classList.remove('is-hidden');
    }

    private showView() {
        this.editBlock.classList.add('is-hidden');
        this.viewBlock.classList.remove('is-hidden');
        this.renderView();
    }

    private async changeAvatar() {
        const user = currentUser()!;
        const dataUrl = await pickAndSaveAvatar(user);
        if (!dataUrl) {
            this.message.textContent = 'Файл не выбран или больше 2 МБ';
            return;
        }
        this.avatarEdit.src = dataUrl; 
        this.message.textContent = '';
    }

    private async save() {
        const oldName = currentUser()!;
        const newName = this.usernameInput.value.trim();
        const newPassword = this.passwordInput.value;
        const desc = this.textarea.value.trim();

        localStorage.setItem(DESC_PREFIX + oldName, desc);

        if (!newName && !newPassword) {
            this.showView();
            return;
        }

        try {
            const data = await updateProfile({
                ...(newName ? { username: newName } : {}),
                ...(newPassword ? { password: newPassword } : {}),
            });
            if (data.token) saveToken(data.token); 

            if (newName && newName !== oldName) {
                localStorage.setItem(DESC_PREFIX + newName, desc);
                localStorage.removeItem(DESC_PREFIX + oldName);
                const avatar = getAvatar(oldName);
                if (avatar) {
                    localStorage.setItem('profile-avatar-' + newName, avatar);
                    localStorage.removeItem('profile-avatar-' + oldName);
                }
                localStorage.setItem('auth-username', newName);
            }
            this.showView();
        } catch (err) {
            this.message.textContent = err instanceof Error
                ? err.message
                : 'Не удалось сохранить изменения';
        }
    }
}
