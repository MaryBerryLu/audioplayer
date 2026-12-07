const AVATAR_PREFIX = 'profile-avatar-';
const MAX_FILE_BYTES = 2 * 1024 * 1024; 

export function getAvatar(username: string): string | null {
    return localStorage.getItem(AVATAR_PREFIX + username);
}

export function pickAndSaveAvatar(username: string): Promise<string | null> {
    return new Promise((resolve) => {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';

        input.onchange = () => {
            const file = input.files?.[0];
            if (!file) return resolve(null);
            if (file.size > MAX_FILE_BYTES) return resolve(null);

            const reader = new FileReader();
            reader.onload = () => {
                const dataUrl = String(reader.result);
                localStorage.setItem(AVATAR_PREFIX + username, dataUrl);
                resolve(dataUrl);
            };
            reader.readAsDataURL(file);
        };

        input.click();
    });
}
