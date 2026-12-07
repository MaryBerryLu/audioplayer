function plural(n: number, forms: [string, string, string]): string {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return forms[0];
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return forms[1];
    return forms[2];
}

export function timeAgo(dateStr: string): string {
    const diffSec = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
    if (diffSec < 60) return 'только что';
    const minutes = Math.floor(diffSec / 60);
    if (minutes < 60) return `${minutes} ${plural(minutes, ['минуту', 'минуты', 'минут'])} назад`;
    const hours = Math.floor(minutes / 60);
    if (hours < 24) return `${hours} ${plural(hours, ['час', 'часа', 'часов'])} назад`;
    const days = Math.floor(hours / 24);
    if (days < 30) return `${days} ${plural(days, ['день', 'дня', 'дней'])} назад`;
    const months = Math.floor(days / 30);
    return `${months} ${plural(months, ['месяц', 'месяца', 'месяцев'])} назад`;
}

export function formatDuration(value: number): string {
    const minutes = Math.floor(value);
    const seconds = Math.round((value - minutes) * 100);

    let finalMinutes = minutes;
    let finalSeconds = seconds;

    if (finalSeconds >= 60) {
        finalMinutes += 1;
        finalSeconds -= 60;
    }

    return `${finalMinutes}:${finalSeconds.toString().padStart(2, '0')}`;
}


