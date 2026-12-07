import './auth.css';
import { el, mount, unmount } from 'redom';
import { loginUser, registerUser} from '../../api/api';
import { saveSession } from '../../api/session';

export class LoginModal {
    el: HTMLElement;
    private message = el('.login__message');
    private username = el('input.login__input', { placeholder: 'Имя пользователя' }) as HTMLInputElement;
    private password = el('input.login__input', { placeholder: 'Пароль', type: 'password' }) as HTMLInputElement;
    private title = el('.login__title', 'Вход');
    private submitBtn: HTMLElement;
    private modeSwitch: HTMLElement;
    private mode: 'login' | 'register' = 'login';
    private onSuccess: (username: string) => void;

    constructor(onSuccess: (username: string) => void) {
        this.onSuccess = onSuccess;
        this.submitBtn = el('button.login__submit', { onclick: () => this.submit() }, 'Войти');
        this.modeSwitch = el('button.login__switch', { onclick: () => this.switchMode() }, 'Нет аккаунта? Зарегистрироваться');
        this.el = el('.login__overlay',
            { onclick: (e: MouseEvent) => { if (e.target === this.el) this.close(); } },
            el('.login',
                this.title,
                this.username,
                this.password,
                this.message,
                this.submitBtn,
                this.modeSwitch,
            ),
        );
    }

    open() {
        mount(document.body, this.el);
    }

    close() {
        unmount(document.body, this.el);
    }

    private switchMode() {
        this.mode = this.mode === 'login' ? 'register' : 'login';
        this.title.textContent = this.mode === 'login' ? 'Вход' : 'Регистрация';
        this.submitBtn.textContent = this.mode === 'login' ? 'Войти' : 'Зарегистрироваться';
        this.modeSwitch.textContent =
            this.mode === 'login' ? 'Нет аккаунта? Зарегистрироваться' : 'Уже есть аккаунт? Войти';
        this.message.textContent = '';
    }

    private async submit() {
        const username = this.username.value.trim();
        const password = this.password.value;
        if (!username || !password) {
            this.message.textContent = 'Заполните оба поля';
            return;
        }

        try {
            if (this.mode === 'login') {
                const data = await loginUser({ username, password });
                if (data.token) {
                    saveSession(data.token, username);
                    this.close();
                    this.onSuccess(username);
                }
            } else {
                await registerUser({ username, password });
                this.message.textContent = 'Пользователь создан, теперь войдите';
                this.switchMode(); 
            }
        } catch (err) {
            this.message.textContent = err instanceof Error
                ? err.message   
                : 'Сервер недоступен';
        }
    }
}
